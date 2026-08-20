# NavAid AI 👁️🤖
**AI-Powered Indoor Navigation Assistant for Visually Impaired Users**
*Smart India Hackathon (SIH) Internal Selection Prototype*

---

## 📌 Problem Statement
Visually impaired individuals face immense challenges navigating complex indoor environments (hospitals, universities, airports, shopping centers) where GPS signals are weak or unavailable. Traditional cane/sighted assistance lacks real-time dynamic obstacle detection and personalized turn-by-turn indoor routing.

## 💡 Proposed Solution
**NavAid AI** is an intelligent web-based indoor navigation system that combines graph-based floor maps, real-time A* pathfinding, dynamic obstacle avoidance, simulated computer vision (YOLO object detection), and screen-reader accessible voice guidance to guide visually impaired users safely to their destination.

---

## ✨ Key Features
1. **Interactive Indoor Floor Map**: Vector-rendered SVG indoor floor plan featuring Entrance, Reception, Main Lobby, Rooms 201-204, Restroom, and Staircase.
2. **A* Pathfinding Algorithm**: Real-time optimal route computation over indoor graph nodes based on Euclidean distance heuristics.
3. **Dynamic Obstacle Avoidance & Re-Routing**: Real-time detection of obstacles on active routes with dynamic path recalculation bypassing blocked corridors.
4. **AI Vision Perception Simulation**: Camera viewfinder simulator broadcasting spatial object bounding boxes (Persons, Doors, Chairs, Hazards) with confidence scores and distance metrics.
5. **Accessibility & Voice Guidance**: Web Speech API Text-to-Speech (TTS), speech rate customization, high contrast dark theme, ARIA announcements, and Speech Recognition voice input.
6. **SIH Automated Demo Mode**: 60-second automated presentation flow demonstrating navigation, obstacle insertion, re-routing, and arrival confirmation.

---

## 🛠️ Architecture & Tech Stack
- **Frontend Core**: HTML5, Vanilla CSS3 (Custom Properties & Animations), Vanilla JavaScript (ES6+).
- **Visualization**: Interactive SVG Vector Graphics Engine.
- **Speech Engine**: Browser Web Speech API (`SpeechSynthesis` & `SpeechRecognition`).
- **Pathfinding Engine**: Graph Adjacency List + A* Search Algorithm.

### Prototype vs Real-World Production Architecture
| Layer | SIH Web Prototype | Production Real-World |
|---|---|---|
| **Localization** | Simulated Coordinate Node Grid | BLE/UWB Beacons + Visual Inertial Odometry (VIO) |
| **Indoor Map** | Interactive SVG Graph | 3D LiDAR Spatial Point-Cloud / BIM Map |
| **Vision AI** | Simulated YOLO Perception | On-Device YOLOv8 / Edge Neural Engine |
| **Sensors & Haptics** | Browser Voice Speech API | Smart Glasses RGB-D + Bone Conduction + Haptic Belt |

---

## 🚀 How to Run Locally
1. Clone or open the project folder `Navi-AI`.
2. Open `index.html` in any modern web browser (Google Chrome, Microsoft Edge, Brave, Firefox).
3. No build tools or npm installation required.

---

## 🎯 How to Demonstrate for SIH Jury (60-120 Seconds)
1. Click **`LAUNCH SIH DEMO MODE`** button on the right control card.
2. Observe automated system start at **Main Entrance** with target **Room 203 (AI Center)**.
3. Listen to voice instructions as user marker animates towards Main Lobby.
4. System automatically inserts a dynamic corridor obstacle.
5. AI Vision panel flashes **OBSTACLE DETECTED (Barrier 99%, 0.8m)** and TTS announces *"Obstacle detected ahead"*.
6. A* algorithm recalculates alternate detour via Reception Bypass Corridor.
7. Polyline redraws dynamically and user completes detour into Room 203.
8. System announces *"You have reached Room 203 AI Center"*.

---

## 📝 License
Created for Smart India Hackathon (SIH) Internal Selection.
