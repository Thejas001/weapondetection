import argparse
import csv
import io
import sqlite3
import json
from PIL import Image
import datetime
try:
    import torch
    TORCH_IMPORT_ERROR = None
except Exception as exc:
    torch = None
    TORCH_IMPORT_ERROR = exc
import cv2
import numpy as np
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
import uuid
import threading
try:
    from ultralytics import YOLO
    YOLO_IMPORT_ERROR = None
except Exception as exc:
    YOLO = None
    YOLO_IMPORT_ERROR = exc
try:
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas
    REPORTLAB_IMPORT_ERROR = None
except ModuleNotFoundError as exc:
    A4 = None
    canvas = None
    REPORTLAB_IMPORT_ERROR = exc
from flask import Flask, flash, request, render_template, redirect
from werkzeug.utils import secure_filename
from PIL import Image
import cv2
import os
import io
import base64

model = None
MODEL_LOAD_ERROR = None
# OPENCV_LOG_LEVEL=DEBUG, OPENCV_VIDEOIO_DEBUG=1
ALLOWED_EXTENSIONS = set(['jpg', 'jpeg', 'png'])
PORT_NUMBER = 5000
ADMIN_DB_PATH = os.path.join(os.path.dirname(__file__), 'admin.sqlite3')
REPORTS_DIR = os.path.join(os.path.dirname(__file__), 'reports')
EVIDENCE_DIR = os.path.join(os.path.dirname(__file__), 'static', 'evidence')
TRAIN_IMAGES_DIR = os.path.join(os.path.dirname(__file__), 'model', 'data', 'images', 'train')
terminate_flag = False
webcam_session_stats = {}
VIDEO_CHUNK_SECONDS = 15
ALERT_COALESCE_SECONDS = 30
ALERT_ESCALATION_SECONDS = 30
MAX_EVIDENCE_FRAMES = 4
VIDEO_CLASS_CONFIDENCE_FLOORS = {
    'knife': 45.0,
    'handgun': 72.0
}
VIDEO_CONSENSUS_WINDOW = 5
VIDEO_MIN_STREAK = 3
VIDEO_JOBS = {}
VIDEO_JOB_LOCK = threading.Lock()

from datetime import timedelta
app = Flask(__name__)
app.permanent_session_lifetime = timedelta(hours=24)

@app.after_request
def after_request(response):
    response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    return response

from flask_cors import CORS
origins = [
    "http://localhost:5000", "http://127.0.0.1:5000", "http://192.168.0.120:5000",
    "http://localhost:3001", "http://127.0.0.1:3001", "http://192.168.0.120:3001",
    "http://localhost:3002", "http://127.0.0.1:3002", "http://192.168.0.120:3002",
    "http://localhost:3003", "http://127.0.0.1:3003", "http://192.168.0.120:3003"
]
CORS(app, supports_credentials=True, origins=origins)
app.secret_key = "sentinelai-weapon-2024"
app.permanent_session_lifetime = timedelta(hours=24)
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_SECURE'] = False
app.config['SESSION_COOKIE_HTTPONLY'] = True


def ensure_reportlab():
    if REPORTLAB_IMPORT_ERROR is not None:
        raise RuntimeError(
            "PDF report generation requires the 'reportlab' package. "
            "Install backend dependencies with 'pip install -r requirements.txt' "
            "inside a working virtual environment."
        ) from REPORTLAB_IMPORT_ERROR


def wants_json_response():
    accept_header = (request.headers.get('Accept') or '').lower()
    return 'application/json' in accept_header or bool(request.args.get('json'))


def detection_error_response(message, status_code=500, details=None):
    payload = {
        'success': False,
        'error': message
    }
    if details:
        payload['details'] = details

    if wants_json_response():
        return jsonify(payload), status_code

    flash(message, 'error')
    return render_template('image.html', detection_error=message, detection_details=details), status_code


def render_detection_template(template_name, status_code=200, **context):
    if wants_json_response():
        payload = {
            'success': False
        }
        if context.get('detection_error'):
            payload['error'] = context['detection_error']
        if context.get('detection_details'):
            payload['details'] = context['detection_details']
        if context.get('report_details') is not None:
            payload['report_details'] = context['report_details']
        return jsonify(payload), status_code

    if context.get('detection_error'):
        flash(context['detection_error'], 'error')
    return render_template(template_name, **context), status_code


def get_detection_model():
    global model, MODEL_LOAD_ERROR

    if model is not None:
        return model

    import_error = TORCH_IMPORT_ERROR or YOLO_IMPORT_ERROR
    if import_error is not None:
        raise RuntimeError(
            "Weapon detection is unavailable because the ML runtime could not be imported. "
            f"Original error: {import_error}"
        ) from import_error

    try:
        model = YOLO('best.pt')
        MODEL_LOAD_ERROR = None
        return model
    except Exception as exc:
        MODEL_LOAD_ERROR = exc
        raise RuntimeError(
            "Weapon detection model failed to load. "
            f"Original error: {exc}"
        ) from exc


def get_detection_runtime_error():
    try:
        get_detection_model()
        return None
    except Exception as exc:
        details = str(exc)
        if 'torch_python.dll' in details or 'ML runtime could not be imported' in details:
            details = (
                f"{details} "
                "The selected Python environment cannot load PyTorch. "
                "Restart the app with a working virtual environment or reinstall the backend dependencies."
            )
        return details


def get_webcam_access_error(camera_index=0):
    cap = cv2.VideoCapture(camera_index)
    try:
        if not cap.isOpened():
            return (
                "Unable to access the webcam. "
                "Close other apps using the camera, check Windows camera permissions, and retry."
            )
        return None
    finally:
        cap.release()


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
        xyxy = box.xyxy[0].tolist() if getattr(box, 'xyxy', None) is not None else [0, 0, 0, 0]
        detections.append({
            'class_id': class_id,
            'class_name': class_name,
            'confidence': round(confidence * 100, 2),
            'bbox': [int(value) for value in xyxy]
        })
    return detections


def filter_video_detections(frame_detections, recent_frames):
    filtered = []
    current_classes = []

    for detection in frame_detections:
        class_name = str(detection.get('class_name', '')).strip()
        confidence = float(detection.get('confidence') or 0)
        min_confidence = VIDEO_CLASS_CONFIDENCE_FLOORS.get(class_name.lower(), 60.0)
        if confidence >= min_confidence:
            filtered.append(detection)
            current_classes.append(class_name.lower())

    recent_frames.append(current_classes)
    if len(recent_frames) > VIDEO_CONSENSUS_WINDOW:
        recent_frames.pop(0)

    class_presence = {}
    for classes in recent_frames:
        for class_name in set(classes):
            class_presence[class_name] = class_presence.get(class_name, 0) + 1

    stable_classes = {
        class_name
        for class_name, count in class_presence.items()
        if count >= VIDEO_MIN_STREAK
    }

    if not stable_classes:
        return []

    return [
        detection for detection in filtered
        if str(detection.get('class_name', '')).lower() in stable_classes
    ]


def annotate_frame_with_detections(frame, detections):
    annotated = frame.copy()
    colors = {
        'knife': (0, 200, 255),
        'handgun': (0, 80, 255)
    }

    for detection in detections:
        x1, y1, x2, y2 = detection.get('bbox', [0, 0, 0, 0])
        class_name = str(detection.get('class_name', 'Unknown'))
        confidence = float(detection.get('confidence') or 0)
        color = colors.get(class_name.lower(), (0, 255, 0))
        label = f"{class_name} {confidence:.1f}%"

        cv2.rectangle(annotated, (x1, y1), (x2, y2), color, 2)
        text_y = y1 - 10 if y1 > 20 else y1 + 20
        cv2.putText(
            annotated,
            label,
            (x1, text_y),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            color,
            2,
            cv2.LINE_AA
        )

    return annotated


def build_video_report_details(filename, username, role, frame_count, frames_with_detections,
                               chunk_summaries, detections_summary, total_detections,
                               report_filename, report_time, history_id, preview_video_url,
                               preview_stream_url):
    return {
        'username': username,
        'role': role,
        'source_filename': filename,
        'status': 'DETECTED' if total_detections > 0 else 'NO WEAPON DETECTED',
        'detection_count': total_detections,
        'detections': detections_summary,
        'frames_processed': frame_count,
        'frames_with_detections': frames_with_detections,
        'chunk_size_seconds': VIDEO_CHUNK_SECONDS,
        'chunk_summaries': chunk_summaries,
        'report_filename': report_filename,
        'created_at': report_time.strftime('%Y-%m-%d %H:%M:%S'),
        'history_id': history_id,
        'preview_video_url': preview_video_url,
        'preview_stream_url': preview_stream_url
    }


def update_video_job(job_id, **updates):
    with VIDEO_JOB_LOCK:
        job = VIDEO_JOBS.get(job_id)
        if not job:
            return
        job.update(updates)
        job['updated_at'] = time.time()


