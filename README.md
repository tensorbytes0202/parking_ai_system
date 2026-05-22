# 🌌 AI-Powered Parking Surveillance & Security Dashboard System

An ultra-modern, high-performance security surveillance and live parking lot tracking system. It integrates real-time optical vehicle detection (**YOLOv8**), license plate OCR (**EasyOCR**), HSL color extraction (**OpenCV**), brand classification, automated entry/exit duration logging, charges calculation billing, and an active **Blacklist threat lockdown panel** backed by dynamic **WebSockets** and a gorgeous **glassmorphic React dashboard**.

---

## 🚀 Architectural Tech Stack

- **Computer Vision (AI)**: YOLOv8 (Vehicle & License Plate detection) + EasyOCR (text extraction) + OpenCV (HSV dominant color analyzer).
- **Backend Core**: FastAPI (Python async high-performance server) + WebSockets (instant dashboard telemetry push).
- **Database Engine**: SQLAlchemy with dual compatibility (**SQLite** zero-config default + **PostgreSQL** production-ready switcher).
- **Frontend Dashboard**: React + Vite styled with customized high-end **Vanilla CSS variables**, featuring glassmorphism, responsive grid overlays, live CCTV canvas streams, custom SVG demographics, and Web Audio API synthesized security siren alarms.

---

## 📁 Repository Structure

```
parking-ai-system/
│
├── backend/
│   ├── main.py                 # FastAPI Application bootstrap & WS hub
│   ├── database/
│   │   ├── connection.py       # SQLAlchemy engine & session pool
│   │   └── models.py           # DB Schemas: vehicles, parking_logs, security_flags, parking_slots
│   ├── routes/
│   │   ├── vehicle.py          # Entry/Exit logs, billing calculations & search
│   │   ├── dashboard.py        # Analytics stats aggregation & demographics
│   │   └── camera.py           # Live MJPEG gateway CCTV camera streams
│   ├── ai/
│   │   ├── detector.py         # YOLOv8 + EasyOCR algorithm coordinator
│   │   ├── classifier.py       # Brand and model predictor
│   │   ├── color_detector.py   # HSV-based dominant color calculator
│   │   └── simulator.py        # High-fidelity live CCTV feed & AI overlay simulator
│   └── requirements.txt        # Python backend dependencies
│
└── frontend/
    ├── package.json            # React & styling dependencies
    ├── vite.config.js          # Vite reverse-proxy configuration
    ├── index.html              # HTML shell loading Outfit font
    └── src/
        ├── main.jsx            # React root mount
        ├── index.css           # Premium dark glow design system
        ├── App.jsx             # Main router, sirens, and WebSocket listener
        ├── components/
        │   ├── Sidebar.jsx     # Navigation menu with danger indicator
        │   ├── QuickStats.jsx  # Glowing glass stats cards (total parked, revenue...)
        │   ├── LiveFeed.jsx    # Real-time camera canvas display & live OCR logs
        │   └── SlotsGrid.jsx   # Visual bay capacity status grid (A1-B12)
        └── views/
            ├── DashboardView.jsx # Live camera HUD, lot map, and demographic charts
            ├── HistoryView.jsx   # Tabular history log with query search highlighting
            └── AlertsView.jsx    # Active threats flagged database list
```

---

## ⚡ Setup & Run Instructions

Set up and boot the system locally in minutes:

### 1. Initialize Python Backend
Navigate to the backend directory and install the requirements:
```bash
cd backend
pip install -r requirements.txt
```

Start the FastAPI server:
```bash
uvicorn main.py:app --reload --port 8000
```
- Interactive Swagger documentation will be available at: [http://localhost:8000/docs](http://localhost:8000/docs)
- Live CCTV stream will be accessible at: [http://localhost:8000/api/camera/stream](http://localhost:8000/api/camera/stream)

### 2. Initialize React Frontend
Open a new terminal tab, navigate to the frontend directory, and install npm packages:
```bash
cd frontend
npm install
```

Boot the Vite hot-reloading development server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser to experience the dashboard!

---

## 🎯 Smart Features & Interactions

1. **Dual-Database Switcher**: To run on PostgreSQL instead of SQLite, define the environment variable:
   ```bash
   DATABASE_URL=postgresql://user:password@localhost:5432/parking_db
   ```
2. **True AI vs Simulator Fallback**: By default, the system tries to load local YOLOv8 and EasyOCR models. If they are missing or still downloading, it falls back to a **high-fidelity MJPEG simulator** that renders a realistic gateway CCTV camera feed. It draws scanning lasers, bounding boxes, license plates, and triggers matching DB events exactly as if a real physical camera was active!
3. **Web Audio Alarm Siren**: When a blacklisted vehicle (e.g. `DL3CAY7788`) enters the camera view:
   - The camera locks down and shows warning indicators.
   - The backend records a **HIGH Threat** in the security flags database.
   - The frontend instantly flashes a massive full-screen red warning banner and synthesizes a **repeating police alert siren** using your browser's native Web Audio API (no external file loads required)!
4. **Automated Dynamic Tariff Billing**: When a vehicle exits the parking lot, the duration is calculated. Charges are automatically generated (₹50 per hour, rounded up to the nearest 0.1 hr, min 1 hr) and the associated slot is instantly set back to `EMPTY`.
