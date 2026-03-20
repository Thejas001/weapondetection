
import argparse
import io
import sqlite3
import json
from PIL import Image
import datetime
import torch
import cv2
import numpy as np
import tensorflow as tf
from re import DEBUG, sub
from flask import (Flask, render_template, request, redirect, send_file, url_for, Response, session, get_flashed_messages, jsonify, send_from_directory)
from werkzeug.utils import secure_filename, send_from_directory
import os
import subprocess
from subprocess import Popen
import re
import requests
import shutil
import time
import glob
from ultralytics import YOLO
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from flask import Flask, flash, request, render_template, redirect
from werkzeug.utils import secure_filename
from PIL import Image
import cv2
import os
import io
import base64

from ultralytics import YOLO


model = YOLO(model = 'best.pt')
# OPENCV_LOG_LEVEL=DEBUG, OPENCV_VIDEOIO_DEBUG=1
ALLOWED_EXTENSIONS = set(['jpg', 'jpeg', 'png'])
PORT_NUMBER = 5000
ADMIN_DB_PATH = os.path.join(os.path.dirname(__file__), 'admin.sqlite3')
REPORTS_DIR = os.path.join(os.path.dirname(__file__), 'reports')
TRAIN_IMAGES_DIR = os.path.join(os.path.dirname(__file__), 'model', 'data', 'images', 'train')
terminate_flag = False
webcam_session_stats = {}

from datetime import timedelta
app = Flask(__name__)
app.permanent_session_lifetime = timedelta(hours=24)

@app.after_request
def after_request(response):
    response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    return response

from flask_cors import CORS
CORS(app,
  supports_credentials=True,
  origins=[
    "http://localhost:3001",
    "http://localhost:3002",
    "http://localhost:3003",
    "http://localhost:5000"
  ]
)
app.secret_key = "sentinelai-weapon-2024"
app.permanent_session_lifetime = timedelta(hours=24)
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_SECURE'] = False
app.config['SESSION_COOKIE_HTTPONLY'] = True


def get_db():
    conn = sqlite3.connect(
        'admin.sqlite3',
        timeout=30,
        check_same_thread=False
    )
    conn.execute('PRAGMA journal_mode=WAL')
    conn.row_factory = sqlite3.Row
    return conn


def init_admin_db():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS Admin (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    ''')
    cursor.execute('SELECT id FROM Admin WHERE username = ?', ('admin',))
    existing_admin = cursor.fetchone()
    if existing_admin is None:
        cursor.execute(
            'INSERT INTO Admin (username, password) VALUES (?, ?)',
            ('admin', 'Admin123')
        )
    conn.commit()
    conn.close()


def init_db():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'user',
            full_name TEXT,
            email TEXT,
            status TEXT DEFAULT 'active',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            last_login TIMESTAMP
        )
    ''')
    
    default_users = [
        ('admin', 'admin123', 'admin', 'System Admin'),
        ('police', 'police123', 'police', 'Police Officer'),
        ('user', 'user123', 'user', 'Normal User')
    ]
    
    for username, password, role, full_name in default_users:
        cursor.execute('SELECT id FROM users WHERE username = ?', (username,))
        if not cursor.fetchone():
            cursor.execute(
                'INSERT INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)',
                (username, password, role, full_name)
            )
            
    conn.commit()
    conn.close()


def init_user_db():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS AppUser (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL,
            is_approved INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'PENDING',
            created_at TEXT NOT NULL
        )
    ''')
    table_info = cursor.execute("PRAGMA table_info(AppUser)").fetchall()
    columns = [col['name'] if isinstance(col, sqlite3.Row) else col[1] for col in table_info]
    if 'status' not in columns:
        cursor.execute("ALTER TABLE AppUser ADD COLUMN status TEXT NOT NULL DEFAULT 'PENDING'")
    cursor.execute("UPDATE AppUser SET status = 'APPROVED' WHERE is_approved = 1 AND (status IS NULL OR status = 'PENDING')")
    cursor.execute("UPDATE AppUser SET status = 'PENDING' WHERE is_approved = 0 AND status IS NULL")
    conn.commit()
    conn.close()


def init_history_db():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS DetectionHistory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            role TEXT NOT NULL,
            source_type TEXT NOT NULL,
            source_filename TEXT,
            detected INTEGER NOT NULL,
            detection_count INTEGER NOT NULL,
            detection_summary TEXT,
            report_filename TEXT NOT NULL,
            report_path TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    ''')
    conn.commit()
    conn.close()


def allowed_image_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def get_training_image_files():
    os.makedirs(TRAIN_IMAGES_DIR, exist_ok=True)
    image_files = []
    for entry in os.listdir(TRAIN_IMAGES_DIR):
        file_path = os.path.join(TRAIN_IMAGES_DIR, entry)
        if os.path.isfile(file_path) and allowed_image_file(entry):
            image_files.append(entry)
    image_files.sort(key=lambda name: os.path.getmtime(os.path.join(TRAIN_IMAGES_DIR, name)), reverse=True)
    return image_files


def extract_detection_details(result):
    detections = []
    if result.boxes is None:
        return detections

    names = result.names
    for box in result.boxes:
        class_id = int(box.cls.item())
        confidence = float(box.conf.item())
        class_name = names[class_id] if isinstance(names, dict) and class_id in names else str(class_id)
        detections.append({
            'class_name': class_name,
            'confidence': round(confidence * 100, 2)
        })
    return detections


def create_pdf_report(source_type, username, role, source_filename, detections, report_time, extra_lines=None):
    os.makedirs(REPORTS_DIR, exist_ok=True)
    timestamp = report_time.strftime('%Y%m%d_%H%M%S')
    safe_user = re.sub(r'[^a-zA-Z0-9_-]', '_', username)
    report_filename = f"report_{safe_user}_{timestamp}.pdf"
    report_path = os.path.join(REPORTS_DIR, report_filename)

    pdf = canvas.Canvas(report_path, pagesize=A4)
    page_width, page_height = A4
    y = page_height - 50

    pdf.setFont('Helvetica-Bold', 16)
    pdf.drawString(40, y, 'Weapon Detection Report')
    y -= 28

    pdf.setFont('Helvetica', 11)
    pdf.drawString(40, y, f'Report Time: {report_time.strftime("%Y-%m-%d %H:%M:%S")}')
    y -= 18
    pdf.drawString(40, y, f'User: {username}')
    y -= 18
    pdf.drawString(40, y, f'Role: {role}')
    y -= 18
    pdf.drawString(40, y, f'Source Type: {source_type}')
    y -= 18
    pdf.drawString(40, y, f'Source File: {source_filename}')
    y -= 26

    detected_flag = 'DETECTED' if detections else 'NO WEAPON DETECTED'
    pdf.setFont('Helvetica-Bold', 12)
    pdf.drawString(40, y, f'Status: {detected_flag}')
    y -= 20
    pdf.drawString(40, y, f'Total Detections: {len(detections)}')
    y -= 24

    if extra_lines:
        pdf.setFont('Helvetica-Bold', 12)
        pdf.drawString(40, y, 'Additional Details:')
        y -= 20
        pdf.setFont('Helvetica', 11)
        for line in extra_lines:
            pdf.drawString(50, y, str(line))
            y -= 16
            if y < 60:
                pdf.showPage()
                y = page_height - 50
                pdf.setFont('Helvetica', 11)
        y -= 8

    pdf.setFont('Helvetica-Bold', 12)
    pdf.drawString(40, y, 'Detection Details:')
    y -= 20

    pdf.setFont('Helvetica', 11)
    if not detections:
        pdf.drawString(50, y, 'No weapon objects were detected in this image.')
        y -= 16
    else:
        for index, detection in enumerate(detections, start=1):
            if 'count' in detection:
                max_conf = detection.get('max_confidence', detection.get('confidence', 0))
                line = f"{index}. {detection['class_name']} | Count: {detection['count']} | Max Confidence: {max_conf}%"
            else:
                line = f"{index}. {detection['class_name']} | Confidence: {detection['confidence']}%"
            pdf.drawString(50, y, line)
            y -= 16
            if y < 60:
                pdf.showPage()
                y = page_height - 50
                pdf.setFont('Helvetica', 11)

    pdf.showPage()
    pdf.save()
    return report_filename, report_path


def save_detection(weapon_type, confidence, image_path=None, output_path=None, source="image", location="Upload"):
    """Save a single weapon detection to the detections table for the alerts/history pages."""
    try:
        user_id = session.get('user_id', 1)
        conn = get_db()
        c = conn.cursor()
        c.execute('''INSERT INTO detections
            (weapon_type, confidence, location, image_path, output_path, user_id, source, status)
            VALUES (?,?,?,?,?,?,?,"unresolved")''',
            (
                str(weapon_type),
                float(confidence) if confidence else 0.0,
                location,
                str(image_path) if image_path else "",
                str(output_path) if output_path else "",
                int(user_id),
                source
            )
        )
        conn.commit()
        conn.close()
        print(f"Saved detection for user {user_id}: {weapon_type} {confidence}%")
    except Exception as e:
        print(f"Save detection error: {e}")
        import traceback
        traceback.print_exc()