def process_video_detection_file(job_id, filepath, output_path, filename, username, role, user_id):
    try:
        detection_model = get_detection_model()
        cap = cv2.VideoCapture(filepath)
        if not cap.isOpened():
            raise RuntimeError(
                "The uploaded video could not be opened. Please try another MP4 file."
            )

        frame_count = 0
        frames_with_detections = 0
        class_counts = {}
        class_max_conf = {}
        chunk_summaries = []
        current_chunk_index = 0
        chunk_started_at_seconds = 0.0
        chunk_class_counts = {}
        chunk_class_max_conf = {}
        recent_video_detection_frames = []

        frame_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)) or 640
        frame_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)) or 480
        fps = cap.get(cv2.CAP_PROP_FPS)
        fps = fps if fps and fps > 0 else 25.0
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) or 0

        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out = cv2.VideoWriter(output_path, fourcc, fps, (frame_width, frame_height))
        if not out.isOpened():
            raise RuntimeError("The processed video output file could not be created.")

        update_video_job(job_id, status='processing', total_frames=total_frames, fps=fps)

        try:
            while cap.isOpened():
                ret, frame = cap.read()
                if not ret:
                    break

                frame_count += 1
                results = detection_model(frame, conf=0.55, iou=0.5, verbose=False)
                frame_detections = extract_detection_details(results[0])
                stable_frame_detections = filter_video_detections(
                    frame_detections,
                    recent_video_detection_frames
                )
                current_seconds = frame_count / fps
                next_chunk_index = int(current_seconds // VIDEO_CHUNK_SECONDS)
                if next_chunk_index != current_chunk_index:
                    chunk_summaries.append({
                        'chunk_index': current_chunk_index + 1,
                        'started_second': round(chunk_started_at_seconds, 2),
                        'ended_second': round(current_seconds, 2),
                        'detections': [
                            {
                                'class_name': class_name,
                                'count': count,
                                'max_confidence': round(chunk_class_max_conf.get(class_name, 0), 2)
                            }
                            for class_name, count in chunk_class_counts.items()
                        ]
                    })
                    current_chunk_index = next_chunk_index
                    chunk_started_at_seconds = current_seconds
                    chunk_class_counts = {}
                    chunk_class_max_conf = {}
                if stable_frame_detections:
                    frames_with_detections += 1
                for detection in stable_frame_detections:
                    class_name = detection['class_name']
                    confidence = detection['confidence']
                    class_counts[class_name] = class_counts.get(class_name, 0) + 1
                    current_max = class_max_conf.get(class_name, 0)
                    if confidence > current_max:
                        class_max_conf[class_name] = confidence
                    chunk_class_counts[class_name] = chunk_class_counts.get(class_name, 0) + 1
                    if confidence > chunk_class_max_conf.get(class_name, 0):
                        chunk_class_max_conf[class_name] = confidence
                    save_detection(
                        weapon_type=class_name,
                        confidence=confidence,
                        image_path=filename,
                        output_path=output_path,
                        source="video",
                        location="Video Upload",
                        frame=frame,
                        camera_id=filename,
                        detected_at=iso_now(),
                        chunk_started_at=f"{int(chunk_started_at_seconds)}s",
                        chunk_ended_at=f"{int(current_seconds)}s",
                        user_id=user_id,
                        username=username
                    )

                annotated_frame = annotate_frame_with_detections(frame, stable_frame_detections)
                out.write(annotated_frame)

                encoded, jpeg = cv2.imencode('.jpg', annotated_frame)
                if encoded:
                    update_video_job(
                        job_id,
                        latest_frame=jpeg.tobytes(),
                        frames_processed=frame_count,
                        frames_with_detections=frames_with_detections,
                        progress=(frame_count / total_frames) if total_frames else 0
                    )
        finally:
            cap.release()
            out.release()
            cv2.destroyAllWindows()

        chunk_summaries.append({
            'chunk_index': current_chunk_index + 1,
            'started_second': round(chunk_started_at_seconds, 2),
            'ended_second': round(frame_count / fps if fps else 0, 2),
            'detections': [
                {
                    'class_name': class_name,
                    'count': count,
                    'max_confidence': round(chunk_class_max_conf.get(class_name, 0), 2)
                }
                for class_name, count in chunk_class_counts.items()
            ]
        })

        detections_summary = []
        total_detections = 0
        for class_name, count in class_counts.items():
            total_detections += count
            detections_summary.append({
                'class_name': class_name,
                'count': count,
                'max_confidence': round(class_max_conf.get(class_name, 0), 2)
            })

        report_time = datetime.datetime.now()
        report_filename, report_path = create_pdf_report(
            'VIDEO',
            username,
            role,
            filename,
            detections_summary,
            report_time,
            extra_lines=[
                f'Frames Processed: {frame_count}',
                f'Frames With Detections: {frames_with_detections}',
                f'Chunk Size: {VIDEO_CHUNK_SECONDS} seconds',
                f'Chunks Processed: {len(chunk_summaries)}'
            ]
        )
        history_id = save_detection_history(
            username,
            role,
            'VIDEO',
            filename,
            detections_summary,
            report_filename,
            report_path,
            report_time
        )

        report_details = build_video_report_details(
            filename=filename,
            username=username,
            role=role,
            frame_count=frame_count,
            frames_with_detections=frames_with_detections,
            chunk_summaries=chunk_summaries,
            detections_summary=detections_summary,
            total_detections=total_detections,
            report_filename=report_filename,
            report_time=report_time,
            history_id=history_id,
            preview_video_url=f"/processed_video/{job_id}?t={int(time.time())}",
            preview_stream_url=f"/video_job_stream/{job_id}?t={int(time.time())}"
        )

        update_video_job(
            job_id,
            status='completed',
            frames_processed=frame_count,
            frames_with_detections=frames_with_detections,
            progress=1,
            report_details=report_details
        )
    except Exception as exc:
        print(f"[ERROR] Video detection failed: {exc}")
        update_video_job(job_id, status='failed', error=get_detection_runtime_error() or str(exc))
    finally:
        if os.path.exists(filepath):
            try:
                os.remove(filepath)
            except OSError:
                pass


def create_pdf_report(source_type, username, role, source_filename, detections, report_time, extra_lines=None):
    ensure_reportlab()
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


def parse_json_list(raw_value):
    if not raw_value:
        return []
    if isinstance(raw_value, list):
        return raw_value
    try:
        parsed = json.loads(raw_value)
        return parsed if isinstance(parsed, list) else []
    except Exception:
        return []


def iso_now():
    return datetime.datetime.now().isoformat(timespec='seconds')


def safe_slug(value, fallback='item'):
    normalized = re.sub(r'[^a-zA-Z0-9_-]+', '-', str(value or '')).strip('-').lower()
    return normalized or fallback


def ensure_dir(path):
    os.makedirs(path, exist_ok=True)
    return path


def public_path_from_absolute(path_value):
    if not path_value:
        return ''
    rel_path = os.path.relpath(path_value, os.path.dirname(__file__)).replace('\\', '/')
    return f'/{rel_path}'


def save_evidence_frame(frame, incident_external_id, frame_label):
    if frame is None:
        return '', ''

    evidence_folder = ensure_dir(os.path.join(EVIDENCE_DIR, safe_slug(incident_external_id, 'incident')))
    filename = f"{safe_slug(frame_label, 'frame')}_{uuid.uuid4().hex[:8]}.jpg"
    absolute_path = os.path.join(evidence_folder, filename)
    success, encoded = cv2.imencode('.jpg', frame)
    if not success:
        return '', ''
    with open(absolute_path, 'wb') as evidence_file:
        evidence_file.write(encoded.tobytes())
    return absolute_path, public_path_from_absolute(absolute_path)


def resolve_camera_metadata(camera_id=None, location=None):
    raw_camera = camera_id or location or 'camera-default'
    raw_location = location or camera_id or 'Unknown location'
    zone_name = 'Central Zone'
    authority = 'police'

    conn = get_db()
    try:
        row = conn.execute(
            '''
            SELECT camera_id, camera_name, zone_name, authority_username
            FROM camera_zones
            WHERE LOWER(camera_id) = LOWER(?)
               OR LOWER(camera_name) = LOWER(?)
            LIMIT 1
            ''',
            (str(raw_camera), str(raw_location))
        ).fetchone()
    finally:
        conn.close()

    if row:
        raw_camera = row['camera_id'] or raw_camera
        raw_location = row['camera_name'] or raw_location
        zone_name = row['zone_name'] or zone_name
        authority = row['authority_username'] or authority

    return {
        'camera_id': str(raw_camera),
        'camera_location': str(raw_location),
        'zone_name': str(zone_name),
        'authority_username': str(authority)
    }


def append_timeline_event(existing_timeline, status, note, event_time=None, actor='system'):
    timeline = parse_json_list(existing_timeline)
    timeline.append({
        'time': event_time or iso_now(),
        'status': status,
        'actor': actor,
        'note': note
    })
    return json.dumps(timeline[-25:])


def generate_incident_report(incident_id):
    conn = get_db()
    incident_row = conn.execute(
        'SELECT * FROM incidents WHERE id = ?',
        (incident_id,)
    ).fetchone()
    if incident_row is None:
        conn.close()
        raise FileNotFoundError('Incident not found')

    evidence_rows = conn.execute(
        '''
        SELECT frame_public_path, captured_at, confidence
        FROM incident_evidence
        WHERE incident_id = ?
        ORDER BY id ASC
        ''',
        (incident_id,)
    ).fetchall()
    conn.close()

    report_time = datetime.datetime.now()
    report_filename = f"incident_{incident_row['external_id']}_{report_time.strftime('%Y%m%d_%H%M%S')}.pdf"
    report_path = os.path.join(ensure_dir(REPORTS_DIR), report_filename)

    ensure_reportlab()
    pdf = canvas.Canvas(report_path, pagesize=A4)
    page_width, page_height = A4
    y = page_height - 40

    def new_page():
        nonlocal y
        pdf.showPage()
        y = page_height - 40
        pdf.setFont('Helvetica', 10)

    pdf.setFont('Helvetica-Bold', 16)
    pdf.drawString(40, y, 'Sentinel AI Incident Report')
    y -= 24

    pdf.setFont('Helvetica', 10)
    metadata_lines = [
        f"Incident ID: {incident_row['external_id']}",
        f"Status: {incident_row['status']}",
        f"Weapon/Object: {incident_row['weapon_type']}",
        f"Confidence: {round(float(incident_row['max_confidence'] or incident_row['confidence'] or 0), 2)}%",
        f"Camera ID: {incident_row['camera_id']}",
        f"Location: {incident_row['camera_location']}",
        f"Zone: {incident_row['zone_name']}",
        f"Assigned Authority: {incident_row['assigned_authority']}",
        f"First Detected: {incident_row['first_detected_at']}",
        f"Last Detected: {incident_row['last_detected_at']}",
        f"Timeline Status: {incident_row['response_status'] or incident_row['status']}",
        f"Evidence Frames: {incident_row['evidence_count'] or 0}",
        f"Detection Hits: {incident_row['detection_count'] or 0}"
    ]
    for line in metadata_lines:
        pdf.drawString(40, y, line)
        y -= 15
        if y < 70:
            new_page()

    timeline = parse_json_list(incident_row['timeline_json'])
    pdf.setFont('Helvetica-Bold', 12)
    pdf.drawString(40, y, 'Timeline of Events')
    y -= 20
    pdf.setFont('Helvetica', 10)
    if not timeline:
        pdf.drawString(50, y, 'No timeline entries recorded.')
        y -= 15
    else:
        for event in timeline:
            line = f"{event.get('time', '')} | {event.get('status', '')} | {event.get('note', '')}"
            pdf.drawString(50, y, line[:110])
            y -= 14
            if y < 70:
                new_page()

    pdf.setFont('Helvetica-Bold', 12)
    pdf.drawString(40, y, 'Evidence Snapshots')
    y -= 20
    if not evidence_rows:
        pdf.setFont('Helvetica', 10)
        pdf.drawString(50, y, 'No evidence snapshots recorded.')
        y -= 15
    else:
        for evidence in evidence_rows:
            evidence_path = (evidence['frame_public_path'] or '').lstrip('/').replace('/', os.sep)
            absolute_path = os.path.join(os.path.dirname(__file__), evidence_path)
            pdf.setFont('Helvetica', 10)
            pdf.drawString(50, y, f"{evidence['captured_at']} | Confidence {round(float(evidence['confidence'] or 0), 2)}%")
            y -= 12
            if os.path.exists(absolute_path):
                try:
                    pdf.drawImage(absolute_path, 50, max(y - 150, 60), width=180, height=135, preserveAspectRatio=True, mask='auto')
                    y -= 150
                except Exception:
                    pdf.drawString(50, y, f"Snapshot path: {evidence['frame_public_path']}")
                    y -= 14
            else:
                pdf.drawString(50, y, f"Snapshot path: {evidence['frame_public_path']}")
                y -= 14
            if y < 80:
                new_page()

    pdf.save()

    conn = get_db()
    try:
        conn.execute(
            'UPDATE incidents SET report_filename = ?, report_path = ?, updated_at = ? WHERE id = ?',
            (report_filename, report_path, iso_now(), incident_id)
        )
        conn.commit()
    finally:
        conn.close()

    return report_filename, report_path


def record_incident_alert(weapon_type, confidence, source='image', location='Upload', user_id=None,
                          frame=None, camera_id=None, detected_at=None, chunk_started_at=None,
                          chunk_ended_at=None, source_filename=None, username=None):
    if not weapon_type or str(weapon_type).strip().lower() == 'no weapon':
        return None

    if user_id is None:
        user_id = session.get('user_id', 1)

    detected_at = detected_at or iso_now()
    metadata = resolve_camera_metadata(camera_id=camera_id or source_filename or location, location=location)
    username = username or session.get('username') or session.get('user_username') or 'guest'
    confidence_value = round(float(confidence or 0), 2)
    source_name = str(source or 'image').strip().lower()
    assigned_authority = 'admin'

    conn = get_db()
    conn.row_factory = sqlite3.Row
    try:
        existing = conn.execute(
            '''
            SELECT *
            FROM incidents
            WHERE LOWER(status) NOT IN ('resolved', 'closed')
              AND LOWER(camera_id) = LOWER(?)
              AND LOWER(weapon_type) = LOWER(?)
              AND (
                  strftime('%s', ?) - strftime('%s', COALESCE(last_detected_at, first_detected_at, ?))
              ) <= ?
            ORDER BY id DESC
            LIMIT 1
            ''',
            (
                metadata['camera_id'],
                str(weapon_type),
                detected_at,
                detected_at,
                ALERT_COALESCE_SECONDS
            )
        ).fetchone()

        if existing is None:
            external_id = f"INC-{datetime.datetime.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:8].upper()}"
            timeline_json = append_timeline_event(
                [],
                'created',
                f"Detection created for {weapon_type} at {metadata['camera_location']}",
                event_time=detected_at
            )
            cursor = conn.execute(
                '''
                INSERT INTO incidents (
                    external_id, weapon_type, confidence, max_confidence, source, source_filename,
                    camera_id, camera_location, zone_name, assigned_authority, status, response_status,
                    escalation_level, escalated_at, first_detected_at, last_detected_at,
                    detection_count, evidence_count, user_id, username, timeline_json,
                    chunk_started_at, chunk_ended_at, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unresolved', 'pending', 0, NULL, ?, ?, 1, 0, ?, ?, ?, ?, ?, ?, ?)
                ''',
                (
                    external_id,
                    str(weapon_type),
                    confidence_value,
                    confidence_value,
                    str(source or 'image'),
                    str(source_filename or ''),
                    metadata['camera_id'],
                    metadata['camera_location'],
                    metadata['zone_name'],
                    assigned_authority,
                    detected_at,
                    detected_at,
                    int(user_id or 0),
                    username,
                    timeline_json,
                    chunk_started_at,
                    chunk_ended_at,
                    detected_at,
                    detected_at
                )
            )
            incident_id = cursor.lastrowid
        else:
            incident_id = existing['id']
            updated_timeline = append_timeline_event(
                existing['timeline_json'],
                'detected',
                f"Detection reaffirmed at {metadata['camera_location']} ({confidence_value}%)",
                event_time=detected_at
            )
            conn.execute(
                '''
                UPDATE incidents
                SET confidence = ?,
                    max_confidence = CASE WHEN COALESCE(max_confidence, 0) > ? THEN max_confidence ELSE ? END,
                    last_detected_at = ?,
                    detection_count = COALESCE(detection_count, 0) + 1,
                    timeline_json = ?,
                    chunk_started_at = COALESCE(chunk_started_at, ?),
                    chunk_ended_at = ?,
                    updated_at = ?
                WHERE id = ?
                ''',
                (
                    confidence_value,
                    confidence_value,
                    confidence_value,
                    detected_at,
                    updated_timeline,
                    chunk_started_at,
                    chunk_ended_at or detected_at,
                    detected_at,
                    incident_id
                )
            )

        evidence_total = conn.execute(
            'SELECT COUNT(*) AS total FROM incident_evidence WHERE incident_id = ?',
            (incident_id,)
        ).fetchone()['total']

        if frame is not None and evidence_total < MAX_EVIDENCE_FRAMES:
            incident_row = conn.execute(
                'SELECT external_id FROM incidents WHERE id = ?',
                (incident_id,)
            ).fetchone()
            absolute_path, public_path = save_evidence_frame(
                frame,
                incident_row['external_id'],
                f"{metadata['camera_id']}_{weapon_type}_{evidence_total + 1}"
            )
            if public_path:
                conn.execute(
                    '''
                    INSERT INTO incident_evidence (
                        incident_id, frame_public_path, captured_at, confidence, weapon_type
                    ) VALUES (?, ?, ?, ?, ?)
                    ''',
                    (incident_id, public_path, detected_at, confidence_value, str(weapon_type))
                )
                conn.execute(
                    'UPDATE incidents SET evidence_count = COALESCE(evidence_count, 0) + 1, updated_at = ? WHERE id = ?',
                    (detected_at, incident_id)
                )

        conn.execute(
            '''
            UPDATE incidents
            SET escalation_level = CASE
                    WHEN LOWER(COALESCE(status, 'unresolved')) IN ('resolved', 'closed') THEN escalation_level
                    WHEN strftime('%s', ?) - strftime('%s', first_detected_at) >= ? THEN 1
                    ELSE escalation_level
                END,
                escalated_at = CASE
                    WHEN LOWER(COALESCE(status, 'unresolved')) IN ('resolved', 'closed') THEN escalated_at
                    WHEN strftime('%s', ?) - strftime('%s', first_detected_at) >= ? THEN COALESCE(escalated_at, ?)
                    ELSE escalated_at
                END,
                assigned_authority = CASE
                    WHEN LOWER(COALESCE(status, 'unresolved')) IN ('resolved', 'closed') THEN assigned_authority
                    WHEN LOWER(COALESCE(assigned_authority, 'admin')) = 'admin' THEN assigned_authority
                    WHEN strftime('%s', ?) - strftime('%s', first_detected_at) >= ? THEN 'police-supervisor'
                    ELSE assigned_authority
                END
            WHERE id = ?
            ''',
            (
                detected_at,
                ALERT_ESCALATION_SECONDS,
                detected_at,
                ALERT_ESCALATION_SECONDS,
                detected_at,
                detected_at,
                ALERT_ESCALATION_SECONDS,
                incident_id
            )
        )

        conn.commit()
        return incident_id
    finally:
        conn.close()


def save_detection(weapon_type, confidence, image_path=None, output_path=None, source="image", location="Upload", user_id=None,
                   frame=None, camera_id=None, detected_at=None, chunk_started_at=None, chunk_ended_at=None,
                   username=None):
    """Save a single weapon detection to the detections table for the alerts/history pages."""
    try:
        if user_id is None:
            user_id = session.get('user_id', 1)
        metadata = resolve_camera_metadata(camera_id=camera_id or image_path or location, location=location)
        incident_id = record_incident_alert(
            weapon_type=weapon_type,
            confidence=confidence,
            source=source,
            location=metadata['camera_location'],
            user_id=user_id,
            frame=frame,
            camera_id=metadata['camera_id'],
            detected_at=detected_at,
            chunk_started_at=chunk_started_at,
            chunk_ended_at=chunk_ended_at,
            source_filename=image_path,
            username=username
        )
        conn = get_db()
        c = conn.cursor()
        c.execute('''INSERT INTO detections
            (weapon_type, confidence, location, image_path, output_path, user_id, source, status, forwarded_to, incident_id, camera_id, zone_name)
            VALUES (?,?,?,?,?,?,?,"unresolved",?,?,?,?)''',
            (
                str(weapon_type),
                float(confidence) if confidence else 0.0,
                metadata['camera_location'],
                str(image_path) if image_path else "",
                str(output_path) if output_path else "",
                int(user_id),
                source,
                metadata['authority_username'],
                incident_id,
                metadata['camera_id'],
                metadata['zone_name']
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
        c.execute('''CREATE TABLE IF NOT EXISTS camera_zones (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            camera_id TEXT UNIQUE NOT NULL,
            camera_name TEXT,
            zone_name TEXT NOT NULL,
            authority_username TEXT NOT NULL DEFAULT 'police'
        )''')
        c.execute('''CREATE TABLE IF NOT EXISTS incidents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            external_id TEXT UNIQUE NOT NULL,
            weapon_type TEXT NOT NULL,
            confidence REAL DEFAULT 0,
            max_confidence REAL DEFAULT 0,
            source TEXT DEFAULT 'image',
            source_filename TEXT DEFAULT '',
            camera_id TEXT NOT NULL,
            camera_location TEXT NOT NULL,
            zone_name TEXT NOT NULL,
            assigned_authority TEXT NOT NULL DEFAULT 'police',
            status TEXT NOT NULL DEFAULT 'unresolved',
            response_status TEXT DEFAULT 'pending',
            escalation_level INTEGER DEFAULT 0,
            escalated_at TEXT,
            first_detected_at TEXT NOT NULL,
            last_detected_at TEXT NOT NULL,
            detection_count INTEGER DEFAULT 0,
            evidence_count INTEGER DEFAULT 0,
            user_id INTEGER,
            username TEXT DEFAULT '',
            timeline_json TEXT DEFAULT '[]',
            chunk_started_at TEXT,
            chunk_ended_at TEXT,
            report_filename TEXT,
            report_path TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )''')
        c.execute('''CREATE TABLE IF NOT EXISTS incident_evidence (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            incident_id INTEGER NOT NULL,
            frame_public_path TEXT NOT NULL,
            captured_at TEXT NOT NULL,
            confidence REAL DEFAULT 0,
            weapon_type TEXT DEFAULT '',
            FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE CASCADE
        )''')
        conn.commit()
        print("Database initialized successfully")
        # Migrate: ensure status/forwarded_to/source columns exist on detections table
        for col_sql in [
            "ALTER TABLE detections ADD COLUMN status TEXT DEFAULT 'unresolved'",
            "ALTER TABLE detections ADD COLUMN forwarded_to TEXT DEFAULT NULL",
            "ALTER TABLE detections ADD COLUMN source TEXT DEFAULT 'image'",
            "ALTER TABLE detections ADD COLUMN incident_id INTEGER DEFAULT NULL",
            "ALTER TABLE detections ADD COLUMN camera_id TEXT DEFAULT NULL",
            "ALTER TABLE detections ADD COLUMN zone_name TEXT DEFAULT NULL",
        ]:
            try:
                c.execute(col_sql)
            except Exception:
                pass  # Column already exists
        zone_defaults = [
            ('LIVE_WEBCAM', 'Live Camera', 'Central Zone', 'police'),
            ('video-upload', 'Video Upload', 'Central Zone', 'police'),
            ('image-upload', 'Image Upload', 'Central Zone', 'police'),
        ]
        for zone_row in zone_defaults:
            c.execute(
                '''
                INSERT OR IGNORE INTO camera_zones (camera_id, camera_name, zone_name, authority_username)
                VALUES (?, ?, ?, ?)
                ''',
                zone_row
            )
        c.execute("UPDATE users SET department = COALESCE(NULLIF(department, ''), 'Central Zone') WHERE LOWER(role) = 'police'")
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

def generate(username='guest', role='UNKNOWN', user_id=None):
    global terminate_flag
    terminate_flag = False
    detection_model = get_detection_model()

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        raise RuntimeError(
            "Unable to access the webcam. "
            "Close other apps using the camera, check Windows camera permissions, and retry."
        )
    frame_count = 0
    frames_with_detections = 0
    class_counts = {}
    class_max_conf = {}
    last_saved_detection_time = {}
    started_at = datetime.datetime.now()

    while cap.isOpened():
        if terminate_flag:
            break

        success, frame = cap.read()

        if success:
            frame_count += 1

            # Run YOLOv8 inference on the frame
            results = detection_model(
                frame,
                conf=0.55,  # Lowered from 0.25 for better detection sensitivity
                iou=0.5
            )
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

                # Persist live detections immediately so alerts can be pushed without waiting for the session to end.
                now = time.time()
                last_saved = last_saved_detection_time.get(class_name, 0)
                if now - last_saved >= 1:
                    save_detection(
                        weapon_type=class_name,
                        confidence=confidence,
                        image_path="LIVE_WEBCAM",
                        output_path="",
                        source="webcam",
                        location="Live Camera",
                        user_id=user_id,
                        username=username,
                        frame=frame,
                        camera_id='LIVE_WEBCAM',
                        detected_at=iso_now()
                    )
                    last_saved_detection_time[class_name] = now

            # Visualize the results on the frame
            annotated_frame = results[0].plot()

            # Encode the frame as JPEG
            ret, jpeg = cv2.imencode('.jpg', annotated_frame)

            # Yield the JPEG data to Flask
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + jpeg.tobytes() + b'\r\n')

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


@app.route('/mixkit-urgent-simple-tone-loop-2976.wav')
def alert_audio_file():
    return send_file(
        os.path.join(os.path.dirname(__file__), 'mixkit-urgent-simple-tone-loop-2976.wav'),
        mimetype='audio/wav'
    )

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

        if not username or not password:
            return jsonify({
                'success': False,
                'error': 'All fields required'
            }), 400

        if role and role not in ['admin', 'police', 'user']:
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

            # Preferred match: username + password + active status
            c.execute('''
                SELECT id, full_name, username, role
                FROM users
                WHERE LOWER(username)=?
                AND password=?
                AND status="active"
            ''', (username, password))
            user = c.fetchone()
            print(f"Credential match: {dict(user) if user else 'NO MATCH'}")

            if user:
                actual_role = (user[3] or '').lower()
                if role and role != actual_role:
                    print(f"Role override: requested '{role}', actual '{actual_role}'")
                c.execute(
                    'UPDATE users SET '
                    'last_login=CURRENT_TIMESTAMP '
                    'WHERE id=?',
                    (user[0],)
                )
                conn.commit()
                session.pop('is_admin_logged_in', None)
                session.pop('admin_username', None)
                session.pop('is_user_logged_in', None)
                session.pop('user_username', None)
                session.pop('user_role', None)
                session.permanent = True
                session['user_id']   = user[0]
                session['username']  = user[2]
                session['role']      = actual_role
                session['full_name'] = user[1]
                if actual_role == 'admin':
                    session['is_admin_logged_in'] = True
                    session['admin_username'] = user[2]
                else:
                    session['is_user_logged_in'] = True
                    session['user_username'] = user[2]
                    session['user_role'] = actual_role.upper()

                redirect_url = {
                    'admin': url_for('admin_dash'),
                    'police': url_for('police_dash'),
                    'user': url_for('user_dashboard'),
                }.get(actual_role, url_for('index', tab='login'))
                print(f"Login SUCCESS: {user[2]} as {actual_role}")
                return jsonify({
                    'success':   True,
                    'role':      actual_role,
                    'username':  user[2],
                    'full_name': user[1],
                    'redirect_url': redirect_url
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
                    'error': 'Wrong username or password'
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

@app.route('/api/users', methods=['GET', 'POST'])
def get_users():
    conn = get_db()
    try:
        if request.method == 'POST':
            requester_role = get_session_role()
            if requester_role != 'admin':
                return jsonify({'success': False, 'error': 'Admin access required'}), 403

            data = request.get_json(force=True) or {}
            username = str(data.get('username', '')).strip().lower()
            password = str(data.get('password', '')).strip()
            role = str(data.get('role', 'user')).strip().lower()
            full_name = str(data.get('full_name', username)).strip() or username
            email = str(data.get('email', f'{username}@sentinel.local')).strip() or f'{username}@sentinel.local'

            if not username or not password:
                return jsonify({'success': False, 'error': 'Username and password are required'}), 400
            if role not in ['admin', 'police', 'user']:
                return jsonify({'success': False, 'error': 'Invalid role'}), 400

            c = conn.cursor()
            exists = c.execute('SELECT id FROM users WHERE LOWER(username)=?', (username,)).fetchone()
            if exists:
                return jsonify({'success': False, 'error': 'Username already exists'}), 409

            c.execute('''
                INSERT INTO users (full_name, email, username, password, role, status)
                VALUES (?, ?, ?, ?, ?, "active")
            ''', (full_name, email, username, password, role))
            conn.commit()
            new_id = c.lastrowid
            return jsonify({
                'success': True,
                'message': f'{role.title()} account created successfully',
                'user': {
                    'id': new_id,
                    'full_name': full_name,
                    'email': email,
                    'username': username,
                    'role': role,
                    'status': 'active'
                }
            }), 201

        c = conn.cursor()
        c.execute('''SELECT id, full_name, username,
            email, role, status, created_at, last_login
            FROM users ORDER BY created_at DESC''')
        users = [dict(row) for row in c.fetchall()]
        return jsonify(users)
    finally:
        conn.close()


@app.route('/api/users/<int:user_id>', methods=['DELETE'])
def delete_user_api(user_id):
    requester_role = get_session_role()
    if requester_role != 'admin':
        return jsonify({'success': False, 'error': 'Admin access required'}), 403

    conn = get_db()
    try:
        c = conn.cursor()
        result = c.execute('DELETE FROM users WHERE id=?', (user_id,))
        conn.commit()
        if result.rowcount == 0:
            return jsonify({'success': False, 'error': 'User not found'}), 404
        return jsonify({'success': True})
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


def sync_user_session():
    username = session.get('user_username') or session.get('username')
    role = str(session.get('user_role') or session.get('role') or '').strip().upper()

    if username and role in ['USER', 'POLICE']:
        session['is_user_logged_in'] = True
        session['user_username'] = username
        session['user_role'] = role
        return role

    return ''


def build_police_dashboard_data():
    alerts = fetch_incident_feed('police', alerts_only=True, limit=50)
    events = fetch_incident_feed('police', alerts_only=False, limit=50)
    critical_alerts = sum(1 for item in alerts if float(item.get('confidence', 0)) >= 90)
    return len(alerts), critical_alerts, alerts, events


def build_admin_dashboard_data():
    alerts = fetch_incident_feed('admin', alerts_only=True, limit=50)
    events = fetch_incident_feed('admin', alerts_only=False, limit=50)
    critical_alerts = sum(1 for item in alerts if float(item.get('confidence', 0)) >= 90)
    return len(alerts), critical_alerts, alerts, events


def police_access_guard():
    role = sync_user_session()
    if not session.get('is_user_logged_in'):
        return redirect(url_for('index', tab='login'))
    if role != 'POLICE':
        return redirect(url_for('user_dashboard'))
    return None


def build_police_history_rows(report_only=False):
    incidents = fetch_incident_feed('police', alerts_only=False, limit=500)
    if report_only:
        for item in incidents:
            if not item.get('report_filename'):
                try:
                    report_filename, _ = generate_incident_report(item['id'])
                    item['report_filename'] = report_filename
                except Exception:
                    continue
        return [item for item in incidents if item.get('report_filename')]
    return incidents


@app.route('/api/history', methods=['GET'])
def api_history():
    try:
        role = get_session_role()
        user_id = get_session_user_id()
        items = fetch_incident_feed(role, user_id=user_id, alerts_only=False, limit=500)
        return jsonify(items)
    except Exception as e:
        print(f"History API error: {e}")
        return jsonify([])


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

    start_camera = request.args.get('start') == '1'
    total_alerts, critical_alerts, _, _ = build_police_dashboard_data()
    runtime_error = get_detection_runtime_error() if start_camera else None
    webcam_error = None if (not start_camera or runtime_error) else get_webcam_access_error()
    return render_template(
        'police/police-livecam.html',
        username=session.get('user_username', 'police'),
        role=session.get('user_role', 'POLICE'),
        total_alerts=total_alerts,
        critical_alerts=critical_alerts,
        start_camera=start_camera,
        detection_error='Live detection is currently unavailable.' if (runtime_error or webcam_error) else None,
        detection_details=runtime_error or webcam_error,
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
    user_id = session.get('user_id')
    if not user_id and username != 'guest':
        try:
            _c = get_db()
            _u = _c.execute(
                'SELECT id FROM users'
                ' WHERE LOWER(username)=?',
                (username.lower(),)
            ).fetchone()
            if _u:
                user_id = _u[0]
                session['user_id'] = user_id
            _c.close()
        except Exception:
            pass
    return Response(generate(username, role, user_id=user_id), mimetype='multipart/x-mixed-replace; boundary=frame')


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
            start_camera=False,
            detection_error='Live detection is currently unavailable.',
            detection_details='No webcam session data available.',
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
        start_camera=False,
        detection_error=None,
        detection_details=None,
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
    current_role = sync_user_session()
    if not session.get('is_user_logged_in'):
        return redirect(url_for('index', tab='login'))
    if current_role == 'POLICE':
        return redirect(url_for('police_dash'))
    if current_role and current_role != 'USER':
        return redirect(url_for('index', tab='login'))

    username = session.get('user_username', 'user')
    conn = get_db()
    history_rows = conn.execute(
        '''
        SELECT id, source_type, source_filename, detected, detection_count, detection_summary, created_at
        FROM DetectionHistory
        WHERE username = ?
        ORDER BY id DESC
        ''',
        (username,)
    ).fetchall()
    conn.close()

    total_scans = len(history_rows)
    total_alerts = sum(1 for row in history_rows if bool(row['detected']))
    image_scans = sum(1 for row in history_rows if (row['source_type'] or '').upper() == 'IMAGE')
    video_scans = sum(1 for row in history_rows if (row['source_type'] or '').upper() == 'VIDEO')
    live_scans = sum(1 for row in history_rows if (row['source_type'] or '').upper() == 'WEBCAM')

    events = []
    alerts = []
    for row in history_rows[:12]:
        try:
            parsed_summary = json.loads(row['detection_summary']) if row['detection_summary'] else []
        except json.JSONDecodeError:
            parsed_summary = []

        if parsed_summary:
            top_item = parsed_summary[0]
            weapon_label = top_item.get('class_name', 'Weapon')
            confidence_pct = top_item.get('max_confidence', top_item.get('confidence', 0))
        else:
            weapon_label = 'No Weapon'
            confidence_pct = 0

        dashboard_item = {
            'id': row['id'],
            'weapon_label': weapon_label,
            'source': row['source_type'] or 'UNKNOWN',
            'timestamp': row['created_at'],
            'kind': row['source_filename'] or '-',
            'confidence_pct': confidence_pct,
            'detected': bool(row['detected']),
            'detection_count': int(row['detection_count'] or 0)
        }
        events.append(dashboard_item)
        if dashboard_item['detected']:
            alerts.append(dashboard_item)

    return render_template(
        'user/dash.html',
        username=username,
        role=current_role or 'USER',
        active_page='dashboard',
        total_scans=total_scans,
        total_alerts=total_alerts,
        image_scans=image_scans,
        video_scans=video_scans,
        live_scans=live_scans,
        events=events[:6],
        alerts=alerts[:6]
    )


@app.route('/user/image')
def user_image():
    if not sync_user_session():
        return redirect(url_for('index', tab='login'))
    return render_template(
        'user/image.html',
        username=session.get('user_username', 'user'),
        role=session.get('user_role', 'USER'),
        active_page='image'
    )


@app.route('/user/video')
def user_video():
    if not sync_user_session():
        return redirect(url_for('index', tab='login'))
    return render_template(
        'user/video.html',
        username=session.get('user_username', 'user'),
        role=session.get('user_role', 'USER'),
        active_page='video'
    )


@app.route('/user/live')
def user_live():
    if not sync_user_session():
        return redirect(url_for('index', tab='login'))
    return render_template(
        'user/live.html',
        username=session.get('user_username', 'user'),
        role=session.get('user_role', 'USER'),
        active_page='live'
    )


@app.route('/user/alerts')
def user_alerts():
    if not sync_user_session():
        return redirect(url_for('index', tab='login'))
    return render_template(
        'user/chart.html',
        username=session.get('user_username', 'user'),
        role=session.get('user_role', 'USER'),
        active_page='chart'
    )


@app.route('/user/history')
def user_history():
    if not sync_user_session():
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
    total_alerts, critical_alerts, alerts, events = build_admin_dashboard_data()

    return render_template(
        'admin/admin-dash.html',
        admin_username=session.get('admin_username', 'admin'),
        pending_users=pending_users,
        total_alerts=total_alerts,
        critical_alerts=critical_alerts,
        alerts=alerts,
        events=events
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
    runtime_error = get_detection_runtime_error()
    return render_template(
        "image.html",
        detection_error='Image detection is currently unavailable.' if runtime_error else None,
        detection_details=runtime_error
    )


@app.route('/predict', methods=['POST'])
def predict():
    temp_path = None
    try:
        detection_model = get_detection_model()
        if 'file' not in request.files:
            return detection_error_response('No image file was uploaded.', status_code=400)

        file = request.files['file']
        print(file)

        if file.filename == '':
            return detection_error_response('Please choose an image file before running detection.', status_code=400)

        if file.filename.endswith('.mp4'):
            return detection_error_response('Image detection only accepts JPG, JPEG, or PNG files.', status_code=400)

        if not (file and allowed_file(file.filename)):
            return detection_error_response('Unsupported file type. Please upload a JPG, JPEG, or PNG image.', status_code=400)

        filename = secure_filename(file.filename)
        temp_path = os.path.join('/tmp', filename) if os.name != 'nt' else os.path.join(os.environ.get('TEMP', 'temp'), filename)
        os.makedirs(os.path.dirname(temp_path) if os.path.dirname(temp_path) else '.', exist_ok=True)
        file.save(temp_path)

        print(f"[DEBUG] Saved temp file to: {temp_path}")

        results = detection_model(
            temp_path,
            conf=0.10,
            iou=0.45,
            verbose=False
        )
        print(f"[DEBUG] Number of boxes: {len(results[0].boxes) if results[0].boxes else 0}")

        result = results[0]
        detections = extract_detection_details(result)
        print(f"[DEBUG] Detections found: {detections}")

        res_img = Image.fromarray(result.plot())
        image_byte_stream = io.BytesIO()
        res_img.save(image_byte_stream, format='PNG')
        image_byte_stream.seek(0)
        image_base64 = base64.b64encode(image_byte_stream.read()).decode('utf-8')

        username = session.get('user_username', 'guest')
        role = session.get('user_role', 'UNKNOWN')
        if not session.get('user_id') and username != 'guest':
            try:
                _c = get_db()
                _u = _c.execute(
                    'SELECT id FROM users'
                    ' WHERE LOWER(username)=?',
                    (username.lower(),)
                ).fetchone()
                if _u:
                    session['user_id'] = _u[0]
                _c.close()
            except Exception:
                pass
        report_time = datetime.datetime.now()
        report_filename, report_path = create_pdf_report('IMAGE', username, role, filename, detections, report_time)
        history_id = save_detection_history(username, role, 'IMAGE', filename, detections, report_filename, report_path, report_time)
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

        if wants_json_response():
            return jsonify({
                'success': True,
                'detections': detections,
                'detection_count': len(detections),
                'status': 'DETECTED' if detections else 'NO WEAPON DETECTED',
                'annotated_image': image_base64,
                'image_url': image_base64,
                'report_details': report_details
            })

        return render_template('image.html', detection_results=image_base64, report_details=report_details)
    except Exception as exc:
        print(f"[ERROR] Image detection failed: {exc}")
        details = str(exc)
        if 'torch_python.dll' in details or 'ML runtime could not be imported' in details:
            details = (
                f"{details} "
                "The selected Python environment cannot load PyTorch. "
                "Restart the app with a working virtual environment or reinstall the backend dependencies."
            )
        return detection_error_response('Image detection is currently unavailable.', details=details)
    finally:
        if temp_path and os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except OSError:
                pass
@app.route("/video")
def video():
    runtime_error = get_detection_runtime_error()
    return render_template(
        'video.html',
        detection_error='Video detection is currently unavailable.' if runtime_error else None,
        detection_details=runtime_error
    )


@app.route('/processed_video')
def processed_video():
    output_path = os.path.join(os.path.dirname(__file__), 'output.mp4')
    if not os.path.exists(output_path):
        return ('Processed video not found.', 404)
    return send_file(output_path, mimetype='video/mp4', conditional=False)


@app.route('/processed_video/<job_id>')
def processed_video_job(job_id):
    with VIDEO_JOB_LOCK:
        job = VIDEO_JOBS.get(job_id)
    if not job or not os.path.exists(job.get('output_path', '')):
        return ('Processed video not found.', 404)
    return send_file(job['output_path'], mimetype='video/mp4', conditional=False)


def generate_processed_video_preview():
    output_path = os.path.join(os.path.dirname(__file__), 'output.mp4')
    if not os.path.exists(output_path):
        return

    cap = cv2.VideoCapture(output_path)
    try:
        if not cap.isOpened():
            return

        while True:
            success, frame = cap.read()
            if not success:
                break

            encoded, jpeg = cv2.imencode('.jpg', frame)
            if not encoded:
                continue

            yield (
                b'--frame\r\n'
                b'Content-Type: image/jpeg\r\n\r\n' + jpeg.tobytes() + b'\r\n\r\n'
            )
            time.sleep(0.04)
    finally:
        cap.release()


@app.route('/processed_video_preview')
def processed_video_preview():
    output_path = os.path.join(os.path.dirname(__file__), 'output.mp4')
    if not os.path.exists(output_path):
        return ('Processed video preview not found.', 404)
    return Response(
        generate_processed_video_preview(),
        mimetype='multipart/x-mixed-replace; boundary=frame'
    )


def generate_video_job_stream(job_id):
    last_frame = None
    while True:
        with VIDEO_JOB_LOCK:
            job = VIDEO_JOBS.get(job_id)
            if not job:
                break
            frame_bytes = job.get('latest_frame')
            status = job.get('status')

        if frame_bytes and frame_bytes != last_frame:
            last_frame = frame_bytes
            yield (
                b'--frame\r\n'
                b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n\r\n'
            )

        if status in {'completed', 'failed'}:
            break
        time.sleep(0.08)


@app.route('/video_job_stream/<job_id>')
def video_job_stream(job_id):
    with VIDEO_JOB_LOCK:
        job = VIDEO_JOBS.get(job_id)
    if not job:
        return ('Video job not found.', 404)
    return Response(
        generate_video_job_stream(job_id),
        mimetype='multipart/x-mixed-replace; boundary=frame'
    )


@app.route('/video_job_status/<job_id>')
def video_job_status(job_id):
    with VIDEO_JOB_LOCK:
        job = VIDEO_JOBS.get(job_id)
    if not job:
        return jsonify({'success': False, 'error': 'Video job not found.'}), 404

    payload = {
        'success': True,
        'job_id': job_id,
        'status': job.get('status'),
        'progress': job.get('progress', 0),
        'frames_processed': job.get('frames_processed', 0),
        'frames_with_detections': job.get('frames_with_detections', 0),
        'error': job.get('error')
    }
    if job.get('report_details'):
        payload['report_details'] = job['report_details']
    return jsonify(payload)

    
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
    if request.method != "POST":
        runtime_error = get_detection_runtime_error()
        return render_template(
            'video.html',
            detection_error='Video detection is currently unavailable.' if runtime_error else None,
            detection_details=runtime_error
        )

    filepath = None
    output_path = os.path.join(os.path.dirname(__file__), 'output.mp4')
    try:
        detection_model = get_detection_model()

        if 'file' not in request.files:
            return render_detection_template(
                'video.html',
                status_code=400,
                detection_error='No video file was uploaded.',
                detection_details='Please choose an MP4 file before running detection.'
            )

        f = request.files['file']
        if not f.filename:
            return render_detection_template(
                'video.html',
                status_code=400,
                detection_error='No video file was uploaded.',
                detection_details='Please choose an MP4 file before running detection.'
            )

        filename = secure_filename(f.filename)
        file_extension = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
        if file_extension != 'mp4':
            return render_detection_template(
                'video.html',
                status_code=400,
                detection_error='Unsupported video type.',
                detection_details='Video detection only accepts MP4 files.'
            )

        uploads_dir = os.path.join(os.path.dirname(__file__), 'uploads')
        os.makedirs(uploads_dir, exist_ok=True)
        filepath = os.path.join(uploads_dir, filename)
        print("upload folder is ", filepath)
        f.save(filepath)

        username = session.get('user_username', 'guest')
        role = session.get('user_role', 'UNKNOWN')
        user_id = session.get('user_id')
        if not user_id and username != 'guest':
            try:
                _c = get_db()
                _u = _c.execute(
                    'SELECT id FROM users'
                    ' WHERE LOWER(username)=?',
                    (username.lower(),)
                ).fetchone()
                if _u:
                    user_id = _u[0]
                    session['user_id'] = user_id
                _c.close()
            except Exception:
                pass
        user_id = int(user_id or 0)

        if wants_json_response():
            job_id = uuid.uuid4().hex
            output_path = os.path.join(uploads_dir, f'processed_{job_id}.mp4')
            with VIDEO_JOB_LOCK:
                VIDEO_JOBS[job_id] = {
                    'status': 'queued',
                    'filename': filename,
                    'filepath': filepath,
                    'output_path': output_path,
                    'latest_frame': None,
                    'frames_processed': 0,
                    'frames_with_detections': 0,
                    'progress': 0,
                    'error': None,
                    'report_details': None,
                    'created_at': time.time(),
                    'updated_at': time.time()
                }

            worker = threading.Thread(
                target=process_video_detection_file,
                args=(job_id, filepath, output_path, filename, username, role, user_id),
                daemon=True
            )
            worker.start()
            update_video_job(job_id, status='processing')

            return jsonify({
                'success': True,
                'job_id': job_id,
                'status': 'processing',
                'stream_url': f'/video_job_stream/{job_id}',
                'status_url': f'/video_job_status/{job_id}',
                'video_url': f'/processed_video/{job_id}'
            })

        cap = cv2.VideoCapture(filepath)
        if not cap.isOpened():
            raise RuntimeError(
                "The uploaded video could not be opened. "
                "Please try another MP4 file."
            )

        frame_count = 0
        frames_with_detections = 0
        class_counts = {}
        class_max_conf = {}
        chunk_summaries = []
        current_chunk_index = 0
        chunk_started_at_seconds = 0.0
        chunk_class_counts = {}
        chunk_class_max_conf = {}
        recent_video_detection_frames = []

        frame_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)) or 640
        frame_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)) or 480
        fps = cap.get(cv2.CAP_PROP_FPS)
        fps = fps if fps and fps > 0 else 25.0

        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out = cv2.VideoWriter(output_path, fourcc, fps, (frame_width, frame_height))
        if not out.isOpened():
            raise RuntimeError("The processed video output file could not be created.")

        try:
            while cap.isOpened():
                ret, frame = cap.read()
                if not ret:
                    break

                frame_count += 1
                results = detection_model(frame, conf=0.55, iou=0.5, verbose=False)
                frame_detections = extract_detection_details(results[0])
                stable_frame_detections = filter_video_detections(
                    frame_detections,
                    recent_video_detection_frames
                )
                current_seconds = frame_count / fps
                next_chunk_index = int(current_seconds // VIDEO_CHUNK_SECONDS)
                if next_chunk_index != current_chunk_index:
                    chunk_summaries.append({
                        'chunk_index': current_chunk_index + 1,
                        'started_second': round(chunk_started_at_seconds, 2),
                        'ended_second': round(current_seconds, 2),
                        'detections': [
                            {
                                'class_name': class_name,
                                'count': count,
                                'max_confidence': round(chunk_class_max_conf.get(class_name, 0), 2)
                            }
                            for class_name, count in chunk_class_counts.items()
                        ]
                    })
                    current_chunk_index = next_chunk_index
                    chunk_started_at_seconds = current_seconds
                    chunk_class_counts = {}
                    chunk_class_max_conf = {}
                if stable_frame_detections:
                    frames_with_detections += 1
                for detection in stable_frame_detections:
                    class_name = detection['class_name']
                    confidence = detection['confidence']
                    class_counts[class_name] = class_counts.get(class_name, 0) + 1
                    current_max = class_max_conf.get(class_name, 0)
                    if confidence > current_max:
                        class_max_conf[class_name] = confidence
                    chunk_class_counts[class_name] = chunk_class_counts.get(class_name, 0) + 1
                    if confidence > chunk_class_max_conf.get(class_name, 0):
                        chunk_class_max_conf[class_name] = confidence
                    save_detection(
                        weapon_type=class_name,
                        confidence=confidence,
                        image_path=filename,
                        output_path=output_path,
                        source="video",
                        location="Video Upload",
                        frame=frame,
                        camera_id=filename,
                        detected_at=iso_now(),
                        chunk_started_at=f"{int(chunk_started_at_seconds)}s",
                        chunk_ended_at=f"{int(current_seconds)}s"
                    )

                out.write(annotate_frame_with_detections(frame, stable_frame_detections))
        finally:
            cap.release()
            out.release()
            cv2.destroyAllWindows()

        chunk_summaries.append({
            'chunk_index': current_chunk_index + 1,
            'started_second': round(chunk_started_at_seconds, 2),
            'ended_second': round(frame_count / fps if fps else 0, 2),
            'detections': [
                {
                    'class_name': class_name,
                    'count': count,
                    'max_confidence': round(chunk_class_max_conf.get(class_name, 0), 2)
                }
                for class_name, count in chunk_class_counts.items()
            ]
        })

        detections_summary = []
        total_detections = 0
        for class_name, count in class_counts.items():
            total_detections += count
            detections_summary.append({
                'class_name': class_name,
                'count': count,
                'max_confidence': round(class_max_conf.get(class_name, 0), 2)
            })

        report_time = datetime.datetime.now()
        report_filename, report_path = create_pdf_report(
            'VIDEO',
            username,
            role,
            filename,
            detections_summary,
            report_time,
            extra_lines=[
                f'Frames Processed: {frame_count}',
                f'Frames With Detections: {frames_with_detections}',
                f'Chunk Size: {VIDEO_CHUNK_SECONDS} seconds',
                f'Chunks Processed: {len(chunk_summaries)}'
            ]
        )
        history_id = save_detection_history(
            username,
            role,
            'VIDEO',
            filename,
            detections_summary,
            report_filename,
            report_path,
            report_time
        )

        report_details = {
            'username': username,
            'role': role,
            'source_filename': filename,
            'status': 'DETECTED' if total_detections > 0 else 'NO WEAPON DETECTED',
            'detection_count': total_detections,
            'detections': detections_summary,
            'frames_processed': frame_count,
            'frames_with_detections': frames_with_detections,
            'chunk_size_seconds': VIDEO_CHUNK_SECONDS,
            'chunk_summaries': chunk_summaries,
            'report_filename': report_filename,
            'created_at': report_time.strftime('%Y-%m-%d %H:%M:%S'),
            'history_id': history_id,
            'preview_video_url': url_for('processed_video', t=int(time.time())),
            'preview_stream_url': url_for('processed_video_preview', t=int(time.time()))
        }

        return render_template('video.html', report_details=report_details)
    except Exception as exc:
        print(f"[ERROR] Video detection failed: {exc}")
        return render_detection_template(
            'video.html',
            status_code=500,
            detection_error='Video detection is currently unavailable.',
            detection_details=get_detection_runtime_error() or str(exc)
        )
    finally:
        if filepath and os.path.exists(filepath):
            try:
                os.remove(filepath)
            except OSError:
                pass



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
    sync_user_session()
    start_camera = request.args.get('start') == '1'
    return render_template(
        'webcam.html',
        start_camera=start_camera,
        detection_error=None,
        detection_details=None
    )


@app.route('/video_feed')
def video_feed():
    sync_user_session()
    username = session.get('user_username', 'guest')
    role = session.get('user_role', 'UNKNOWN')
    user_id = session.get('user_id')
    # Sync user_id for new-style session
    if not user_id and \
       username != 'guest':
        try:
            _c = get_db()
            _u = _c.execute(
                'SELECT id FROM users'
                ' WHERE LOWER(username)=?',
                (username.lower(),)
            ).fetchone()
            if _u:
                user_id = _u[0]
                session['user_id'] = user_id
            _c.close()
        except Exception:
            pass
    return Response(generate(username, role, user_id=user_id), mimetype='multipart/x-mixed-replace; boundary=frame')

@app.route('/stop', methods=['POST'])
def stop():
    sync_user_session()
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
        return render_template('webcam.html', start_camera=False)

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
        'webcam.html',
        start_camera=False,
        detection_error=None,
        detection_details=None,
        report_details=report_details
    )
    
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


def get_session_role():
    return (
        session.get('role') or
        session.get('user_role') or
        ('admin' if session.get('is_admin_logged_in') else 'user')
    ).lower()


def get_session_user_id():
    return session.get('user_id')


def get_actor_role():
    if session.get('is_admin_logged_in'):
        return 'admin'
    return get_session_role()


def get_actor_name():
    return (
        session.get('admin_username') or
        session.get('username') or
        session.get('user_username') or
        'system'
    )


def get_incident_for_actor(conn, incident_id, actor_role):
    row = conn.execute('SELECT * FROM incidents WHERE id = ?', (incident_id,)).fetchone()
    if row is None:
        return None

    assigned_authority = str(row['assigned_authority'] or '').lower()
    actor_role = (actor_role or 'user').lower()

    if actor_role == 'admin':
        return row if assigned_authority == 'admin' else None
    if actor_role == 'police':
        police_username = (session.get('username') or session.get('user_username') or 'police').lower()
        if assigned_authority in {police_username, 'police', 'police-supervisor'}:
            return row
        return None
    return None


def serialize_incident_row(row, evidence_rows=None):
    evidence_items = []
    if evidence_rows:
        for evidence in evidence_rows:
            evidence_items.append({
                'id': evidence['id'],
                'frame_path': evidence['frame_public_path'],
                'captured_at': evidence['captured_at'],
                'confidence': round(float(evidence['confidence'] or 0), 2),
                'weapon_type': evidence['weapon_type'] or row['weapon_type']
            })

    confidence = round(float(row['max_confidence'] or row['confidence'] or 0), 2)
    escalated = int(row['escalation_level'] or 0) > 0
    status = row['status'] or 'unresolved'
    return {
        'id': row['id'],
        'external_id': row['external_id'],
        'weapon_type': row['weapon_type'],
        'type': row['weapon_type'],
        'confidence': confidence,
        'location': row['camera_location'],
        'camera': row['camera_id'],
        'camera_id': row['camera_id'],
        'camera_location': row['camera_location'],
        'zone_name': row['zone_name'],
        'assigned_authority': row['assigned_authority'],
        'source': row['source'],
        'source_filename': row['source_filename'] or '',
        'username': row['username'] or '',
        'status': status,
        'response_status': row['response_status'] or status,
        'timestamp': row['first_detected_at'],
        'created_at': row['created_at'],
        'last_detected_at': row['last_detected_at'],
        'detected': True,
        'detection_count': int(row['detection_count'] or 0),
        'threat': compute_threat_level(row['weapon_type'], confidence),
        'evidence_count': int(row['evidence_count'] or 0),
        'evidence_frames': evidence_items,
        'timeline': parse_json_list(row['timeline_json']),
        'escalated': escalated,
        'escalation_level': int(row['escalation_level'] or 0),
        'escalated_at': row['escalated_at'],
        'report_filename': row['report_filename'],
        'report_download_url': f"/api/incidents/{row['id']}/report?download=1",
        'report_view_url': f"/api/incidents/{row['id']}/report",
        'alert_report_view_url': f"/api/incidents/{row['id']}/report",
        'alert_report_download_url': f"/api/incidents/{row['id']}/report?download=1",
        'chunk_started_at': row['chunk_started_at'],
        'chunk_ended_at': row['chunk_ended_at']
    }


def fetch_incident_feed(role, user_id=None, alerts_only=False, limit=100):
    conn = get_db()
    params = []
    conditions = ["1=1"]

    role = (role or 'user').lower()

    if role == 'user':
        if not user_id:
            conn.close()
            return []
        conditions.append('user_id = ?')
        params.append(user_id)
    elif role == 'admin':
        conditions.append("LOWER(COALESCE(assigned_authority, 'admin')) = 'admin'")
    elif role == 'police':
        police_username = (session.get('username') or session.get('user_username') or 'police').lower()
        police_zone = (
            session.get('department') or
            conn.execute('SELECT department FROM users WHERE LOWER(username)=LOWER(?)', (police_username,)).fetchone()
        )
        if isinstance(police_zone, sqlite3.Row):
            police_zone = police_zone['department']
        police_zone = str(police_zone or 'Central Zone')
        conditions.append("LOWER(COALESCE(assigned_authority, '')) IN (?, 'police', 'police-supervisor')")
        params.append(police_username)

    if alerts_only:
        conditions.append("LOWER(COALESCE(status, 'unresolved')) NOT IN ('resolved', 'closed')")

    rows = conn.execute(
        f'''
        SELECT *
        FROM incidents
        WHERE {' AND '.join(conditions)}
        ORDER BY id DESC
        LIMIT ?
        ''',
        [*params, limit]
    ).fetchall()

    incident_ids = [row['id'] for row in rows]
    evidence_by_incident = {}
    if incident_ids:
        placeholders = ','.join(['?'] * len(incident_ids))
        evidence_rows = conn.execute(
            f'''
            SELECT id, incident_id, frame_public_path, captured_at, confidence, weapon_type
            FROM incident_evidence
            WHERE incident_id IN ({placeholders})
            ORDER BY id ASC
            ''',
            incident_ids
        ).fetchall()
        for evidence in evidence_rows:
            evidence_by_incident.setdefault(evidence['incident_id'], []).append(evidence)

    conn.close()
    return [serialize_incident_row(row, evidence_by_incident.get(row['id'], [])) for row in rows]


def compute_threat_level(weapon_type, confidence):
    weapon = (weapon_type or '').lower()
    score = float(confidence or 0)
    if any(keyword in weapon for keyword in ['gun', 'handgun', 'pistol', 'rifle']):
        return 'High'
    if score >= 90:
        return 'High'
    if 'knife' in weapon or score >= 70:
        return 'Medium'
    return 'Low'


def serialize_detection_row(row):
    weapon_type = row['weapon_type'] or 'Unknown'
    confidence = float(row['confidence'] or 0)
    status = row['status'] or 'unresolved'
    timestamp = row['timestamp'] or ''
    return {
        'id': row['id'],
        'weapon_type': weapon_type,
        'type': weapon_type,
        'confidence': round(confidence, 2),
        'location': row['location'] or row['image_path'] or 'Unknown location',
        'image_path': row['image_path'] or '',
        'output_path': row['output_path'] or '',
        'user_id': row['user_id'],
        'username': row['username'] or '',
        'user_role': row['user_role'] or '',
        'status': status,
        'source': row['source'] or 'image',
        'timestamp': timestamp,
        'created_at': timestamp,
        'forwarded_to': row['forwarded_to'],
        'camera': row['location'] or row['image_path'] or 'Unknown camera',
        'threat': compute_threat_level(weapon_type, confidence),
        'detected': (weapon_type or '').lower() != 'no weapon',
        'detection_count': 0 if (weapon_type or '').lower() == 'no weapon' else 1,
        'history_id': row['history_id'],
        'report_filename': row['report_filename'],
        'report_download_url': f"/api/user/report/{row['history_id']}/download" if row['history_id'] else None,
        'report_view_url': f"/api/history/{row['history_id']}/report" if row['history_id'] else None,
        'alert_report_view_url': f"/api/alerts/{row['id']}/report",
        'alert_report_download_url': f"/api/alerts/{row['id']}/report?download=1"
    }


def fetch_detection_feed(role, user_id=None, alerts_only=False, limit=1000):
    conn = get_db()
    c = conn.cursor()

    conditions = ["LOWER(COALESCE(d.weapon_type, '')) != 'no weapon'"]
    params = []

    if role == 'user':
        if not user_id:
            conn.close()
            return []
        conditions.append('d.user_id = ?')
        params.append(user_id)
    elif role == 'police':
        conditions.append("COALESCE(d.forwarded_to, '') = 'police'")

    if alerts_only:
        conditions.append(
            "LOWER(COALESCE(d.status, 'unresolved')) IN ('unresolved', 'pending', 'forwarded', 'acknowledged', 'action_taken', 'resolved')"
        )

    query = f'''
        SELECT d.id, d.weapon_type, d.confidence, d.location,
               d.image_path, d.output_path, d.user_id, d.status,
               d.source, d.timestamp, d.forwarded_to,
               u.username, u.role AS user_role,
               (
                   SELECT h.id
                   FROM DetectionHistory h
                   WHERE LOWER(COALESCE(h.username, '')) = LOWER(COALESCE(u.username, ''))
                     AND UPPER(COALESCE(h.source_type, '')) = (
                         CASE LOWER(COALESCE(d.source, ''))
                             WHEN 'image' THEN 'IMAGE'
                             WHEN 'video' THEN 'VIDEO'
                             WHEN 'webcam' THEN 'WEBCAM'
                             ELSE UPPER(COALESCE(d.source, ''))
                         END
                     )
                     AND (
                         COALESCE(h.source_filename, '') = COALESCE(d.image_path, '')
                         OR COALESCE(d.image_path, '') = ''
                     )
                   ORDER BY h.id DESC
                   LIMIT 1
               ) AS history_id,
               (
                   SELECT h.report_filename
                   FROM DetectionHistory h
                   WHERE LOWER(COALESCE(h.username, '')) = LOWER(COALESCE(u.username, ''))
                     AND UPPER(COALESCE(h.source_type, '')) = (
                         CASE LOWER(COALESCE(d.source, ''))
                             WHEN 'image' THEN 'IMAGE'
                             WHEN 'video' THEN 'VIDEO'
                             WHEN 'webcam' THEN 'WEBCAM'
                             ELSE UPPER(COALESCE(d.source, ''))
                         END
                     )
                     AND (
                         COALESCE(h.source_filename, '') = COALESCE(d.image_path, '')
                         OR COALESCE(d.image_path, '') = ''
                     )
                   ORDER BY h.id DESC
                   LIMIT 1
               ) AS report_filename
        FROM detections d
        LEFT JOIN users u ON u.id = d.user_id
        WHERE {' AND '.join(conditions)}
        ORDER BY d.id DESC
        LIMIT ?
    '''
    params.append(limit)
    rows = c.execute(query, params).fetchall()
    conn.close()
    return [serialize_detection_row(row) for row in rows]

@app.route('/api/detections', methods=['GET'])
def api_detections():
    try:
        role = get_session_role()
        user_id = get_session_user_id()
        result = fetch_detection_feed(role, user_id=user_id, alerts_only=False, limit=1000)
        if result:
            return jsonify(result)

        conn = get_db()
        c = conn.cursor()
        # Fallback: read from DetectionHistory and reshape to match expected fields
        try:
            c.execute('''SELECT id, source_type, source_filename, detected,
                detection_count, detection_summary, created_at
                FROM DetectionHistory ORDER BY id DESC LIMIT 1000''')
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
                    'type': top.get('class_name', row[1] or 'Unknown'),
                    'confidence': top.get('max_confidence', top.get('confidence', 0)),
                    'location': row[2] or 'Unknown',
                    'image_path': row[2] or '',
                    'output_path': '',
                    'status': 'unresolved',
                    'source': (row[1] or 'image').lower(),
                    'timestamp': row[6] or '',
                    'created_at': row[6] or '',
                    'detected': bool(row[3]),
                    'detection_count': row[4] or 0,
                    'threat': compute_threat_level(top.get('class_name', row[1] or 'Unknown'), top.get('max_confidence', top.get('confidence', 0))),
                    'forwarded_to': None,
                    'username': '',
                    'user_role': '',
                    'camera': row[2] or 'Unknown'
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
        role = get_session_role()
        user_id = get_session_user_id()
        return jsonify(fetch_incident_feed(role, user_id=user_id, alerts_only=True, limit=100))
    except Exception:
        return jsonify([])


@app.route('/api/alerts/stream', methods=['GET'])
def api_alerts_stream():
    role = get_session_role()
    user_id = get_session_user_id()

    def event_stream():
        last_payload = None
        while True:
            try:
                payload = json.dumps({
                    'generated_at': iso_now(),
                    'alerts': fetch_incident_feed(role, user_id=user_id, alerts_only=True, limit=100)
                })
                if payload != last_payload:
                    yield f"event: alerts\ndata: {payload}\n\n"
                    last_payload = payload
            except GeneratorExit:
                break
            except Exception as exc:
                yield f"event: error\ndata: {json.dumps({'error': str(exc), 'generated_at': iso_now()})}\n\n"
            time.sleep(1)

    return Response(event_stream(), mimetype='text/event-stream')


def update_incident_status(aid, status, response_status=None):
    conn = get_db()
    try:
        actor_role = get_actor_role()
        incident = get_incident_for_actor(conn, aid, actor_role)
        if incident is None:
            return False
        timeline = append_timeline_event(
            incident['timeline_json'],
            status,
            f"Incident status updated to {status}",
            actor=get_actor_name()
        )
        conn.execute(
            '''
            UPDATE incidents
            SET status = ?, response_status = ?, timeline_json = ?, updated_at = ?
            WHERE id = ?
            ''',
            (status, response_status or status, timeline, iso_now(), aid)
        )
        conn.commit()
        return True
    finally:
        conn.close()

@app.route('/api/alerts/<int:aid>/acknowledge', methods=['POST','OPTIONS'])
def ack_alert(aid):
    if request.method == 'OPTIONS':
        return '', 200
    try:
        actor_role = get_actor_role()
        if actor_role not in {'admin', 'police'}:
            return jsonify({'success': False, 'error': 'Unauthorized'}), 403
        updated = update_incident_status(aid, 'acknowledged', response_status='acknowledged')
        if not updated:
            return jsonify({'success': False, 'error': 'Incident not available for this role.'}), 404
        return jsonify({'success': updated, 'id': aid, 'status': 'acknowledged'})
    except Exception as e:
        print(f"Ack error: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/alerts/<int:aid>/resolve', methods=['POST','OPTIONS'])
def resolve_alert_route(aid):
    if request.method == 'OPTIONS':
        return '', 200
    try:
        actor_role = get_actor_role()
        if actor_role not in {'admin', 'police'}:
            return jsonify({'success': False, 'error': 'Unauthorized'}), 403
        updated = update_incident_status(aid, 'resolved', response_status='resolved')
        if not updated:
            return jsonify({'success': False, 'error': 'Incident not available for this role.'}), 404
        return jsonify({'success': updated, 'id': aid, 'status': 'resolved'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/alerts/<int:aid>/action_taken', methods=['POST','OPTIONS'])
def action_taken_route(aid):
    if request.method == 'OPTIONS':
        return '', 200
    try:
        actor_role = get_actor_role()
        if actor_role != 'police':
            return jsonify({'success': False, 'error': 'Only police can mark action taken.'}), 403
        updated = update_incident_status(aid, 'action_taken', response_status='action_taken')
        if not updated:
            return jsonify({'success': False, 'error': 'Incident not available for this role.'}), 404
        return jsonify({'success': updated, 'id': aid, 'status': 'action_taken'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/alerts/<int:aid>/forward', methods=['POST','OPTIONS'])
def forward_alert_route(aid):
    if request.method == 'OPTIONS':
        return '', 200
    try:
        actor_role = get_actor_role()
        if actor_role != 'admin':
            return jsonify({'success': False, 'error': 'Only admin can forward incidents to police.'}), 403
        conn = get_db()
        incident = get_incident_for_actor(conn, aid, actor_role)
        if incident is None:
            conn.close()
            return jsonify({'success': False, 'error': 'Incident not found in admin queue'}), 404
        timeline = append_timeline_event(
            incident['timeline_json'],
            'forwarded',
            'Admin reviewed the incident and forwarded it to police',
            actor=get_actor_name()
        )
        conn.execute(
            '''
            UPDATE incidents
            SET status = 'forwarded',
                response_status = 'forwarded_to_police',
                assigned_authority = 'police',
                escalated_at = COALESCE(escalated_at, ?),
                timeline_json = ?,
                updated_at = ?
            WHERE id = ?
            ''',
            (iso_now(), timeline, iso_now(), aid)
        )
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'id': aid, 'status': 'forwarded', 'forwarded_to': 'police'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/alerts/<int:aid>/delete', methods=['DELETE','POST','OPTIONS'])
def delete_alert_route(aid):
    if request.method == 'OPTIONS':
        return '', 200
    try:
        conn = get_db()
        conn.execute('DELETE FROM incidents WHERE id = ?', (aid,))
        conn.commit()
        conn.close()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/incidents/<int:incident_id>/report', methods=['GET', 'OPTIONS'])
@app.route('/api/alerts/<int:incident_id>/report', methods=['GET', 'OPTIONS'])
def alert_report_route(incident_id):
    if request.method == 'OPTIONS':
        return '', 200

    if not (session.get('user_id') or session.get('username') or session.get('user_username') or session.get('is_admin_logged_in')):
        return jsonify({'error': 'Unauthorized'}), 401

    try:
        conn = get_db()
        row = conn.execute('SELECT report_path, report_filename FROM incidents WHERE id = ?', (incident_id,)).fetchone()
        conn.close()

        if row is None:
            return jsonify({'error': 'Alert not found'}), 404

        report_path = row['report_path']
        report_filename = row['report_filename']
        if report_path:
            resolved_path = os.path.abspath(report_path)
            if not os.path.exists(resolved_path):
                fallback_path = os.path.join(REPORTS_DIR, report_filename or '')
                resolved_path = fallback_path if os.path.exists(fallback_path) else None
            if resolved_path:
                return send_file(
                    resolved_path,
                    mimetype='application/pdf',
                    as_attachment=bool(request.args.get('download')),
                    download_name=report_filename or os.path.basename(resolved_path)
                )

        generated_name, generated_path = generate_incident_report(incident_id)
        return send_file(
            generated_path,
            mimetype='application/pdf',
            as_attachment=bool(request.args.get('download')),
            download_name=generated_name
        )
    except Exception as e:
        print(f"Alert report error: {e}")
        return jsonify({'error': str(e)}), 500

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


@app.route('/police/reports/export.csv')
def police_reports_export_csv():
    guard = police_access_guard()
    if guard is not None:
        return guard

    incidents = fetch_incident_feed('police', alerts_only=False, limit=1000)
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        'Incident ID', 'Status', 'Response Status', 'Weapon/Object', 'Confidence',
        'Zone', 'Camera ID', 'Location', 'Source', 'Detections', 'Evidence Frames',
        'First Detected', 'Last Detected', 'Assigned Authority', 'Escalated'
    ])
    for item in incidents:
        writer.writerow([
            item.get('external_id'),
            item.get('status'),
            item.get('response_status'),
            item.get('weapon_type'),
            item.get('confidence'),
            item.get('zone_name'),
            item.get('camera_id'),
            item.get('camera_location'),
            item.get('source'),
            item.get('detection_count'),
            item.get('evidence_count'),
            item.get('timestamp'),
            item.get('last_detected_at'),
            item.get('assigned_authority'),
            'Yes' if item.get('escalated') else 'No'
        ])
    output.seek(0)
    return Response(
        output.getvalue(),
        mimetype='text/csv',
        headers={'Content-Disposition': 'attachment; filename=sentinel_incidents.csv'}
    )

@app.route('/api/report/<int:rid>/pdf', methods=['GET'])
def get_report_pdf(rid):
    try:
        # rid is the index + 1 in the sorted list of PDF files
        reports_dir = os.path.join(os.path.dirname(__file__), 'reports')
        if not os.path.exists(reports_dir):
            return jsonify({'error':'No reports found'}), 404
        files = sorted([f for f in os.listdir(reports_dir) if f.lower().endswith('.pdf')])
        if 0 < rid <= len(files):
            filename = files[rid-1]
            # Use send_from_directory for better reliability and security
            return send_from_directory(
                os.path.abspath(reports_dir),
                filename,
                as_attachment=True,
                download_name=filename,
                mimetype='application/pdf'
            )
        return jsonify({'error': 'Report not found'}), 404
    except Exception as e:
        print(f"Error in get_report_pdf: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/generate_report', methods=['POST'])
def generate_report_api():
    try:
        ensure_reportlab()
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
        
    except RuntimeError as e:
        return jsonify({'error': str(e)}), 503
    except Exception as e:
        print(f"Report error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@app.route('/api/user/report/<int:history_id>/download', methods=['GET','OPTIONS'])
def api_download_user_report(history_id):
    if request.method == 'OPTIONS':
        return '', 200
    # Allow download if ANY session exists (admin/police/user)
    if not any(session.get(k) for k in ['user_id', 'username', 'is_user_logged_in']):
        return jsonify({'error': 'Not logged in'}), 401
    try:
        conn = get_db()
        row = conn.execute(
            'SELECT report_path, report_filename FROM DetectionHistory WHERE id = ?',
            (history_id,)
        ).fetchone()
        conn.close()
        if not row:
            print(f"Report ID {history_id} not found in DetectionHistory")
            return jsonify({'error': 'Report record not found'}), 404
        
        # Ensure path is absolute for send_file
        report_path = os.path.abspath(row['report_path'])
        if not os.path.exists(report_path):
            print(f"File missing at path: {report_path}")
            # Try searching in reports directory just in case it moved
            reports_dir = os.path.join(os.path.dirname(__file__), 'reports')
            fallback_path = os.path.join(reports_dir, row['report_filename'])
            if os.path.exists(fallback_path):
                report_path = fallback_path
            else:
                return jsonify({'error': 'PDF file missing on server'}), 404
                
        return send_file(
            report_path,
            mimetype='application/pdf',
            as_attachment=True,
            download_name=row['report_filename']
        )
    except Exception as e:
        print(f"Error in api_download_user_report: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/history/<int:history_id>/report', methods=['GET', 'OPTIONS'])
def api_view_history_report(history_id):
    if request.method == 'OPTIONS':
        return '', 200

    if not (session.get('user_id') or session.get('username') or session.get('user_username') or session.get('is_admin_logged_in')):
        return jsonify({'error': 'Unauthorized'}), 401

    try:
        conn = get_db()
        row = conn.execute(
            'SELECT report_path, report_filename FROM DetectionHistory WHERE id = ?',
            (history_id,)
        ).fetchone()
        conn.close()

        if row is None:
            return jsonify({'error': 'Report not found'}), 404

        report_path = os.path.abspath(row['report_path'])
        if not os.path.exists(report_path):
            fallback_path = os.path.join(REPORTS_DIR, row['report_filename'])
            if os.path.exists(fallback_path):
                report_path = fallback_path
            else:
                return jsonify({'error': 'Report file is missing on disk'}), 404

        return send_file(
            report_path,
            mimetype='application/pdf',
            as_attachment=False,
            download_name=row['report_filename']
        )
    except Exception as e:
        print(f"Error in api_view_history_report: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Flask app exposing yolov8 models")
    parser.add_argument("--port", default=5000, type=int, help="port number")
    args = parser.parse_args()
    init_admin_db()
    init_db()
    app.run(host="0.0.0.0", port=args.port)
