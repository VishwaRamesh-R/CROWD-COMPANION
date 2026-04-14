# Deployment Guide — CrowdCompanion

CrowdCompanion is a full-stack AI platform. You have two main options for deployment: **Unified (Recommended)** or **Split**.

---

## Option 1: Unified Deployment (Render / Railway / Heroku)
In this mode, the Node.js backend serves the React frontend assets. This is the easiest way to go live with a single URL.

### 1. Build and Prepare
1.  Open a terminal in the `frontend/` folder and run:
    ```bash
    npm install
    npm run build
    ```
    This creates the `frontend/dist` folder which the backend will serve.

### 2. Configure Environment
Create a `.env` file in the `backend/` folder on your server:
```env
PORT=5000
NODE_ENV=production
# Add Firebase keys if using Firestore
```

### 3. Deploy Backend
Upload the `backend/` and `frontend/dist/` folders to your host (Render, Railway, etc.).
- **Build Command**: `cd backend && npm install`
- **Start Command**: `node backend/server.js`

---

## Option 2: Split Deployment (Firebase + API Host)
Host the Frontend on Firebase Hosting and the Backend on a separate API host.

### 1. Backend Setup
1.  Deploy the `backend/` folder to a service like Render.
2.  Note your backend URL (e.g., `https://crowd-api.onrender.com`).

### 2. Frontend Setup
1.  In `frontend/`, create a `.env` file:
    ```env
    VITE_BACKEND_URL=https://crowd-api.onrender.com
    ```
2.  Build the frontend: `npm run build`.
3.  Deploy to Firebase:
    ```bash
    firebase login
    firebase use --add [YOUR_PROJECT_ID]
    firebase deploy --only hosting
    ```

---

## 3. AI Module Setup (Local/Edge)
The AI module usually runs on a local machine connected to high-speed cameras or CCTV feeds.

1.  Install dependencies: `pip install requests ultralytics opencv-python`
2.  Set the backend URL:
    ```bash
    # Windows
    set BACKEND_URL=https://your-deployed-api.com
    python ai_module/crowd_detector.py --mode yolo --source 0
    ```

---

## Summary of Completed Technical Work
- [x] **Environment Variable Refactoring**: Backend URLs are no longer hardcoded.
- [x] **Production Static Serving**: The Node.js backend can now serve the React frontend automatically in production.
- [x] **TypeScript Compatibility**: Added `vite-env.d.ts` to ensure type-safe environment variable access.
- [x] **Environment Templates**: Created `.env.example` for both frontend and backend.
- [x] **Build Verification**: Verified that the frontend builds correctly for production.
