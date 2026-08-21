# 🛸 Disaster Response Drone Ground Control & Rescue Intelligence System

> **SIH25047 | Smart India Hackathon 2026**  
> *Core Positioning:* **"From aerial vision to prioritized rescue action."**  
> *Mission Sector:* **Assam Brahmaputra Basin Flood Reconnaissance Sector (Zone 01)**

---

## 📌 Executive Overview

Existing disaster response drones provide rescuers with eyes in the sky. However, raw drone video feeds under high-pressure disaster scenarios (floods, cyclones, landslides) can easily overwhelm rescue coordinators.

This project delivers a **world-class Ground Control Command Center & AI Rescue Intelligence Dashboard** designed specifically for Smart India Hackathon 2026 (SIH25047). The system transforms live aerial reconnaissance data captured by an **ESP32-CAM UAV system** into a **location-aware, prioritized, actionable rescue action list**.

---

## ✨ Key Capabilities & System Features

### 1. 🌓 Dual Theme Command Center Engine
- **Dark Mode (Default):** Deep charcoal/midnight navy surface (`#0B1118`) tailored for low-light emergency command centers and high-contrast visual scanning.
- **Light Mode (Outdoor Tactical Sunlight):** High-contrast daylight theme (`#F1F5F9` background, `#0F172A` text) designed specifically for field coordinators operating under direct sunlight.
- **Instant Switcher:** Accessible via top header with smooth CSS custom properties state transitions.

### 2. 🗂️ De-Cluttered Multi-Page Architecture
To prevent visual clutter during mission-critical operations, the dashboard is organized into **4 specialized operational pages**:
- 🛡️ **Page 1: Tactical Command:** Primary operational dashboard unifying the resizable Satellite GIS Map, Live Video Stream, Priority Rescue Queue, Selected Incident Inspector, and Drone Telemetry.
- 🚁 **Page 2: Fleet Operations Port:** Multi-drone fleet management overview (`DRONE-01`, `DRONE-02`, `DRONE-03`, `DRONE-04`). Features *Deploy Standby Drone*, *Deploy AI Swarm Search*, and individual drone control drawers.
- 🏢 **Page 3: Emergency Departments:** Inter-agency dispatch center tracking real-time status (`ON SCENE`, `EN ROUTE`, `STANDBY`) for NDRF, EMS 108 Ambulance, IAF Air SAR, and Police/Civil Defense. Includes direct emergency dispatch transmission and All-Agency Red Alert broadcasts.
- 📊 **Page 4: Rescue Intelligence:** Comprehensive tabular register of all AI-detected victims & hazards with 6-decimal GPS provenance, confidence scores, assigned agencies, and exportable CSV reports.

### 3. ↔️ Interactive Resizable Section Splitters
- **Left vs Right Column Splitter Bar:** Vertical drag handle bar to rebalance the primary tactical surface vs right detail inspector (`30%` to `80%`).
- **Map vs Footage Splitter Bar:** Horizontal drag handle bar to resize the Tactical GIS Map relative to the Aerial Video Feed (`20%` to `80%`).
- **Right Detail Column Splitter Bar:** Horizontal drag handle bar to adjust vertical proportions between the Priority Alerts Queue and Incident Inspector.
- **Auto-Reflow Engine:** Automatically dispatches resize events on drag so Leaflet map tiles and camera viewport canvas resize smoothly without distortion.

### 4. 📹 Real Drone Video Stream & Sequence Loop Player
- **Real Video Footage Integration:** Linked real MP4 drone survey clips stored in `video_footage/`.
- **Non-Stop Loop Engine:** Plays each survey clip in sequence (`1 → 2 → 3 → 4 → 1`) and automatically loops back to video #1 indefinitely.
- **Auto-Recovery & Error Handling:** Built-in error recovery and a 1-second interval heartbeat monitor to guarantee continuous, non-stop playback without freezes.
- **Manual Clip Controls:** Skip next/previous buttons to jump between footage tracks during demonstrations.
- **Optional Laptop Webcam Stream:** Allows instant switching to your laptop's real live webcam feed using HTML5 `navigator.mediaDevices.getUserMedia()`.

### 5. 🔍 Optical / Digital Camera Zoom System
- **Dynamic Zoom Range:** Interactive `+` (Zoom In) and `-` (Zoom Out) controls ranging from **`1.0x` to `4.0x`**.
- **Synchronized AI Target Scaling:** AI bounding box overlays (`PERSON x5 [ASSAM]`, `FLOODED ROOFTOP`) zoom in naturally with the camera target while HUD crosshairs and telemetry watermarks remain crisp.

### 6. 🛰️ Satellite GIS Tactical Map Surface
- **High-Resolution Satellite Layer:** Powered by **Esri World Imagery Satellite Cartography** over the Assam Brahmaputra river basin.
- **Map Layer Switcher:** Toggle between **Satellite Imagery** and **Cartographic Vector** tiles.
- **Multi-Drone Vector Markers:** Real-time animated vector markers for all deployed drones with heading direction indicators.
- **Department Base Markers:** Live location markers for NDRF boats, EMS ambulances, and IAF SAR helicopters.

