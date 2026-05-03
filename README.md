# SentinelAI - Weapon Detection System

SentinelAI is a comprehensive weapon detection platform powered by an AI object detection model (YOLOv8) with a Python Flask backend, and integrated with three responsive Next.js frontend panels for different user roles (Admin, Police, and User).

## Project Architecture
- **Backend (API & AI Inference)**: Python / Flask (`app.py`), running on `localhost:5000`
- **Admin Dashboard**: Next.js / React (`ui mockup+dummydata/admin`), running on `localhost:3001`
- **Police Dashboard**: Next.js / React (`ui mockup+dummydata/police`), running on `localhost:3002`
- **User Dashboard**: Next.js / React (`ui mockup+dummydata/user`), running on `localhost:3003`

## Prerequisites
Ensure the following are installed on your Windows machine before running the application:
1. **Python 3.8+** (for the Flask backend and AI model).
2. **Node.js (v18+) & npm** (for the Next.js frontend platforms).

## Setup & Installation

### 1. Backend Setup (Flask & YOLO)
First, initialize the Python backend by installing dependencies.

1. Open a terminal in the root project folder (`Weapon Detection`).
2. Create and activate a Python virtual environment:
   ```cmd
   python -m venv .venv
   .venv\Scripts\activate
   ```
3. Install the required Python libraries:
   ```cmd
   pip install -r requirements.txt
   ```
4. If you copied this project from another machine, recreate the virtual environment on your current machine. Existing `venv` folders may still point to an old Python install and can fail with missing-module errors.

### 2. Frontend Setup (Next.js)
The system uses three distinct Next.js dashboards. You must install the Node dependencies for each one.

1. Open a terminal and navigate to each UI folder, then run `npm install`:
   ```cmd
   cd "ui mockup+dummydata/admin"
   npm install

   cd "../../ui mockup+dummydata/police"
   npm install

   cd "../../ui mockup+dummydata/user"
   npm install
   ```

### 3. One-Step Dependency Install
If you want one file that installs everything, use:

```cmd
.\install_dependencies.bat
```

This installs:
- Python packages from [requirements.txt](/d:/Dataset%20Weapon%20Detection/Dataset%20Weapon%20Detection/requirements.txt)
- Admin frontend packages
- Police frontend packages
- User frontend packages

---

## How to Run the Application

### Method 1: The One-Click Startup Script (Recommended)
You can launch the entire system securely using the provided batch script. It starts the backend API and all three frontend servers concurrently.

1. Ensure your Python virtual environment is set up as described above.
   `start.bat` now prefers `.venv\Scripts\python.exe`, then `venv\Scripts\python.exe`, then falls back to system `python`.
2. In the root project folder (`Weapon Detection`), simply double-click **`start.bat`** (or execute it via terminal: `.\start.bat`).
3. The script will automatically:
   - Start the Flask API on `localhost:5000`
   - Start the Admin panel on `localhost:3001`
   - Start the Police panel on `localhost:3002`
   - Start the User panel on `localhost:3003`
   - Open your default browser to the main entry point (`localhost:5000`).

### Method 2: Manual Startup (For Debugging)
If you prefer running the servers in separate terminals for logs and debugging:

**Terminal 1 (Flask Backend):**
```cmd
cd "Weapon Detection"
.venv\Scripts\activate
python app.py --port 5000
```

**Terminal 2 (Admin Panel):**
```cmd
cd "Weapon Detection\ui mockup+dummydata\admin"
npm run dev
```

**Terminal 3 (Police Panel):**
```cmd
cd "Weapon Detection\ui mockup+dummydata\police"
npm run dev
```

**Terminal 4 (User Panel):**
```cmd
cd "Weapon Detection\ui mockup+dummydata\user"
npm run dev
```

The frontend `dev` script uses webpack instead of Turbopack because Turbopack can crash on some Windows setups with `Access is denied. (os error 5)`. If you want to retry Turbopack later, use `npm run dev:turbo` inside a frontend app.

## Usage
Once all servers are running, navigate to any of the modules via your browser:
- **Global Auth & Entry**: `http://localhost:5000`
- **Admin Tools**: `http://localhost:3001`
- **Police Alerts**: `http://localhost:3002`
- **User Scans**: `http://localhost:3003`

All logins are synchronized automatically using the shared internal `admin.sqlite3` database. Detections run off the provided `best.pt` YOLOv8 model file.