def save_detection_history(username, role, source_type, source_filename, detections, report_filename, report_path, report_time):
    detection_summary = json.dumps(detections)
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        '''
        INSERT INTO DetectionHistory (
            username, role, source_type, source_filename,
            detected, detection_count, detection_summary,
            report_filename, report_path, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''',
        (
            username,
            role,
            source_type,
            source_filename,
            1 if detections else 0,
            len(detections),
            detection_summary,
            report_filename,
            report_path,
            report_time.isoformat()
        )
    )
    history_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return history_id


init_admin_db()
init_user_db()
init_history_db()

def init_db():
    conn = get_db()
    try:
        c = conn.cursor()
        # Create users table
        c.execute('''CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL 
                CHECK(role IN ("admin","police","user")),
            phone TEXT DEFAULT "",
            badge_number TEXT DEFAULT "",
            department TEXT DEFAULT "",
            status TEXT DEFAULT "active",
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            last_login TIMESTAMP
        )''')
        # Insert default accounts
        defaults = [
            ('Administrator',
             'admin@sentinel.local',
             'admin','admin123','admin'),
            ('Police Officer',
             'police@sentinel.local',
             'police','police123','police'),
            ('Test User',
             'user@sentinel.local',
             'user','user123','user'),
        ]
        for d in defaults:
            c.execute('''INSERT OR IGNORE INTO users
                (full_name,email,username,password,role)
                VALUES(?,?,?,?,?)''', d)
        # Create detections table for real-time alert saving
        c.execute('''CREATE TABLE IF NOT EXISTS detections (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            weapon_type TEXT NOT NULL,
            confidence REAL,
            location TEXT DEFAULT "Image Upload",
            image_path TEXT,
            output_path TEXT,
            user_id INTEGER,
            status TEXT DEFAULT "unresolved",
            source TEXT DEFAULT "image",
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )''')
        conn.commit()
        print("Database initialized successfully")
        # Migrate: ensure status/forwarded_to/source columns exist on detections table
        for col_sql in [
            "ALTER TABLE detections ADD COLUMN status TEXT DEFAULT 'unresolved'",
            "ALTER TABLE detections ADD COLUMN forwarded_to TEXT DEFAULT NULL",
            "ALTER TABLE detections ADD COLUMN source TEXT DEFAULT 'image'",
        ]:
            try:
                c.execute(col_sql)
            except Exception:
                pass  # Column already exists
        conn.commit()
    finally:
        conn.close()

init_db()

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.',1)[1].lower() in ALLOWED_EXTENSIONS
# def generate():
#         cap = cv2.VideoCapture(0)
#         while True:
#             success, frame = cap.read()
#             if not success:
#                 break
#             ret, buffer = cv2.imencode('.jpg', frame) 
#             frame = buffer.tobytes()
#             print(type(frame))
            
#             img = Image.open(io.BytesIO(frame))
 
            
#             model = YOLO('best.pt')
#             results = model(img, save=True)              

#             print(results)
#             cv2.waitKey(1)

#             res_plotted = results[0].plot()
#             cv2.imshow("result", res_plotted)


            

#             # read image as BGR
#             img_BGR = cv2.cvtColor(res_plotted, cv2.COLOR_RGB2BGR) 
            
#             # Encode BGR image to bytes so that cv2 will convert to RGB
#             frame = cv2.imencode('.jpg', img_BGR)[1].tobytes()
#             #print(frame)
                

#             yield (b'--frame\r\n'
#                    b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n\r\n')
            
#             key = cv2.waitKey(1) & 0xFF
#             if key == ord("q"):
#                 break

def generate(username='guest', role='UNKNOWN'):
    global terminate_flag
    terminate_flag = False

    cap = cv2.VideoCapture(0)
    frame_count = 0
    frames_with_detections = 0
    class_counts = {}
    class_max_conf = {}
    started_at = datetime.datetime.now()

    while cap.isOpened():
        if terminate_flag:
            break

        success, frame = cap.read()

        if success:
            frame_count += 1

            # Run YOLOv8 inference on the frame
            results = model(frame)
            frame_detections = extract_detection_details(results[0])
            if frame_detections:
                frames_with_detections += 1
            for detection in frame_detections:
                class_name = detection['class_name']
                confidence = detection['confidence']
                class_counts[class_name] = class_counts.get(class_name, 0) + 1
                current_max = class_max_conf.get(class_name, 0)
                if confidence > current_max:
                    class_max_conf[class_name] = confidence

            # Visualize the results on the frame
            annotated_frame = results[0].plot()

            # Encode the frame as JPEG
            ret, jpeg = cv2.imencode('.jpg', annotated_frame)

            # Yield the JPEG data to Flask
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + jpeg.tobytes() + b'\r\n')

            key = cv2.waitKey(50) & 0xFF
            if key == 27 or key == ord("q"):  # Terminate the loop on 'q' key
                break

    detections_summary = []
    total_detections = 0
    for class_name, count in class_counts.items():
        total_detections += count
        detections_summary.append({
            'class_name': class_name,
            'count': count,
            'max_confidence': round(class_max_conf.get(class_name, 0), 2)
        })

    webcam_session_stats[username] = {
        'username': username,
        'role': role,
        'frames_processed': frame_count,
        'frames_with_detections': frames_with_detections,
        'detections_summary': detections_summary,
        'total_detections': total_detections,
        'started_at': started_at,
        'ended_at': datetime.datetime.now()
    }

    # Release the webcam
    cap.release()
    cv2.destroyAllWindows()
    return
         
@app.route('/')
def index():
    return render_template('index.html',
                           active_tab='login')