### 7. ⚡ High-Precision Real-Time Telemetry & AI Simulator
- **25.0 km/h Flight Velocity Vector:** Calculates continuous 6-decimal GPS coordinate displacement (`26.248312° N, 92.511645° E`) updating 5 times per second (200ms ticks).
- **Evaluator AI Simulator:** Click **SIMULATE AI DETECTION** to trigger dynamic frame analysis and automatically dispatch a new critical rescue alert (`INC-0043`) onto the map and alert queue.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend Framework** | React 18.3 (JSX) |
| **Build Tool & Server** | Vite 5.4 |
| **Styling & Design System** | Tailwind CSS 3.4 + PostCSS + CSS Root Variables |
| **GIS & Cartography** | Leaflet 1.9 + React-Leaflet + Esri World Imagery |
| **Icons & Micro-Interactions** | Lucide React |
| **Video & Canvas Graphics** | HTML5 Canvas 2D + WebRTC MediaDevices API |

---

## 📂 Project Architecture

```
d:\Drone System\
├── index.html                  # HTML5 Entrypoint with fonts & Leaflet stylesheet
├── package.json                # Project dependencies & scripts
├── vite.config.js              # Vite server & bundler configuration
├── tailwind.config.js          # Tailwind CSS theme configuration (CSS variables)
├── postcss.config.js           # PostCSS configuration
├── public/                     # Static media assets
│   ├── flood_aerial_recon.png  # Authentic flood aerial photograph
│   └── video_footage/          # Real MP4 drone survey clips (1 to 4)
├── src/
│   ├── main.jsx                # React root renderer
│   ├── App.jsx                 # Application state orchestrator & telemetry loop
│   ├── index.css               # Global CSS, scrollbars & Leaflet dark/light overrides
│   ├── context/
│   │   └── ThemeContext.jsx    # Light / Dark theme state provider
│   ├── mock/
│   │   └── rescueData.js       # Assam flood sector telemetry, incidents & departments
│   ├── components/
│   │   ├── shell/
│   │   │   ├── HeaderBar.jsx   # Header with theme switch, IST clock & navigation
│   │   │   └── NavigationTabs.jsx # Page 1-4 navigation bar tabs
│   │   ├── page/
│   │   │   └── TacticalCommandPage.jsx # Page 1: Main command dashboard & drag splitters
│   │   ├── map/
│   │   │   └── TacticalMap.jsx # Satellite Leaflet map with drone & agency markers
│   │   ├── feed/
│   │   │   └── AerialFeed.jsx  # Canvas video player, zoom controls & AI bounding boxes
│   │   ├── alerts/
│   │   │   ├── PriorityAlertQueue.jsx # Ranked rescue action list
│   │   │   └── IncidentCard.jsx       # Individual alert item card
│   │   ├── inspector/
│   │   │   ├── IncidentInspector.jsx  # Selected incident details & dispatch action
│   │   │   └── DroneTelemetryPanel.jsx# Drone telemetry & flight controls
│   │   ├── fleet/
│   │   │   ├── FleetPortPage.jsx     # Page 2: Multi-Drone Fleet Overview
│   │   │   └── DroneControlModal.jsx # Individual Drone Management Drawer
│   │   ├── departments/
│   │   │   ├── DepartmentsPage.jsx   # Page 3: Emergency Departments & Dispatch Center
│   │   │   └── DispatchModal.jsx     # Targeted emergency dispatch dialog
│   │   ├── intelligence/
│   │   │   └── IntelligencePage.jsx  # Page 4: AI Incident Registry & CSV Exporter
│   │   └── common/
│   │       └── ConnectionBanner.jsx  # Network degradation & loss alert bar
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### Installation

1. Clone or navigate to the project directory:
   ```bash
   cd "d:\Drone System"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Launch the development server:
   ```bash
   npm run dev
   ```

4. Open your web browser and navigate to:
   ```
   http://localhost:3000
   ```

### Production Build

To build the application for production:
```bash
npm run build
```

To preview the production build locally:
```bash
npm run preview
```

---

## 🎮 Interactive Evaluator Demo Guide

When presenting or testing the system, demonstrate the following key workflows:

1. 🌓 **Switch Themes:** Click the **LIGHT MODE / DARK MODE** button in the top right of the header bar to demonstrate outdoor sunlight readability.
2. ↔️ **Resize Panels:** Drag any of the splitter handle bars (between Map & Footage, Left & Right columns, or Alerts & Inspector) to customize panel proportions.
3. 🔍 **Camera Zoom:** Click **`+`** or **`-`** in the camera feed viewport to zoom in up to `4.0x` on target flood areas.
4. 🎥 **Drone Footage Loop:** Watch the real drone video clips loop continuously in sequence or click the `SkipNext` button to jump between survey clips.
5. 🚁 **Deploy Multi-Drone Swarm:** Navigate to **Fleet Operations** (Page 2) and click **DEPLOY AI SWARM COORDINATION** to launch all 4 drones into synchronized survey mode.
6. 🚑 **Dispatch Emergency Agency:** Navigate to **Emergency Departments** (Page 3), click **DISPATCH EMERGENCY UNIT**, select an incident, and transmit target GPS coordinates directly to NDRF or Helicopter SAR.
7. ⚡ **Simulate Live AI Detection:** Click **SIMULATE AI DETECTION** in the header bar to simulate real-time ESP32-CAM frame AI inference and auto-populate a critical rescue alert (`INC-0043`).

---

## 📄 License & Attribution

- **Project:** Smart India Hackathon 2026 (SIH25047)
- **Cartography:** Esri World Imagery & OpenStreetMap / CARTO
- **Icons:** Lucide React (MIT License)
