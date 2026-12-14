# 🌌 Dynamic Story Engine (Story Branching Universe)

[![React](https://img.shields.io/badge/Frontend-ReactJS%2018%20%2B%20Vite-61dafb.svg)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green.svg)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.x-blue.svg)](https://expressjs.com/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas%20Cloud-emerald.svg)](https://www.mongodb.com/atlas)
[![JWT Auth](https://img.shields.io/badge/Auth-JWT%20%2B%20Bcrypt-orange.svg)](https://jwt.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg)](LICENSE)

> **Fullstack ReactJS Edition:** An AI-powered interactive branching narrative universe built on **Directed Graph Theory (DAGs)**, procedural Web Audio soundscapes, lexical sentiment analysis, a **ReactJS + Vite (`FE/`)** single-page application, an **Express.js + MongoDB Atlas MVC (`CE2/`)** backend, and the original **Vanilla HTML/CSS/JS (`CE1/`)** prototype.

---

## 📌 Table of Contents
1. [🎯 Project Aim & Key Objectives](#-project-aim--key-objectives)
2. [⚡ Evolution Across CE1, CE2 & FE](#-evolution-across-ce1-ce2--fe)
3. [✨ Core Features & Scientific Highlights](#-core-features--scientific-highlights)
4. [🏗️ System Architecture & Data Model](#️-system-architecture--data-model)
5. [💻 Technology Stack](#-technology-stack)
6. [📂 Project Directory Structure](#-project-directory-structure)
7. [📡 REST API Reference](#-rest-api-reference)
8. [🚀 Getting Started & Running the Project](#-getting-started--running-the-project)
9. [☁️ Vercel Production Deployment](#️-vercel-production-deployment)
10. [🔑 Default Test Credentials](#-default-test-credentials)
11. [📜 License](#-license)

---

## 🎯 Project Aim & Key Objectives

Traditional interactive storytelling suffers from disconnected narrative dead-ends, circular logic flaws, and static presentations. The **Dynamic Story Engine** bridges creative narrative prose with **discrete mathematics (Directed Graph Theory)**, **real-time Natural Language Processing (NLP)**, and **procedural Web Audio/Speech synthesis**.

### Key Objectives:
* **Mathematical Narrative Modeling:** Formulate interactive fiction as directed graphs $G = (V, E)$, where vertices $V$ represent story scenes/nodes and directed edges $E$ represent player decisions.
* **Topological Health Diagnostics:** Implement graph algorithms (DFS cycle detection, BFS unreachable orphan node detection, dead-end audits, Shannon narrative entropy) to mathematically guarantee story integrity.
* **Lexical Sentiment Atmosphere Synchronization:** Dynamically parse scene narrative to extract emotional vectors (Thrill, Suspense, Heroism, Melancholy, Peace, Danger) and adjust visual glows and ambient procedural soundscapes in real time.
* **Modular Fullstack & React Architecture:** Clean separation across `CE1/` (HTML/CSS/JS + `json-server`), `CE2/` (MVC Express + MongoDB Atlas API), and `FE/` (ReactJS SPA).

---

## ⚡ Evolution Across CE1, CE2 & FE

| Dimension | `CE1/` (Continuous Evaluation 1) | `CE2/` (Backend MVC API) | `FE/` (ReactJS Frontend) |
| :--- | :--- | :--- | :--- |
| **Stack** | HTML5, CSS3, Vanilla ES6+ JS | Express.js 4.x + Node.js + Mongoose | **React 18 + Vite + React Router v6** |
| **Data & Persistence** | `json-server` + `db.json` + `localStorage` | **MongoDB Atlas Cloud Database** | REST API (`/api`) + resilient `localStorage` cache |
| **Authentication** | Local storage & demo sessions | **JWT + Bcrypt Hashing (Salt 10)** | `AuthContext` + Protected & Admin routes |
| **Deployment** | Static prototype | Node server + Vercel Serverless (`api/`) | Built to `FE/dist/` (served by Express or Vercel CDN) |

---

## ✨ Core Features & Scientific Highlights

### 1. Immersive Interactive Reader Engine (`/stories`, `/play`)
* **Graph Traversal:** Real-time navigation through narrative graphs with multiple ending classifications (*Good, Neutral, Tragic, Bad*).
* **Live Minimap Canvas:** Interactive 2D canvas overlay (`GraphCanvas`) mapping the entire topology and highlighting the reader's live traversal route.
* **Time-Warp Retreat Mechanic:** First free retreat token per story, then XP-cost decision backtracking (`-10 XP`) without restarting.
* **Multi-Slot Save System:** Save and restore checkpoints across 3 named slots.
* **Journey Chronicle Exporter:** Generates formatted transcripts of the reader's unique decision path for clipboard copy or `.txt` download.

### 2. Graph Studio & Topological Diagnostics (`/admin`, `/studio`)
* **Dual-View Authoring:** Switch between structured Scene Cards and an interactive draggable visual Node-Link Canvas.
* **Mathematical Validator:**
  * **DFS Cycle Detection:** Detects circular loops to monitor DAG compliance.
  * **BFS Orphan Node Audit:** Identifies unreachable scenes from the start node.
  * **Terminal Dead-End Audit:** Flags non-ending scenes lacking choice edges.
  * **Shannon Narrative Entropy ($H$):** Measures branching diversity.
* **AI Story Synthesizer:** Auto-synthesizes a complete 6-node branching universe with 3 endings from a title and genre.

### 3. AI / NLP & Procedural Audio Engine
* **Lexical Sentiment Parsing:** Analyzes scene tone and Flesch readability in real time to drive ambient page glow gradients.
* **Procedural Synthesizer (Web Audio API):** Generates ambient soundscapes (*Mystery, Drone, Tension, Danger, Cyberpunk, Peace, Victory*) and UI SFX without external audio files.
* **AI Voice Narration (Web Speech API):** Built-in Text-To-Speech (TTS) narrator.

### 4. Community Reviews & Gamification
* **Live Community Reviews:** 5-star ratings and reader reviews synchronized to MongoDB Atlas.
* **Reader Progression:** Tracks reader XP, levels (*Apprentice → Mythweaver*), exploration badges, and completed stories.

---

## 🏗️ System Architecture & Data Model

```mermaid
graph TD
    CLIENT["ReactJS SPA (FE/)"] -->|"/api/* REST Requests (JSON)"| SERVER["Express.js MVC Server (CE2/)"]

    subgraph FE ["FE/ ReactJS Application"]
        PAGES["Landing, Auth, Library, Play, Admin, Studio"]
        CTX["AuthContext & ToastContext"]
        ENGINES["aiEngine, audioEngine, graphStudio, dataService"]
    end

    subgraph CE2 ["CE2/ Backend MVC Layer"]
        SERVER --> AUTH_ROUTER["/api/auth -> authRoutes"]
        SERVER --> STORY_ROUTER["/api/stories -> storyRoutes"]
        SERVER --> REVIEW_ROUTER["/api/reviews -> reviewRoutes"]

        AUTH_ROUTER --> JWT_MW["authMiddleware (JWT)"]
        JWT_MW --> AUTH_CTRL["authController"]
        STORY_ROUTER --> STORY_CTRL["storyController"]
        REVIEW_ROUTER --> REVIEW_CTRL["reviewController"]
    end

    subgraph DB ["MongoDB Atlas Cloud"]
        AUTH_CTRL --> USER_COLL[(Users)]
        STORY_CTRL --> STORY_COLL[(Stories)]
        REVIEW_CTRL --> REVIEW_COLL[(Reviews)]
    end
```

---

## 💻 Technology Stack

* **React Frontend (`FE/`):** React 18, React Router v6, Vite 6, HTML5 2D Canvas API, Web Audio API, Web Speech API
* **Backend (`CE2/`):** Node.js (v18+), Express.js 4.x, Mongoose 8.x, `jsonwebtoken`, `bcryptjs`, `cors`, `morgan`, `dotenv`
* **Database:** MongoDB Atlas Cloud
* **Phase 1 Prototype (`CE1/`):** HTML5, CSS3, Vanilla ES6+ JavaScript, `json-server` (`db.json`)
* **Deployment:** Vercel (`vercel.json` + `api/` serverless bridge) or single Express static host

---

## 📂 Project Directory Structure

```text
Story_Branching/
├── CE1/                              # Continuous Evaluation 1: Vanilla HTML/CSS/JS + json-server
│   ├── Landing.html
│   ├── index.html
│   ├── db.json
│   ├── package.json
│   ├── README_PHASE1.md
│   ├── css/                          # Stylesheets & demo MP4 video
│   ├── js/                           # Vanilla JS controllers & engines
│   └── pages/                        # auth/, admin/, reader/ HTML views
│
├── CE2/                              # Continuous Evaluation 2: MVC Backend (Express + MongoDB)
│   ├── server.js                     # Express app, API routing, & FE/dist static host
│   ├── package.json
│   ├── .env.example
│   ├── config/
│   │   └── db.js                     # Serverless-safe cached MongoDB connection
│   ├── models/
│   │   ├── User.js
│   │   ├── Story.js
│   │   └── Review.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── storyController.js
│   │   └── reviewController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── storyRoutes.js
│   │   └── reviewRoutes.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   └── scripts/
│       └── seed.js                   # Seeds MongoDB Atlas from CE1/db.json
│
├── FE/                               # ReactJS Frontend Application (Vite)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js                # Proxies /api to http://localhost:5000 in dev
│   ├── vercel.json                   # SPA rewrite for standalone FE deployment
│   ├── .env.example
│   ├── public/
│   │   └── narrative-engine.mp4
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── styles/global.css
│       ├── context/                  # AuthContext.jsx, ToastContext.jsx
│       ├── services/                 # dataService.js, aiEngine.js, audioEngine.js, graphStudio.js
│       ├── components/               # Navbar, GraphCanvas, StoryDetailModal, DiagnosticsModal, PlayerModals, StudioModals
│       └── pages/                    # LandingPage, LoginPage, SignupPage, StoriesLibraryPage, PlayStoryPage, AdminDashboardPage, StoryStudioPage
│
├── api/                              # Vercel Serverless Function entrypoints -> CE2/server.js
│   ├── index.js
│   └── [...route].js
│
├── package.json                      # Root orchestration scripts for CE2 & FE
├── vercel.json                       # Fullstack Vercel build & /api + SPA rewrites
├── .gitignore
└── README.md
```

---

## 📡 REST API Reference

### 1. Authentication (`/api/auth`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user, hashes password, returns JWT | Public |
| `POST` | `/api/auth/login` | Validate credentials, returns JWT + user profile | Public |
| `GET` | `/api/auth/me` | Fetch authenticated user profile and XP | Private (Bearer JWT) |
| `PUT` | `/api/auth/progress` | Sync reader XP, completed stories, and retreat states | Authenticated / Session |

### 2. Stories & Narrative Graph (`/api/stories`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/stories` | Retrieve stories (`?genre=`, `?search=`, `?status=`) | Public |
| `GET` | `/api/stories/:id` | Fetch full story details, scene nodes, and choices | Public |
| `POST` | `/api/stories` | Create a new branching story universe | Creator / Admin |
| `PUT` | `/api/stories/:id` | Update or upsert story graph, scenes, and choices | Creator / Admin |
| `DELETE` | `/api/stories/:id` | Delete story and associated community reviews | Creator / Admin |

### 3. Reviews (`/api/reviews`) & Health (`/api/health`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reviews` | Get all reviews or filter (`?storyId=...`) | Public |
| `POST` | `/api/reviews` | Submit a reader review & 1–5 star rating | Public / Reader |
| `GET` | `/api/health` | Live API & MongoDB Atlas connection status | Public |

---

## 🚀 Getting Started & Running the Project

### 1. Install Dependencies
From the repository root:
```bash
npm run install:all
```

### 2. Configure `CE2/.env`
Create `CE2/.env` based on [CE2/.env.example](CE2/.env.example):
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/story_branching?retryWrites=true&w=majority
JWT_SECRET=story_branching_jwt_secret_token_key_2026
JWT_EXPIRE=7d
```

### 3. (Optional) Seed MongoDB Atlas
```bash
npm run seed
```

### 4. Run in Development Mode (Hot Reload)
Run backend (`CE2`) and React frontend (`FE`) in two terminals:

* **Terminal 1 (Backend on `:5000`):**
  ```bash
  npm run dev
  ```
* **Terminal 2 (React Vite on `:5173`, proxies `/api` to `:5000`):**
  ```bash
  npm run dev:fe
  ```
Open **`http://localhost:5173`**.

### 5. Run in Production Mode (Single Server)
Build the React app into `FE/dist/` and serve both UI and API from `CE2` on `:5000`:
```bash
npm run build
npm start
```
Open **`http://localhost:5000`**.

### 6. Run the Original `CE1` Prototype
```bash
cd CE1
npm install
npm run server
```
Then open `CE1/Landing.html` with a static server (e.g., Live Server).

---

## ☁️ Vercel Production Deployment

The root [vercel.json](vercel.json) is configured for fullstack deployment:
* Installs `CE2` and `FE` dependencies, builds `FE/dist`, serves the React SPA for client routes, and routes `/api/*` requests to [api/[...route].js](api/[...route].js) → `CE2/server.js`.
* **Required Vercel Environment Variables:**
  * `MONGO_URI`
  * `JWT_SECRET`
  * `JWT_EXPIRE` (optional, defaults to `7d`)
* Ensure **MongoDB Atlas → Network Access** allows connections from Vercel (`0.0.0.0/0`).
* If deploying `FE/` and `CE2/` on separate hosts (e.g., `FE` on Vercel + `CE2` on Render/Railway), set `VITE_API_URL=https://your-backend-url` in `FE`'s environment variables.

---

## 🔑 Default Test Credentials

| Role | Email | Password | Initial XP | Permissions |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `admin@gmail.com` | `admin123` | 999 XP | Story Authoring, Graph Studio, Deletion, Full Access |
| **Reader** | `testreader@example.com` | `password123` | 150 XP | Story Exploration, Checkpoints, Community Reviews |

---

## 📜 License

This project is open-source and available under the **MIT License**.