@app.route('/api/login', methods=['POST'])
def api_login():
    try:
        data = request.get_json(force=True)
        if not data:
            return jsonify({
                'success': False,
                'error': 'No data received'
            }), 400

        username = str(
            data.get('username', '')
        ).strip().lower()
        password = str(
            data.get('password', '')
        ).strip()
        role = str(
            data.get('role', '')
        ).strip().lower()

        print(f"LOGIN: user='{username}' "
              f"pass='{password}' role='{role}'")

        if not all([username, password, role]):
            return jsonify({
                'success': False,
                'error': 'All fields required'
            }), 400

        if role not in ['admin', 'police', 'user']:
            return jsonify({
                'success': False,
                'error': f'Invalid role: {role}'
            }), 400

        conn = get_db()
        try:
            c = conn.cursor()
            
            # Debug: find user by username only
            c.execute(
                'SELECT id,username,password,role,status'
                ' FROM users WHERE username=?',
                (username,)
            )
            found = c.fetchone()
            print(f"Found by username: {dict(found) if found else 'NOT FOUND'}")

            # Full match
            c.execute('''
                SELECT id, full_name, username, role
                FROM users
                WHERE LOWER(username)=?
                AND password=?
                AND LOWER(role)=?
                AND status="active"
            ''', (username, password, role))
            user = c.fetchone()
            print(f"Full match: {dict(user) if user else 'NO MATCH'}")

            if user:
                c.execute(
                    'UPDATE users SET '
                    'last_login=CURRENT_TIMESTAMP '
                    'WHERE id=?',
                    (user[0],)
                )
                conn.commit()
                session.permanent = True
                session['user_id']   = user[0]
                session['username']  = user[2]
                session['role']      = user[3]
                session['full_name'] = user[1]
                print(f"Login SUCCESS: {user[2]} as {user[3]}")
                return jsonify({
                    'success':   True,
                    'role':      user[3],
                    'username':  user[2],
                    'full_name': user[1]
                })

            # Wrong password or role
            if found:
                print(f"Password mismatch or wrong role")
                print(f"DB password: '{found[2]}'")
                print(f"Sent password: '{password}'")
                print(f"DB role: '{found[3]}'")
                print(f"Sent role: '{role}'")
                return jsonify({
                    'success': False,
                    'error': 'Wrong password or role'
                }), 401
            else:
                return jsonify({
                    'success': False,
                    'error': 'User not found'
                }), 401

        finally:
            conn.close()

    except Exception as e:
        print(f"Login error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/register', methods=['POST'])
def api_register():
    try:
        data = request.get_json(force=True)
        if not data:
            return jsonify({
                'success': False,
                'error': 'No data'
            }), 400

        username = str(
            data.get('username', '')
        ).strip().lower()
        password = str(
            data.get('password', '')
        ).strip()
        role = str(
            data.get('role', 'user')
        ).strip().lower()
        full_name = str(
            data.get('full_name', username)
        ).strip()
        email = str(
            data.get('email',
                username + '@sentinel.local')
        ).strip()

        print(f"REGISTER: user='{username}' "
              f"role='{role}'")

        if not username or not password:
            return jsonify({
                'success': False,
                'error': 'Username and password required'
            }), 400

        if role not in ['admin', 'police', 'user']:
            role = 'user'  # default to user

        conn = get_db()
        try:
            c = conn.cursor()
            c.execute('''
                INSERT INTO users
                (full_name, email, username,
                 password, role, status)
                VALUES (?, ?, ?, ?, ?, "active")
            ''', (full_name, email, username,
                  password, role))
            conn.commit()
            print(f"Registered: {username} as {role}")
            return jsonify({
                'success': True,
                'message': 'Registration successful. '
                           'You can now login.'
            })
        finally:
            conn.close()

    except sqlite3.IntegrityError:
        return jsonify({
            'success': False,
            'error': 'Username already exists'
        }), 409
    except Exception as e:
        print(f"Register error: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/session', methods=['GET'])
def api_session():
    if 'user_id' in session:
        return jsonify({
            'logged_in': True,
            'user_id':   session.get('user_id'),
            'username':  session.get('username'),
            'role':      session.get('role'),
            'full_name': session.get('full_name')
        })
    return jsonify({'logged_in': False}), 401

@app.route('/api/logout', methods=['POST'])
def api_logout():
    session.clear()
    return jsonify({'success': True})

@app.route('/api/test-db')
def test_db():
    try:
        conn = get_db()
        c = conn.cursor()
        c.execute(
            'SELECT id,username,role,status FROM users'
        )
        users = [dict(row) for row in c.fetchall()]
        conn.close()
        return jsonify({
            'status': 'connected',
            'total_users': len(users),
            'users': users
        })
    except Exception as e:
        return jsonify({
            'status': 'error',
            'error': str(e)
        }), 500

@app.route('/api/users', methods=['GET'])
def get_users():
    conn = get_db()
    try:
        c = conn.cursor()
        c.execute('''SELECT id, full_name, username,
            role, status, created_at, last_login
            FROM users ORDER BY created_at DESC''')
        users = [dict(row) for row in c.fetchall()]
        return jsonify(users)
    finally:
        conn.close()

@app.route('/login')
def login():
    return redirect(url_for('index', tab='login'))


@app.route('/user/register', methods=['POST'])
def user_register():
    username = request.form.get('username', '').strip()
    password = request.form.get('password', '').strip()
    confirm_password = request.form.get('confirm_password', '').strip()
    role = request.form.get('role', '').strip().upper()

    if not username or not password or not confirm_password or role not in ['POLICE', 'USER']:
        flash('All fields are required with valid role (POLICE or USER).', 'error')
        return redirect(url_for('index', tab='register'))

    if password != confirm_password:
        flash('Password and Confirm Password do not match.', 'error')
        return redirect(url_for('index', tab='register'))

    conn = get_db()
    existing_user = conn.execute('SELECT id FROM AppUser WHERE username = ?', (username,)).fetchone()
    if existing_user:
        conn.close()
        flash('Username already exists. Please choose another.', 'error')
        return redirect(url_for('index', tab='register'))

    conn.execute(
        'INSERT INTO AppUser (username, password, role, is_approved, status, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        (username, password, role, 0, 'PENDING', datetime.datetime.now().isoformat())
    )
    conn.commit()
    conn.close()

    flash('Registration submitted. Wait for admin approval before login.', 'success')
    return redirect(url_for('index', tab='login'))


@app.route('/user/login', methods=['POST'])
def user_login():
    username = request.form.get('username', '').strip()
    password = request.form.get('password', '').strip()

    if not username or not password:
        flash('Username and password are required.', 'error')
        return redirect(url_for('index', tab='login'))

    conn = get_db()
    user = conn.execute(
        'SELECT * FROM AppUser WHERE username = ? AND password = ?',
        (username, password)
    ).fetchone()
    conn.close()

    if not user:
        flash('Invalid username or password.', 'error')
        return redirect(url_for('index', tab='login'))

    if user['status'] == 'REJECTED':
        flash('Your registration was rejected by admin.', 'error')
        return redirect(url_for('index', tab='login'))

    if int(user['is_approved']) != 1:
        flash('Your account is pending admin approval.', 'error')
        return redirect(url_for('index', tab='login'))

    session['is_user_logged_in'] = True
    session['user_username'] = user['username']
    session['user_role'] = user['role']
    flash('Login successful.', 'success')
    if user['role'] == 'POLICE':
        return redirect(url_for('police_dash'))
    return redirect(url_for('user_dashboard'))


@app.route('/user/logout')
def user_logout():
    session.pop('is_user_logged_in', None)
    session.pop('user_username', None)
    session.pop('user_role', None)
    return redirect(url_for('index', tab='login'))


def build_police_dashboard_data():
    conn = get_db()
    alert_rows = conn.execute(
        '''
        SELECT id, username, source_type, source_filename, detection_summary, created_at
        FROM DetectionHistory
        WHERE detected = 1
        ORDER BY id DESC
        LIMIT 20
        '''
    ).fetchall()

    event_rows = conn.execute(
        '''
        SELECT id, username, source_type, source_filename, detection_summary, created_at
        FROM DetectionHistory
        ORDER BY id DESC
        LIMIT 20
        '''
    ).fetchall()
    conn.close()

    alerts = []
    critical_alerts = 0
    for row in alert_rows:
        try:
            detections = json.loads(row['detection_summary']) if row['detection_summary'] else []
        except json.JSONDecodeError:
            detections = []

        if detections:
            top_detection = sorted(
                detections,
                key=lambda item: float(item.get('max_confidence', item.get('confidence', 0))),
                reverse=True
            )[0]
            weapon_label = str(top_detection.get('class_name', 'Unknown')).title()
            confidence_pct = float(top_detection.get('max_confidence', top_detection.get('confidence', 0)))
        else:
            weapon_label = 'Weapon'
            confidence_pct = 0.0

        if confidence_pct > 80:
            if confidence_pct >= 90:
                critical_alerts += 1
            alerts.append({
                'username': row['username'],
                'weapon_label': weapon_label,
                'location': f"{row['source_type']} - {row['source_filename']}",
                'timestamp': row['created_at'],
                'confidence_pct': round(confidence_pct, 2)
            })

    events = []
    for row in event_rows:
        try:
            detections = json.loads(row['detection_summary']) if row['detection_summary'] else []
        except json.JSONDecodeError:
            detections = []

        if detections:
            top_detection = sorted(
                detections,
                key=lambda item: float(item.get('max_confidence', item.get('confidence', 0))),
                reverse=True
            )[0]
            weapon_label = str(top_detection.get('class_name', 'Unknown')).title()
            confidence_pct = float(top_detection.get('max_confidence', top_detection.get('confidence', 0)))
        else:
            weapon_label = 'No Weapon'
            confidence_pct = 0.0

        events.append({
            'username': row['username'],
            'weapon_label': weapon_label,
            'source_kind': row['source_type'],
            'location': f"{row['source_type']} - {row['source_filename']}",
            'timestamp': row['created_at'],
            'confidence_pct': round(confidence_pct, 2)
        })

    total_alerts = len(alerts)
    return total_alerts, critical_alerts, alerts, events


def police_access_guard():
    if not session.get('is_user_logged_in'):
        return redirect(url_for('index', tab='login'))
    if session.get('user_role') != 'POLICE':
        return redirect(url_for('user_dashboard'))
    return None


def build_police_history_rows(report_only=False):
    conn = get_db()
    if report_only:
        history_rows = conn.execute(
            '''
            SELECT id, username, role, source_type, source_filename, detected, detection_count, detection_summary,
                   report_filename, report_path, created_at
            FROM DetectionHistory
            WHERE report_path IS NOT NULL AND report_path != ''
            ORDER BY id DESC
            '''
        ).fetchall()
    else:
        history_rows = conn.execute(
            '''
            SELECT id, username, role, source_type, source_filename, detected, detection_count, detection_summary,
                   report_filename, report_path, created_at
            FROM DetectionHistory
            ORDER BY id DESC
            '''
        ).fetchall()
    conn.close()

    items = []
    for row in history_rows:
        parsed_summary = []
        try:
            parsed_summary = json.loads(row['detection_summary']) if row['detection_summary'] else []
        except json.JSONDecodeError:
            parsed_summary = []

        items.append({
            'id': row['id'],
            'username': row['username'],
            'role': row['role'],
            'source_type': row['source_type'],
            'source_filename': row['source_filename'] or '-',
            'detected': bool(row['detected']),
            'detection_count': row['detection_count'],
            'detection_summary': parsed_summary,
            'report_filename': row['report_filename'],
            'has_report': bool(row['report_path']),
            'created_at': row['created_at']
        })

    return items


@app.route('/police')
def police_dash():
    guard = police_access_guard()
    if guard:
        return guard

    total_alerts, critical_alerts, alerts, events = build_police_dashboard_data()
    return render_template(
        'police/police-dash.html',
        total_alerts=total_alerts,
        critical_alerts=critical_alerts,
        alerts=alerts,
        events=events,
        active_page='dashboard'
    )


@app.route('/police/alerts')
def police_alerts():
    guard = police_access_guard()
    if guard:
        return guard

    total_alerts, critical_alerts, alerts, events = build_police_dashboard_data()
    return render_template(
        'police/police-dash.html',
        total_alerts=total_alerts,
        critical_alerts=critical_alerts,
        alerts=alerts,
        events=events,
        active_page='alerts'
    )


@app.route('/police/livecam')
def police_livecam():
    guard = police_access_guard()
    if guard:
        return guard

    total_alerts, critical_alerts, _, _ = build_police_dashboard_data()
    return render_template(
        'police/police-livecam.html',
        username=session.get('user_username', 'police'),
        role=session.get('user_role', 'POLICE'),
        total_alerts=total_alerts,
        critical_alerts=critical_alerts,
        report_details=None,
        download_endpoint='download_police_report',
        active_page='livecam'
    )


@app.route('/police/video_feed')
def police_video_feed():
    guard = police_access_guard()
    if guard:
        return guard

    username = session.get('user_username', 'guest')
    role = session.get('user_role', 'UNKNOWN')
    return Response(generate(username, role), mimetype='multipart/x-mixed-replace; boundary=frame')


@app.route('/police/stop', methods=['POST'])
def police_stop():
    guard = police_access_guard()
    if guard:
        return guard

    global terminate_flag
    terminate_flag = True

    username = session.get('user_username', 'guest')
    role = session.get('user_role', 'UNKNOWN')
    stats = webcam_session_stats.get(username)

    if not stats:
        for _ in range(20):
            time.sleep(0.1)
            stats = webcam_session_stats.get(username)
            if stats:
                break

    total_alerts, critical_alerts, _, _ = build_police_dashboard_data()

    if not stats:
        flash('No webcam session data available for report generation.', 'error')
        return render_template(
            'police/police-livecam.html',
            username=username,
            role=role,
            total_alerts=total_alerts,
            critical_alerts=critical_alerts,
            report_details=None,
            download_endpoint='download_police_report',
            active_page='livecam'
        )

    report_time = datetime.datetime.now()
    report_filename, report_path = create_pdf_report(
        'WEBCAM',
        username,
        role,
        'LIVE_WEBCAM',
        stats['detections_summary'],
        report_time,
        extra_lines=[
            f"Frames Processed: {stats['frames_processed']}",
            f"Frames With Detections: {stats['frames_with_detections']}",
            f"Session Started: {stats['started_at'].strftime('%Y-%m-%d %H:%M:%S')}",
            f"Session Ended: {stats['ended_at'].strftime('%Y-%m-%d %H:%M:%S')}"
        ]
    )

    history_id = save_detection_history(
        username,
        role,
        'WEBCAM',
        'LIVE_WEBCAM',
        stats['detections_summary'],
        report_filename,
        report_path,
        report_time
    )

    report_details = {
        'username': username,
        'role': role,
        'source_filename': 'LIVE_WEBCAM',
        'status': 'DETECTED' if stats['total_detections'] > 0 else 'NO WEAPON DETECTED',
        'detection_count': stats['total_detections'],
        'detections': stats['detections_summary'],
        'frames_processed': stats['frames_processed'],
        'frames_with_detections': stats['frames_with_detections'],
        'report_filename': report_filename,
        'created_at': report_time.strftime('%Y-%m-%d %H:%M:%S'),
        'history_id': history_id
    }

    webcam_session_stats.pop(username, None)

    return render_template(
        'police/police-livecam.html',
        username=username,
        role=role,
        total_alerts=total_alerts,
        critical_alerts=critical_alerts,
        report_details=report_details,
        download_endpoint='download_police_report',
        active_page='livecam'
    )


@app.route('/police/reports')
def police_reports():
    guard = police_access_guard()
    if guard:
        return guard

    report_items = build_police_history_rows(report_only=True)
    return render_template(
        'police/police-reports.html',
        username=session.get('user_username', 'police'),
        role=session.get('user_role', 'POLICE'),
        active_page='reports',
        report_items=report_items
    )


@app.route('/police/history')
def police_history():
    guard = police_access_guard()
    if guard:
        return guard

    history_items = build_police_history_rows(report_only=False)
    return render_template(
        'police/police-history.html',
        username=session.get('user_username', 'police'),
        role=session.get('user_role', 'POLICE'),
        active_page='history',
        history_items=history_items
    )


@app.route('/police/report/<int:history_id>/download')
def download_police_report(history_id):
    guard = police_access_guard()
    if guard:
        return guard

    conn = get_db()
    history_row = conn.execute(
        'SELECT report_path, report_filename FROM DetectionHistory WHERE id = ?',
        (history_id,)
    ).fetchone()
    conn.close()

    if history_row is None or not history_row['report_path']:
        flash('Report not found for this record.', 'error')
        return redirect(url_for('police_reports'))

    if not os.path.exists(history_row['report_path']):
        flash('Report file is missing on server.', 'error')
        return redirect(url_for('police_reports'))

    return send_file(history_row['report_path'], as_attachment=True, download_name=history_row['report_filename'])


@app.route('/user')
def user_dashboard():
    if not session.get('is_user_logged_in'):
        return redirect(url_for('index', tab='login'))
    if session.get('user_role') != 'USER':
        return redirect(url_for('image'))

    return render_template(
        'user/dash.html',
        username=session.get('user_username', 'user'),
        role=session.get('user_role', 'USER'),
        active_page='dashboard',
        total_scans=0,
        total_alerts=0,
        image_scans=0,
        video_scans=0,
        live_scans=0,
        events=[],
        alerts=[]
    )


@app.route('/user/image')
def user_image():
    if not session.get('is_user_logged_in'):
        return redirect(url_for('index', tab='login'))
    return render_template(
        'user/image.html',
        username=session.get('user_username', 'user'),
        role=session.get('user_role', 'USER'),
        active_page='image'
    )


@app.route('/user/video')
def user_video():
    if not session.get('is_user_logged_in'):
        return redirect(url_for('index', tab='login'))
    return render_template(
        'user/video.html',
        username=session.get('user_username', 'user'),
        role=session.get('user_role', 'USER'),
        active_page='video'
    )


@app.route('/user/live')
def user_live():
    if not session.get('is_user_logged_in'):
        return redirect(url_for('index', tab='login'))
    return render_template(
        'user/live.html',
        username=session.get('user_username', 'user'),
        role=session.get('user_role', 'USER'),
        active_page='live'
    )


@app.route('/user/alerts')
def user_alerts():
    if not session.get('is_user_logged_in'):
        return redirect(url_for('index', tab='login'))
    return render_template(
        'user/chart.html',
        username=session.get('user_username', 'user'),
        role=session.get('user_role', 'USER'),
        active_page='chart'
    )


@app.route('/user/history')
def user_history():
    if not session.get('is_user_logged_in'):
        return redirect(url_for('index', tab='login'))

    username = session.get('user_username', 'user')
    conn = get_db()
    history_rows = conn.execute(
        '''
        SELECT id, source_type, source_filename, detected, detection_count, detection_summary, report_filename, created_at
        FROM DetectionHistory
        WHERE username = ?
        ORDER BY id DESC
        ''',
        (username,)
    ).fetchall()
    conn.close()

    history_items = []
    for row in history_rows:
        parsed_summary = []
        try:
            parsed_summary = json.loads(row['detection_summary']) if row['detection_summary'] else []
        except json.JSONDecodeError:
            parsed_summary = []

        history_items.append({
            'id': row['id'],
            'source_type': row['source_type'],
            'source_filename': row['source_filename'] or '-',
            'detected': bool(row['detected']),
            'detection_count': row['detection_count'],
            'detection_summary': parsed_summary,
            'report_filename': row['report_filename'],
            'created_at': row['created_at']
        })

    return render_template(
        'user/history.html',
        username=session.get('user_username', 'user'),
        role=session.get('user_role', 'USER'),
        active_page='history',
        history_items=history_items
    )


@app.route('/user/report/<int:history_id>/download')
def download_user_report(history_id):
    if not session.get('is_user_logged_in'):
        return redirect(url_for('index', tab='login'))

    username = session.get('user_username', 'user')
    conn = get_db()
    history_row = conn.execute(
        'SELECT report_path, report_filename, username FROM DetectionHistory WHERE id = ?',
        (history_id,)
    ).fetchone()
    conn.close()

    if history_row is None:
        flash('Report not found.', 'error')
        return redirect(url_for('user_history'))

    if history_row['username'] != username:
        flash('You are not allowed to access this report.', 'error')
        return redirect(url_for('user_history'))

    return send_file(history_row['report_path'], as_attachment=True, download_name=history_row['report_filename'])


@app.route('/adminlogin', methods=['GET', 'POST'])
def admin_login():
    if session.get('is_admin_logged_in'):
        return redirect(url_for('admin_dash'))

    error_message = None
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        password = request.form.get('password', '').strip()

        conn = get_db()
        admin_user = conn.execute(
            'SELECT * FROM Admin WHERE username = ? AND password = ?',
            (username, password)
        ).fetchone()
        conn.close()

        if admin_user:
            session['is_admin_logged_in'] = True
            session['admin_username'] = admin_user['username']
            return redirect(url_for('admin_dash'))

        error_message = 'Invalid admin credentials.'

    return render_template('admin/admin-login.html', admin_username='admin', error_message=error_message)


@app.route('/admin-dash')
def admin_dash():
    if not session.get('is_admin_logged_in'):
        return redirect(url_for('admin_login'))

    conn = get_db()
    pending_users = conn.execute(
        'SELECT id, username, role, created_at FROM AppUser WHERE is_approved = 0 ORDER BY id DESC'
    ).fetchall()
    conn.close()

    return render_template(
        'admin/admin-dash.html',
        admin_username=session.get('admin_username', 'admin'),
        pending_users=pending_users
    )


@app.route('/admin/users')
def admin_users():
    if not session.get('is_admin_logged_in'):
        return redirect(url_for('admin_login'))

    conn = get_db()
    users = conn.execute(
        'SELECT id, username, role, is_approved, status, created_at FROM AppUser ORDER BY id DESC'
    ).fetchall()
    conn.close()

    return render_template('admin/admin-user.html', admin_username=session.get('admin_username', 'admin'), users=users)


@app.route('/admin/image')
def admin_image():
    if not session.get('is_admin_logged_in'):
        return redirect(url_for('admin_login'))
    return render_template('admin/admin-image.html', admin_username=session.get('admin_username', 'admin'))


@app.route('/admin/video')
def admin_video():
    if not session.get('is_admin_logged_in'):
        return redirect(url_for('admin_login'))
    return render_template('admin/admin-video.html', admin_username=session.get('admin_username', 'admin'))


@app.route('/admin/webcam')
def admin_webcam():
    if not session.get('is_admin_logged_in'):
        return redirect(url_for('admin_login'))
    return render_template('admin/admin-webcam.html', admin_username=session.get('admin_username', 'admin'))


@app.route('/admin/connections')
def admin_connections():
    if not session.get('is_admin_logged_in'):
        return redirect(url_for('admin_login'))
    return render_template('admin/admin-connections.html', admin_username=session.get('admin_username', 'admin'))


@app.route('/admin/data-training', methods=['GET', 'POST'])
def admin_data_training():
    if not session.get('is_admin_logged_in'):
        return redirect(url_for('admin_login'))

    os.makedirs(TRAIN_IMAGES_DIR, exist_ok=True)

    if request.method == 'POST':
        uploaded_file = request.files.get('train_image')

        if uploaded_file is None or uploaded_file.filename == '':
            flash('Please select an image file to upload.', 'error')
            return redirect(url_for('admin_data_training'))

        if not allowed_image_file(uploaded_file.filename):
            flash('Only JPG, JPEG, and PNG files are allowed.', 'error')
            return redirect(url_for('admin_data_training'))

        safe_name = secure_filename(uploaded_file.filename)
        save_path = os.path.join(TRAIN_IMAGES_DIR, safe_name)
        uploaded_file.save(save_path)
        flash('Training image uploaded successfully.', 'success')
        return redirect(url_for('admin_data_training'))

    image_files = get_training_image_files()
    return render_template(
        'admin/admin-data-training.html',
        admin_username=session.get('admin_username', 'admin'),
        image_files=image_files
    )


@app.route('/admin/data-training/image/<path:filename>')
def admin_training_image(filename):
    if not session.get('is_admin_logged_in'):
        return redirect(url_for('admin_login'))

    safe_name = secure_filename(filename)
    image_path = os.path.abspath(os.path.join(TRAIN_IMAGES_DIR, safe_name))
    base_dir = os.path.abspath(TRAIN_IMAGES_DIR)

    if not image_path.startswith(base_dir) or not os.path.exists(image_path):
        flash('Requested training image not found.', 'error')
        return redirect(url_for('admin_data_training'))

    return send_file(image_path)


@app.route('/admin/users/edit/<int:user_id>', methods=['POST'])
def admin_edit_user(user_id):
    if not session.get('is_admin_logged_in'):
        return redirect(url_for('admin_login'))

    username = request.form.get('username', '').strip()
    role = request.form.get('role', '').strip().upper()
    password = request.form.get('password', '').strip()

    if not username or role not in ['POLICE', 'USER']:
        flash('Valid username and role are required for edit.', 'error')
        return redirect(url_for('admin_users'))

    conn = get_db()
    duplicate = conn.execute(
        'SELECT id FROM AppUser WHERE username = ? AND id != ?',
        (username, user_id)
    ).fetchone()
    if duplicate:
        conn.close()
        flash('Username already exists. Choose another username.', 'error')
        return redirect(url_for('admin_users'))

    if password:
        conn.execute(
            'UPDATE AppUser SET username = ?, role = ?, password = ? WHERE id = ?',
            (username, role, password, user_id)
        )
    else:
        conn.execute(
            'UPDATE AppUser SET username = ?, role = ? WHERE id = ?',
            (username, role, user_id)
        )
    conn.commit()
    conn.close()
    flash('User updated successfully.', 'success')
    return redirect(url_for('admin_users'))


@app.route('/admin/users/remove/<int:user_id>', methods=['POST'])
def admin_remove_user(user_id):
    if not session.get('is_admin_logged_in'):
        return redirect(url_for('admin_login'))

    conn = get_db()
    conn.execute('DELETE FROM AppUser WHERE id = ?', (user_id,))
    conn.commit()
    conn.close()
    flash('User removed successfully.', 'success')
    return redirect(url_for('admin_users'))


@app.route('/admin/approve-user/<int:user_id>', methods=['POST'])
def admin_approve_user(user_id):
    if not session.get('is_admin_logged_in'):
        return redirect(url_for('admin_login'))

    conn = get_db()
    conn.execute("UPDATE AppUser SET is_approved = 1, status = 'APPROVED' WHERE id = ?", (user_id,))
    conn.commit()
    conn.close()
    flash('User approved successfully.', 'success')
    return redirect(url_for('admin_users'))


@app.route('/admin/reject-user/<int:user_id>', methods=['POST'])
def admin_reject_user(user_id):
    if not session.get('is_admin_logged_in'):
        return redirect(url_for('admin_login'))

    conn = get_db()
    conn.execute("UPDATE AppUser SET is_approved = 0, status = 'REJECTED' WHERE id = ?", (user_id,))
    conn.commit()
    conn.close()
    flash('User rejected successfully.', 'success')
    return redirect(url_for('admin_users'))


@app.route('/adminlogout')
def admin_logout():
    session.pop('is_admin_logged_in', None)
    session.pop('admin_username', None)
    return redirect(url_for('admin_login'))


@app.route('/image')
def image():
    return render_template("image.html")


@app.route('/predict', methods=['POST'])
def predict():
     # Check if the file input is empty
    if 'file' not in request.files:
        return redirect(url_for('image'))

    file = request.files['file']
    print(file)

    # Check if the filename is empty
    if file.filename == '':
        return redirect(url_for('image'))

    # Check if the uploaded file is an MP4 file
    if file.filename.endswith('.mp4'):
        # If it's an MP4 file, redirect to another page
        return redirect(url_for('image'))

    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        upl_img = Image.open(file)
        extension = upl_img.format.lower()

        result = model.predict(source=upl_img)[0]
        detections = extract_detection_details(result)
        res_img = Image.fromarray(result.plot())
        image_byte_stream = io.BytesIO()
        res_img.save(image_byte_stream, format='PNG')  # You can use a different format if desired, such as 'JPEG'
        image_byte_stream.seek(0)
        image_base64 = base64.b64encode(image_byte_stream.read()).decode('utf-8')

        username = session.get('user_username', 'guest')
        role = session.get('user_role', 'UNKNOWN')
        report_time = datetime.datetime.now()
        report_filename, report_path = create_pdf_report('IMAGE', username, role, filename, detections, report_time)
        history_id = save_detection_history(username, role, 'IMAGE', filename, detections, report_filename, report_path, report_time)
        # Save each detection to the detections table for alerts/history pages
        if detections:
            for det in detections:
                save_detection(
                    weapon_type=det.get('class_name', 'Unknown'),
                    confidence=det.get('confidence', 0),
                    image_path=filename,
                    output_path="",
                    source="image",
                    location="Image Upload"
                )
        else:
            save_detection(
                weapon_type="No Weapon",
                confidence=100.0,
                image_path=filename,
                output_path="",
                source="image",
                location="Image Upload"
            )

        report_details = {
            'username': username,
            'role': role,
            'source_filename': filename,
            'status': 'DETECTED' if detections else 'NO WEAPON DETECTED',
            'detection_count': len(detections),
            'detections': detections,
            'report_filename': report_filename,
            'created_at': report_time.strftime('%Y-%m-%d %H:%M:%S'),
            'history_id': history_id
        }

        return render_template('image.html', detection_results=image_base64, report_details=report_details)
@app.route("/video")
def video():
    return render_template('video.html')

    
# @app.route("/predict_img", methods=["GET", "POST"])
# def predict_img():
#     if request.method == "POST":
         
    
#          if 'file' in request.files:
#             f = request.files['file']
#             basepath = os.path.dirname(__file__)
#             filepath = os.path.join(basepath,'uploads',f.filename)
#             print("upload folder is ", filepath)
#             f.save(filepath)
#             global imgpath
#             predict_img.imgpath = f.filename
#             print("printing predict_img :::::: ", predict_img)
                                               
#             file_extension = f.filename.rsplit('.', 1)[1].lower() 
             

           
    

 
            

#             if file_extension == 'mp4': 
#                 video_path = filepath  # replace with your video path
#                 cap = cv2.VideoCapture(video_path)

#                 # get video dimensions
#                 frame_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
#                 frame_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
                            
#                 # Define the codec and create VideoWriter object
#                 fourcc = cv2.VideoWriter_fourcc(*'mp4v')
#                 out = cv2.VideoWriter('output.mp4', fourcc, 50.0, (frame_width, frame_height))
                
#                 # initialize the YOLOv8 model here
#                 model = YOLO('best.pt')
                
#                 while cap.isOpened():
#                     ret, frame = cap.read()
#                     if not ret:
#                         break                                                      

#                     # do YOLOv8 detection on the frame here
#                     model = YOLO('best.pt')
#                     results = model(frame, save=True)  #working
#                     print(results)
#                     cv2.waitKey(1)

#                     res_plotted = results[0].plot()
#                     cv2.imshow("result", res_plotted)
                    
#                     # write the frame to the output video
#                     out.write(res_plotted)

#                     if (cv2.waitKey(25) & 0xFF) == ord('q'):
#                         cv2.destroyAllWindows()
#                         break 

#                 # return video_feed()     

#     return render_template('video.html')     

@app.route("/predict_img", methods=["GET", "POST"])
def predict_img():
    if request.method == "POST":
        if 'file' in request.files:
            f = request.files['file']
            basepath = os.path.dirname(__file__)
            filepath = os.path.join(basepath, 'uploads', f.filename)
            print("upload folder is ", filepath)
            f.save(filepath)
            global imgpath
            predict_img.imgpath = f.filename
            print("printing predict_img :::::: ", predict_img)
            
            file_extension = f.filename.rsplit('.', 1)[1].lower()

            if file_extension == 'mp4':
                video_path = filepath
                cap = cv2.VideoCapture(video_path)

                frame_count = 0
                frames_with_detections = 0
                class_counts = {}
                class_max_conf = {}

                frame_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
                frame_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

                fourcc = cv2.VideoWriter_fourcc(*'mp4v')
                out = cv2.VideoWriter('output.mp4', fourcc, 50.0, (frame_width, frame_height))

                model = YOLO('best.pt')

                while cap.isOpened():
                    ret, frame = cap.read()
                    if not ret:
                        break

                    frame_count += 1

                    results = model(frame, save=True)
                    print(results)
                    cv2.waitKey(1)

                    frame_detections = extract_detection_details(results[0])
                    if frame_detections:
                        frames_with_detections += 1
                    for detection in frame_detections:
                        class_name = detection['class_name']
                        confidence = detection['confidence']
                        class_counts[class_name] = class_counts.get(class_name, 0) + 1
                        current_max = class_max_conf.get(class_name, 0)
                        if confidence > current_max:
                            class_max_conf[class_name] = confidence

                    res_plotted = results[0].plot()
                    cv2.imshow("result", res_plotted)

                    out.write(res_plotted)

                    if (cv2.waitKey(25) & 0xFF) == ord('q'):
                        cv2.destroyAllWindows()
                        break

                cap.release()
                out.release()
                cv2.destroyAllWindows()

                detections_summary = []
                total_detections = 0
                for class_name, count in class_counts.items():
                    total_detections += count
                    detections_summary.append({
                        'class_name': class_name,
                        'count': count,
                        'max_confidence': round(class_max_conf.get(class_name, 0), 2)
                    })

                username = session.get('user_username', 'guest')
                role = session.get('user_role', 'UNKNOWN')
                report_time = datetime.datetime.now()
                report_filename, report_path = create_pdf_report(
                    'VIDEO',
                    username,
                    role,
                    f.filename,
                    detections_summary,
                    report_time,
                    extra_lines=[
                        f'Frames Processed: {frame_count}',
                        f'Frames With Detections: {frames_with_detections}'
                    ]
                )
                history_id = save_detection_history(
                    username,
                    role,
                    'VIDEO',
                    f.filename,
                    detections_summary,
                    report_filename,
                    report_path,
                    report_time
                )

                report_details = {
                    'username': username,
                    'role': role,
                    'source_filename': f.filename,
                    'status': 'DETECTED' if total_detections > 0 else 'NO WEAPON DETECTED',
                    'detection_count': total_detections,
                    'detections': detections_summary,
                    'frames_processed': frame_count,
                    'frames_with_detections': frames_with_detections,
                    'report_filename': report_filename,
                    'created_at': report_time.strftime('%Y-%m-%d %H:%M:%S'),
                    'history_id': history_id
                }

                # Save each detection to the detections table for alerts/history pages
                if detections_summary:
                    for det in detections_summary:
                        save_detection(
                            weapon_type=det.get('class_name', 'Unknown'),
                            confidence=det.get('max_confidence', det.get('confidence', 0)),
                            image_path=f.filename,
                            output_path="output.mp4",
                            source="video",
                            location="Video Upload"
                        )
                else:
                    save_detection(
                        weapon_type="No Weapon",
                        confidence=100.0,
                        image_path=f.filename,
                        output_path="output.mp4",
                        source="video",
                        location="Video Upload"
                    )

                return render_template('video.html', report_details=report_details)

    return render_template('video.html')



# @app.route('/<path:filename>')
# def display(filename):
#     folder_path = 'runs/detect'
#     subfolders = [f for f in os.listdir(folder_path) if os.path.isdir(os.path.join(folder_path, f))]    
#     latest_subfolder = max(subfolders, key=lambda x: os.path.getctime(os.path.join(folder_path, x)))    
#     directory = folder_path+'/'+latest_subfolder    
#     print("printing directory: ",directory) 
#     files = os.listdir(directory)
#     latest_file = files[0]
    
#     print(latest_file)

#     filename = os.path.join(folder_path, latest_subfolder, latest_file)

#     file_extension = filename.rsplit('.', 1)[1].lower()

#     environ = request.environ
#     if file_extension == 'jpg':      
#         return send_from_directory(directory,latest_file,environ) #shows the result in seperate tab

#     else:
#         return "Format file salah!"
        
        
        

# def get_frame():
#     folder_path = os.getcwd()
#     mp4_files = 'output.mp4'
#     video = cv2.VideoCapture(mp4_files)  # detected video path
#     while True:
#         success, image = video.read()
#         if not success:
#             break
#         ret, jpeg = cv2.imencode('.jpg', image) 
      
#         yield (b'--frame\r\n'
#                b'Content-Type: image/jpeg\r\n\r\n' + jpeg.tobytes() + b'\r\n\r\n')   
#         time.sleep(0.1)  #control the frame rate to display one frame every 100 milliseconds: 


# # function to display the detected objects video on html page
# @app.route("/video_feed")
# def video_feed():
#     print("function called")

#     return Response(get_frame(),
#                     mimetype='multipart/x-mixed-replace; boundary=frame')


# if __name__ == '__main__':
#     app.run(port = PORT_NUMBER)

@app.route('/webcam')
def webcam():
    return render_template('webcam.html')


@app.route('/video_feed')
def video_feed():
    username = session.get('user_username', 'guest')
    role = session.get('user_role', 'UNKNOWN')
    return Response(generate(username, role), mimetype='multipart/x-mixed-replace; boundary=frame')

@app.route('/stop', methods=['POST'])
def stop():
    global terminate_flag
    terminate_flag = True

    username = session.get('user_username', 'guest')
    role = session.get('user_role', 'UNKNOWN')
    stats = webcam_session_stats.get(username)

    if not stats:
        for _ in range(20):
            time.sleep(0.1)
            stats = webcam_session_stats.get(username)
            if stats:
                break

    if not stats:
        flash('No webcam session data available for report generation.', 'error')
        return render_template('webcam.html')

    report_time = datetime.datetime.now()
    report_filename, report_path = create_pdf_report(
        'WEBCAM',
        username,
        role,
        'LIVE_WEBCAM',
        stats['detections_summary'],
        report_time,
        extra_lines=[
            f"Frames Processed: {stats['frames_processed']}",
            f"Frames With Detections: {stats['frames_with_detections']}",
            f"Session Started: {stats['started_at'].strftime('%Y-%m-%d %H:%M:%S')}",
            f"Session Ended: {stats['ended_at'].strftime('%Y-%m-%d %H:%M:%S')}"
        ]
    )

    history_id = save_detection_history(
        username,
        role,
        'WEBCAM',
        'LIVE_WEBCAM',
        stats['detections_summary'],
        report_filename,
        report_path,
        report_time
    )

    report_details = {
        'username': username,
        'role': role,
        'source_filename': 'LIVE_WEBCAM',
        'status': 'DETECTED' if stats['total_detections'] > 0 else 'NO WEAPON DETECTED',
        'detection_count': stats['total_detections'],
        'detections': stats['detections_summary'],
        'frames_processed': stats['frames_processed'],
        'frames_with_detections': stats['frames_with_detections'],
        'report_filename': report_filename,
        'created_at': report_time.strftime('%Y-%m-%d %H:%M:%S'),
        'history_id': history_id
    }

    webcam_session_stats.pop(username, None)

    return render_template('webcam.html', report_details=report_details)
    
def build_chart_data(filtered_username=None):
    conn = get_db()
    if filtered_username:
        rows = conn.execute(
            'SELECT source_type, detection_summary FROM DetectionHistory WHERE username = ?',
            (filtered_username,)
        ).fetchall()
    else:
        rows = conn.execute(
            'SELECT source_type, detection_summary FROM DetectionHistory'
        ).fetchall()
    conn.close()

    weapon_counts = {}
    source_counts = {'IMAGE': 0, 'VIDEO': 0, 'WEBCAM': 0}

    for row in rows:
        source_type = row['source_type'] if row['source_type'] in source_counts else 'IMAGE'
        try:
            summary = json.loads(row['detection_summary']) if row['detection_summary'] else []
        except json.JSONDecodeError:
            summary = []

        row_detection_total = 0
        for item in summary:
            class_name = str(item.get('class_name', 'Unknown')).title()
            item_count = int(item.get('count', 1))
            row_detection_total += item_count
            weapon_counts[class_name] = weapon_counts.get(class_name, 0) + item_count

        source_counts[source_type] = source_counts.get(source_type, 0) + row_detection_total

    if not weapon_counts:
        weapon_counts = {'No Detection': 1}

    weapon_chart_data = [['Weapon', 'Count']]
    for label, count in sorted(weapon_counts.items(), key=lambda x: x[1], reverse=True):
        weapon_chart_data.append([label, count])

    source_chart_data = [
        ['Source', 'Count'],
        ['Image', source_counts.get('IMAGE', 0)],
        ['Video', source_counts.get('VIDEO', 0)],
        ['Live', source_counts.get('WEBCAM', 0)]
    ]

    return weapon_chart_data, source_chart_data


@app.route('/chart')
def chart():
    username = session.get('user_username')
    role = session.get('user_role')

    filtered_username = username if username and role == 'USER' else None
    weapon_chart_data, source_chart_data = build_chart_data(filtered_username)

    return render_template(
        "chart.html",
        weapon_chart_data=json.dumps(weapon_chart_data),
        source_chart_data=json.dumps(source_chart_data)
    )


@app.route('/admin/chart')
def admin_chart():
    if not session.get('is_admin_logged_in'):
        return redirect(url_for('admin_login'))

    weapon_chart_data, source_chart_data = build_chart_data()

    conn = get_db()
    user_rows = conn.execute(
        '''
        SELECT
            u.username,
            u.role,
            COUNT(h.id) AS total_reports,
            COALESCE(SUM(CASE WHEN h.source_type = 'IMAGE' THEN 1 ELSE 0 END), 0) AS image_reports,
            COALESCE(SUM(CASE WHEN h.source_type = 'VIDEO' THEN 1 ELSE 0 END), 0) AS video_reports,
            COALESCE(SUM(CASE WHEN h.source_type = 'WEBCAM' THEN 1 ELSE 0 END), 0) AS webcam_reports,
            COALESCE(SUM(h.detection_count), 0) AS total_detections,
            COALESCE(SUM(CASE WHEN h.detected = 1 THEN 1 ELSE 0 END), 0) AS detected_reports,
            MAX(h.created_at) AS last_activity
        FROM AppUser u
        LEFT JOIN DetectionHistory h ON h.username = u.username
        GROUP BY u.username, u.role
        ORDER BY total_reports DESC, total_detections DESC, u.username ASC
        '''
    ).fetchall()
    conn.close()

    user_chart_data = [['User', 'Detections']]
    for row in user_rows:
        user_chart_data.append([row['username'], int(row['total_detections'] or 0)])

    if len(user_chart_data) == 1:
        user_chart_data.append(['No Users', 0])

    return render_template(
        "admin/admin-chart.html",
        admin_username=session.get('admin_username', 'admin'),
        weapon_chart_data=json.dumps(weapon_chart_data),
        source_chart_data=json.dumps(source_chart_data),
        user_chart_data=json.dumps(user_chart_data),
        user_rows=user_rows
    )
    
    
@app.route('/performance')
def performance():
    is_admin = bool(session.get('is_admin_logged_in'))
    current_user = session.get('user_username')

    conn = get_db()
    if is_admin:
        performance_rows = conn.execute(
            '''
            SELECT
                h.username,
                COALESCE(u.role, 'UNKNOWN') AS role,
                COUNT(*) AS total_reports,
                SUM(CASE WHEN h.source_type = 'IMAGE' THEN 1 ELSE 0 END) AS image_reports,
                SUM(CASE WHEN h.source_type = 'VIDEO' THEN 1 ELSE 0 END) AS video_reports,
                SUM(CASE WHEN h.source_type = 'WEBCAM' THEN 1 ELSE 0 END) AS webcam_reports,
                SUM(h.detection_count) AS total_detections,
                SUM(CASE WHEN h.detected = 1 THEN 1 ELSE 0 END) AS detected_reports,
                MAX(h.created_at) AS last_activity
            FROM DetectionHistory h
            LEFT JOIN AppUser u ON u.username = h.username
            GROUP BY h.username, COALESCE(u.role, 'UNKNOWN')
            ORDER BY total_reports DESC, total_detections DESC
            '''
        ).fetchall()
    elif current_user:
        performance_rows = conn.execute(
            '''
            SELECT
                h.username,
                COALESCE(u.role, 'UNKNOWN') AS role,
                COUNT(*) AS total_reports,
                SUM(CASE WHEN h.source_type = 'IMAGE' THEN 1 ELSE 0 END) AS image_reports,
                SUM(CASE WHEN h.source_type = 'VIDEO' THEN 1 ELSE 0 END) AS video_reports,
                SUM(CASE WHEN h.source_type = 'WEBCAM' THEN 1 ELSE 0 END) AS webcam_reports,
                SUM(h.detection_count) AS total_detections,
                SUM(CASE WHEN h.detected = 1 THEN 1 ELSE 0 END) AS detected_reports,
                MAX(h.created_at) AS last_activity
            FROM DetectionHistory h
            LEFT JOIN AppUser u ON u.username = h.username
            WHERE h.username = ?
            GROUP BY h.username, COALESCE(u.role, 'UNKNOWN')
            ORDER BY total_reports DESC, total_detections DESC
            ''',
            (current_user,)
        ).fetchall()
    else:
        performance_rows = []

    total_users = len(performance_rows)
    total_reports = sum(int(row['total_reports'] or 0) for row in performance_rows)
    total_detections = sum(int(row['total_detections'] or 0) for row in performance_rows)
    image_reports = sum(int(row['image_reports'] or 0) for row in performance_rows)
    video_reports = sum(int(row['video_reports'] or 0) for row in performance_rows)
    webcam_reports = sum(int(row['webcam_reports'] or 0) for row in performance_rows)
    conn.close()

    return render_template(
        "admin/admin-performance.html",
        performance_rows=performance_rows,
        is_admin=is_admin,
        total_users=total_users,
        total_reports=total_reports,
        total_detections=total_detections,
        image_reports=image_reports,
        video_reports=video_reports,
        webcam_reports=webcam_reports
    )


@app.route('/admin/performance')
def admin_performance():
    if not session.get('is_admin_logged_in'):
        return redirect(url_for('admin_login'))
    return performance()

@app.route('/api/detections', methods=['GET'])
def api_detections():
    try:
        user_id = session.get('user_id')
        role = session.get('user_role', session.get('role', 'user')).lower()
        conn = get_db()
        c = conn.cursor()
        # First try the detections table (most accurate for history page)
        try:
            if role in ['admin', 'police']:
                c.execute('''SELECT id, weapon_type, confidence, location,
                    image_path, output_path, status, source, timestamp, user_id
                    FROM detections
                    ORDER BY id DESC LIMIT 100''')
            else:
                c.execute('''SELECT id, weapon_type, confidence, location,
                    image_path, output_path, status, source, timestamp, user_id
                    FROM detections
                    WHERE user_id = ?
                    ORDER BY id DESC LIMIT 100''', (user_id,))
            
            rows = c.fetchall()
            cols = [d[0] for d in c.description]
            result = [dict(zip(cols, row)) for row in rows]
            conn.close()
            if result:
                return jsonify(result)
        except Exception as e:
            pass
        # Fallback: read from DetectionHistory and reshape to match expected fields
        try:
            c.execute('''SELECT id, source_type, source_filename, detected,
                detection_count, detection_summary, created_at
                FROM DetectionHistory ORDER BY id DESC LIMIT 100''')
            rows = c.fetchall()
            result = []
            for row in rows:
                try:
                    summary = json.loads(row[5]) if row[5] else []
                except Exception:
                    summary = []
                top = summary[0] if summary else {}
                result.append({
                    'id': row[0],
                    'weapon_type': top.get('class_name', row[1] or 'Unknown'),
                    'confidence': top.get('max_confidence', top.get('confidence', 0)),
                    'location': row[2] or 'Unknown',
                    'image_path': row[2] or '',
                    'output_path': '',
                    'status': 'unresolved',
                    'source': (row[1] or 'image').lower(),
                    'timestamp': row[6] or '',
                    'detected': bool(row[3]),
                    'detection_count': row[4] or 0
                })
            conn.close()
            return jsonify(result)
        except Exception:
            pass
        conn.close()
        return jsonify([])
    except Exception as e:
        print(f"Detections error: {e}")
        return jsonify([])

@app.route('/api/detections_old_fallback', methods=['GET'])
def api_detections_old():
    try:
        conn = get_db()
        c = conn.cursor()
        for table in ['detection_results', 'Report']:
            try:
                c.execute(f'SELECT * FROM {table} ORDER BY id DESC LIMIT 50')
                rows = c.fetchall()
                cols = [d[0] for d in c.description]
                conn.close()
                return jsonify([dict(zip(cols, row)) for row in rows])
            except Exception:
                continue
        conn.close()
        return jsonify([])
    except Exception:
        return jsonify([])

@app.route('/api/alerts', methods=['GET'])
def api_alerts():
    try:
        conn = get_db()
        c = conn.cursor()
        for table in ['detections', 'detection_results', 'Report']:
            try:
                try:
                    c.execute(f"SELECT * FROM {table} WHERE status='pending' OR status='critical' ORDER BY id DESC LIMIT 20")
                except Exception:
                    c.execute(f'SELECT * FROM {table} ORDER BY id DESC LIMIT 20')
                rows = c.fetchall()
                cols = [d[0] for d in c.description]
                conn.close()
                return jsonify([dict(zip(cols, row)) for row in rows])
            except Exception:
                continue
        conn.close()
        return jsonify([])
    except Exception:
        return jsonify([])

@app.route('/api/alerts/<int:aid>/acknowledge', methods=['POST','OPTIONS'])
def ack_alert(aid):
    if request.method == 'OPTIONS':
        return '', 200
    try:
        conn = get_db()
        c = conn.cursor()
        tables = [r[0] for r in c.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
        updated = False
        for t in ['detections','alerts']:
            if t in tables:
                result = c.execute(f"UPDATE {t} SET status='acknowledged' WHERE id=?", (aid,))
                if result.rowcount > 0:
                    updated = True
                    break
        conn.commit()
        conn.close()
        print(f"Alert {aid} acknowledged: {updated}")
        return jsonify({'success': True, 'id': aid, 'status': 'acknowledged'})
    except Exception as e:
        print(f"Ack error: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/alerts/<int:aid>/resolve', methods=['POST','OPTIONS'])
def resolve_alert_route(aid):
    if request.method == 'OPTIONS':
        return '', 200
    try:
        conn = get_db()
        c = conn.cursor()
        tables = [r[0] for r in c.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
        for t in ['detections','alerts']:
            if t in tables:
                result = c.execute(f"UPDATE {t} SET status='resolved' WHERE id=?", (aid,))
                if result.rowcount > 0:
                    break
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'id': aid, 'status': 'resolved'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/alerts/<int:aid>/action_taken', methods=['POST','OPTIONS'])
def action_taken_route(aid):
    if request.method == 'OPTIONS':
        return '', 200
    try:
        conn = get_db()
        c = conn.cursor()
        tables = [r[0] for r in c.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
        for t in ['detections','alerts']:
            if t in tables:
                result = c.execute(f"UPDATE {t} SET status='action_taken' WHERE id=?", (aid,))
                if result.rowcount > 0:
                    break
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'id': aid, 'status': 'action_taken'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/alerts/<int:aid>/forward', methods=['POST','OPTIONS'])
def forward_alert_route(aid):
    if request.method == 'OPTIONS':
        return '', 200
    try:
        conn = get_db()
        c = conn.cursor()
        tables = [r[0] for r in c.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
        for t in ['detections','alerts']:
            if t in tables:
                result = c.execute(f"UPDATE {t} SET status='forwarded' WHERE id=?", (aid,))
                if result.rowcount > 0:
                    break
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'id': aid, 'status': 'forwarded'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/alerts/<int:aid>/delete', methods=['DELETE','POST','OPTIONS'])
def delete_alert_route(aid):
    if request.method == 'OPTIONS':
        return '', 200
    try:
        conn = get_db()
        c = conn.cursor()
        tables = [r[0] for r in c.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
        for t in ['detections','alerts']:
            if t in tables:
                c.execute(f"DELETE FROM {t} WHERE id=?", (aid,))
                break
        conn.commit()
        conn.close()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/reports', methods=['GET'])
def api_reports():
    try:
        reports_dir = os.path.join(os.path.dirname(__file__), 'reports')
        if not os.path.exists(reports_dir):
            return jsonify([])
        files = sorted(os.listdir(reports_dir))
        result = []
        for i, f in enumerate(files):
            if f.lower().endswith('.pdf'):
                result.append({'id': i + 1, 'filename': f, 'path': f'reports/{f}'})
        return jsonify(result)
    except Exception as e:
        return jsonify([])

@app.route('/api/report/<int:rid>/pdf', methods=['GET'])
def get_report_pdf(rid):
    try:
        reports_dir = os.path.join(os.path.dirname(__file__), 'reports')
        if not os.path.exists(reports_dir):
            return jsonify({'error':'No reports found'}), 404
        files = sorted([f for f in os.listdir(reports_dir) if f.lower().endswith('.pdf')])
        if rid <= len(files) and rid > 0:
            return send_from_directory(
                os.path.abspath(reports_dir),
                files[rid-1],
                as_attachment=False,
                mimetype='application/pdf'
            )
        return jsonify({'error': 'Report not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/generate_report', methods=['POST'])
def generate_report_api():
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.pdfgen import canvas
        import io
        from datetime import datetime
        
        data = request.get_json(force=True) or {}
        detections = data.get('detections', [])
        image_path = data.get('image_path', '')
        timestamp = data.get('timestamp', datetime.now().isoformat())
        
        user_id = session.get('user_id', 1)
        username = session.get('user_username', session.get('username', 'Unknown'))
        
        buffer = io.BytesIO()
        c = canvas.Canvas(buffer, pagesize=A4)
        width, height = A4
        
        c.setFillColorRGB(0.05, 0.07, 0.09)
        c.rect(0, 0, width, height, fill=1)
        
        c.setFillColorRGB(0.22, 0.49, 0.93)
        c.rect(0, height-80, width, 80, fill=1)
        c.setFillColorRGB(1, 1, 1)
        c.setFont("Helvetica-Bold", 20)
        c.drawString(40, height-45, "SentinelAI Detection Report")
        c.setFont("Helvetica", 11)
        c.drawString(40, height-65, "Weapon Detection System")
        
        c.setFillColorRGB(0.88, 0.91, 0.94)
        c.setFont("Helvetica-Bold", 12)
        c.drawString(40, height-120, "Report Details")
        
        c.setFont("Helvetica", 10)
        c.setFillColorRGB(0.58, 0.64, 0.72)
        y = height - 145
        info = [
          f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
          f"User: {username} (ID: {user_id})",
          f"Detection Time: {timestamp[:19].replace('T',' ')}",
          f"Image: {image_path or 'Unknown'}",
          f"Total Detections: {len(detections)}"
        ]
        for line in info:
          c.drawString(40, y, line)
          y -= 20
        
        y -= 20
        c.setFillColorRGB(0.88, 0.91, 0.94)
        c.setFont("Helvetica-Bold", 12)
        c.drawString(40, y, "Detection Results")
        y -= 25
        
        if detections:
          for i, det in enumerate(detections):
            weapon = str(det.get('class_name') or det.get('class') or det.get('label') or det.get('weapon_type') or 'Unknown')
            conf = float(det.get('confidence') or det.get('conf') or 0)
            if conf <= 1.0: conf = conf * 100
            
            c.setFillColorRGB(0.15, 0.20, 0.26)
            c.rect(40, y-25, width-80, 30, fill=1)
            c.setFillColorRGB(0.94, 0.27, 0.27)
            c.rect(40, y-25, 4, 30, fill=1)
            
            c.setFillColorRGB(1, 1, 1)
            c.setFont("Helvetica-Bold", 10)
            c.drawString(55, y-10, f"{i+1}. {weapon}")
            c.setFillColorRGB(0.94, 0.27, 0.27)
            c.setFont("Helvetica-Bold", 10)
            c.drawString(width-100, y-10, f"{conf:.1f}%")
            
            y -= 40
            if y < 100:
                c.showPage()
                y = height - 60
        else:
          c.setFillColorRGB(0.13, 0.77, 0.37)
          c.setFont("Helvetica-Bold", 12)
          c.drawString(40, y, "✓ No weapons detected - Area is safe")
        
        c.setFillColorRGB(0.13, 0.18, 0.27)
        c.rect(0, 0, width, 40, fill=1)
        c.setFillColorRGB(0.58, 0.64, 0.72)
        c.setFont("Helvetica", 9)
        c.drawString(40, 15, "SentinelAI Weapon Detection System © 2024 - Confidential")
        c.drawString(width-150, 15, f"Page 1")
        
        c.save()
        buffer.seek(0)
        
        reports_dir = os.path.join(os.path.dirname(__file__), 'reports')
        if not os.path.exists(reports_dir):
            os.makedirs(reports_dir)
        filename = f"report_{user_id}_{int(datetime.now().timestamp())}.pdf"
        filepath = os.path.join(reports_dir, filename)
        with open(filepath, 'wb') as f:
            f.write(buffer.getvalue())
        
        buffer.seek(0)
        from flask import send_file
        return send_file(
          buffer,
          mimetype='application/pdf',
          as_attachment=False,
          download_name=filename
        )
        
    except Exception as e:
        print(f"Report error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Flask app exposing yolov8 models")
    parser.add_argument("--port", default=5000, type=int, help="port number")
    args = parser.parse_args()
    #model = torch.hub.load('.', 'custom','best.pt', source='local')
    model = YOLO('best.pt')
    init_admin_db()
    init_db()
    app.run(host="0.0.0.0", port=args.port) 
