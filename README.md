# CrowdCompanion

> AI-powered crowd management platform for large-scale sporting venues.

## 🏗️ Project Structure

```
CROWD_COMPANION/
├── frontend/       # React + Vite + TypeScript
├── backend/        # Node.js + Express + Socket.io
└── ai_module/      # Python AI crowd detection
```

## 🚀 Quick Start

The platform includes a root orchestrator. You can start all services (Backend, Frontend, and AI Simulation) with a single command.

### 1. Install Dependencies
```bash
# In the root project folder:
npm install
npm run install-all
```

### 2. Start Development Environment
```bash
# Using NPM:
npm run dev

# OR using Make:
make dev
```
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000
- **AI Module**: Running in simulation mode (WebSocket)

## ✨ Features
- 🗺️ **Live Heatmap** — SVG venue map with real-time density zones
- 🧭 **Smart Navigation** — Dijkstra pathfinding avoids congested areas
- ⏱️ **Queue Prediction** — AI wait-time estimates for all food stalls
- 🔔 **Push Alerts** — Instant congestion notifications via Socket.io
- 📊 **Admin Dashboard** — Charts, zone tables, surge predictions
- 🤖 **YOLOv8 Detection** — Computer vision people counting

## 🛠️ Tech Stack
| Layer     | Technology                         |
|-----------|------------------------------------|
| Frontend  | React 18, Vite, TypeScript, Recharts |
| Backend   | Node.js, Express, Socket.io        |
| Database  | Firebase Firestore (optional)      |
| AI        | Python, YOLOv8, OpenCV             |
| Routing   | Dijkstra algorithm                 |
