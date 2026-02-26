<div align="center">

# 🛩️ MechAI — Intelligent Predictive Maintenance Platform

### AI-Powered Remaining Useful Life (RUL) Prediction for Turbofan Engines

[![Next.js](https://img.shields.io/badge/Next.js-16.1.6-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react)](https://react.dev)
[![Three.js](https://img.shields.io/badge/Three.js-r183-000?style=for-the-badge&logo=three.js)](https://threejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

**A comprehensive web-based simulation & analytics tool for predictive maintenance of aircraft turbofan engines, featuring interactive 3D visualization, multi-algorithm ML model training, physics-based simulation, SHAP/LIME explainability, and machine design analysis.**

[🔗 Live Demo](#-quick-start) · [📖 Documentation](#-system-architecture) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

</div>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Screenshots](#-screenshots)
- [System Architecture](#-system-architecture)
- [Model Architecture & ML Pipeline](#-model-architecture--ml-pipeline)
- [Data Flow & Workflow](#-data-flow--workflow)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [Detailed Setup Guide](#-detailed-setup-guide)
- [Pages & Modules](#-pages--modules)
- [Use Cases & Target Audience](#-use-cases--target-audience)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)
- [Acknowledgements](#-acknowledgements)

---

## 🌟 Overview

**MechAI** is a full-stack predictive maintenance platform designed for **turbofan jet engine health monitoring**. Inspired by NASA's C-MAPSS (Commercial Modular Aero-Propulsion System Simulation) dataset, it provides a complete digital twin experience — from real-time 3D engine visualization and sensor monitoring to ML-based Remaining Useful Life (RUL) prediction with full explainability.

The platform demonstrates the end-to-end workflow of a predictive maintenance system:

```
Sensor Data Ingestion → Feature Engineering → ML Model Training →
RUL Prediction → Explainability (SHAP/LIME) → Maintenance Scheduling →
Physics Validation → Decision Support
```

### 🎯 Problem Statement

Aircraft turbofan engines operate under extreme conditions — temperatures exceeding 1400°C, rotational speeds above 9000 RPM, and continuous vibration stress. **Unplanned engine failures** can cost airlines **$1-5 million per event** and pose serious safety risks. MechAI addresses this by:

1. **Predicting** when components will fail (RUL estimation)
2. **Explaining** why failures are predicted (SHAP/LIME/Attention)
3. **Validating** predictions against physics-based models (FEA, CFD)
4. **Recommending** optimal maintenance schedules (cost-aware)

---

## 🚀 Key Features

### 🔧 Engine Simulation & Control
- **Interactive 3D engine** with real-time rendering (React Three Fiber)
- **4 view modes**: Normal, Exploded, X-Ray, Heatmap
- **Engine start/stop** with operating modes (Idle, Cruise, Takeoff, Military, Emergency)
- **Live parameter control**: RPM, Fuel Flow, Altitude, Simulation Speed
- **14 CMAPSS-based sensors** with real-time readings and history

### 🧠 Machine Learning Model Builder
- **7 ML algorithms** to train and compare:
  - LSTM Network, GRU Network, CNN-LSTM Hybrid
  - Transformer, Random Forest, XGBoost, SVR
- **Per-algorithm training** with real-time progress visualization
- **Metrics dashboard**: R² Score, MAE, RMSE, MAPE
- **Algorithm comparison** bar charts and radar visualization
- **SHAP-like feature importance** ranking

### 📊 RUL Predictions & Explainability
- **Fleet-wide RUL predictions** with confidence intervals
- **3 explainability methods**:
  - **SHAP Values** — Global feature importance + waterfall direction
  - **LIME** — Local interpretation with contribution breakdown
  - **Attention Weights** — Transformer self-attention heatmap
- **Multi-model RUL trend** comparison (LSTM vs Transformer vs Ensemble)
- **Prediction residuals** scatter analysis
- **AI-generated maintenance schedule** with cost estimates

### ⚙️ Physics-Based Simulation
- **Finite Element Analysis (FEA)** — Von Mises stress visualization
- **S-N Fatigue Analysis** — Basquin equation with Miner's rule
- **CFD Analysis** — Velocity, pressure, and temperature profiles
- **Machine Design** — Shaft, gear, bearing, and bolt calculations
- **Physics vs ML Validation** — Correlation and plausibility checks

### 🏠 Fleet Dashboard
- **Real-time fleet health monitoring** across 4 engines
- **Component health breakdown** (8 major components)
- **Critical alerts** and maintenance recommendations
- **ML model status** and simulation status panels
- **Interactive 3D engine preview** on the dashboard

---

## 📸 Screenshots

> After running the application, navigate through the 5 main pages:

| Page | Description |
|------|-------------|
| **Dashboard** | Fleet overview with health stats, 3D preview, alerts |
| **Engine** | 3D interactive engine with simulation controls |
| **Model Builder** | ML algorithm training and comparison |
| **Predictions** | RUL forecasting with SHAP/LIME explainability |
| **Physics** | FEA, CFD, fatigue analysis, machine design |

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        MechAI Platform                              │
├──────────────┬──────────────┬──────────────┬──────────────┬─────────┤
│  Dashboard   │   Engine     │   Model      │ Predictions  │ Physics │
│  Page        │   Page       │   Builder    │ Page         │ Page    │
├──────────────┴──────────────┴──────────────┴──────────────┴─────────┤
│                     Presentation Layer                               │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌──────────────┐  │
│  │ React Three │ │  Recharts   │ │   Framer    │ │  Tailwind    │  │
│  │ Fiber (3D)  │ │  (Charts)   │ │   Motion    │ │  CSS (UI)    │  │
│  └─────────────┘ └─────────────┘ └─────────────┘ └──────────────┘  │
├─────────────────────────────────────────────────────────────────────┤
│                      State Management Layer                         │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                    Zustand Store                              │   │
│  │  ┌──────────┐ ┌───────────┐ ┌──────────┐ ┌──────────────┐   │   │
│  │  │ Engines  │ │Simulation │ │ML Models │ │ Predictions  │   │   │
│  │  │ State    │ │ State     │ │ State    │ │ State        │   │   │
│  │  └──────────┘ └───────────┘ └──────────┘ └──────────────┘   │   │
│  └──────────────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────────────┤
│                      Data / Domain Layer                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐  │
│  │ 4 Engines   │ │ 8 Components│ │ 14 Sensors  │ │ 7 ML Algos  │  │
│  │ Fleet Data  │ │ Per Engine  │ │ CMAPSS-based│ │ Training Sim│  │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘  │
├─────────────────────────────────────────────────────────────────────┤
│                      Next.js 16 App Router                          │
│               TypeScript │ Turbopack │ SSR/SSG                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Component Architecture

```
src/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout with fonts
│   ├── page.tsx                  # Main app shell (Sidebar + Page routing)
│   └── globals.css               # Global styles, glass effects, animations
│
├── store/
│   └── useStore.ts               # Zustand global state (253 lines)
│       ├── Engine[]              # Fleet of 4 turbofan engines
│       ├── EngineComponent[]     # 8 components per engine with materials
│       ├── SensorData[]          # 14 CMAPSS sensors with history
│       ├── SimulationState       # RPM, fuel, thrust, altitude, mode
│       ├── MLModelResult[]       # 7 algorithm results (R², MAE, RMSE, MAPE)
│       └── PredictionResult[]    # RUL predictions with confidence bands
│
└── components/
    ├── 3d/
    │   └── EngineViewer3D.tsx    # Interactive 3D turbofan engine
    │       ├── FanBlades         # Animated rotating fan assembly
    │       ├── EngineCore        # Compressor + combustor + turbine
    │       ├── ExhaustNozzle     # Rear exhaust section
    │       ├── SensorPoints      # Clickable sensor markers
    │       └── HeatmapOverlay    # Temperature visualization
    │
    ├── ui/
    │   ├── Sidebar.tsx           # Navigation sidebar (5 pages)
    │   └── Cards.tsx             # Reusable UI components
    │       ├── StatCard          # Animated statistic card
    │       ├── SectionHeader     # Section title component
    │       ├── StatusBadge       # Health status indicator
    │       └── ProgressRing      # Circular progress SVG
    │
    └── pages/
        ├── DashboardPage.tsx     # Fleet overview + alerts + quick actions
        ├── EnginePage.tsx        # 3D engine + simulation controls
        ├── ModelBuilderPage.tsx  # ML training + algorithm comparison
        ├── PredictionsPage.tsx   # RUL + SHAP/LIME explainability
        └── PhysicsPage.tsx       # FEA + CFD + Machine Design
```

---

## 🧠 Model Architecture & ML Pipeline

### Supported Algorithms

| Algorithm | Type | Architecture | Best For |
|-----------|------|--------------|----------|
| **LSTM** | Deep Learning | 128-unit LSTM → Attention → Dense(64) → Dense(1) | Sequential degradation patterns |
| **Transformer** | Deep Learning | 8-head self-attention → FFN → Dense(1) | Long-range temporal dependencies |
| **GRU** | Deep Learning | 96-unit GRU → Dense(48) → Dense(1) | Faster training, similar to LSTM |
| **CNN-LSTM** | Hybrid | Conv1D → MaxPool → LSTM(64) → Dense(1) | Local + temporal feature extraction |
| **Random Forest** | Ensemble | 500 trees, max_depth=15 | Robust, handles missing features |
| **XGBoost** | Gradient Boosting | 200 rounds, learning_rate=0.05 | Structured/tabular sensor data |
| **SVR** | Kernel Method | RBF kernel, C=10, epsilon=0.1 | Small datasets, non-linear patterns |

### Model Training Pipeline

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  Raw Sensor  │────▶│   Feature    │────▶│  Windowed    │
│  Data (14ch) │     │  Engineering │     │  Sequences   │
└──────────────┘     └──────────────┘     └──────────────┘
                                                 │
                     ┌───────────────────────────┤
                     ▼                           ▼
              ┌──────────────┐           ┌──────────────┐
              │   Training   │           │  Validation  │
              │   Set (80%)  │           │   Set (20%)  │
              └──────┬───────┘           └──────┬───────┘
                     │                          │
                     ▼                          ▼
              ┌──────────────┐           ┌──────────────┐
              │ Model Train  │           │  Evaluation  │
              │ (per algo)   │           │  R², MAE,    │
              │              │           │  RMSE, MAPE  │
              └──────┬───────┘           └──────────────┘
                     │
          ┌──────────┼──────────┐
          ▼          ▼          ▼
   ┌───────────┐ ┌────────┐ ┌──────────┐
   │   SHAP    │ │  LIME  │ │ Attention│
   │  Values   │ │ Local  │ │  Weights │
   └───────────┘ └────────┘ └──────────┘
```

### Evaluation Metrics

| Metric | Formula | What It Measures |
|--------|---------|------------------|
| **R² Score** | $R^2 = 1 - \frac{SS_{res}}{SS_{tot}}$ | Overall prediction accuracy (0-1, higher is better) |
| **MAE** | $MAE = \frac{1}{n}\sum\|y_i - \hat{y}_i\|$ | Average absolute prediction error in cycles |
| **RMSE** | $RMSE = \sqrt{\frac{1}{n}\sum(y_i - \hat{y}_i)^2}$ | Root mean squared error, penalizes large errors |
| **MAPE** | $MAPE = \frac{100}{n}\sum\|\frac{y_i - \hat{y}_i}{y_i}\|$ | Percentage error, scale-independent |

### Explainability Methods

```
┌─────────────────────────────────────────────────────────────┐
│                    EXPLAINABILITY LAYER                       │
├─────────────────┬─────────────────┬─────────────────────────┤
│   SHAP Values   │      LIME       │   Attention Weights     │
├─────────────────┼─────────────────┼─────────────────────────┤
│ Global feature  │ Local linear    │ Transformer self-       │
│ importance      │ approximation   │ attention heatmap       │
│                 │                 │                         │
│ Shows WHICH     │ Shows WHY this  │ Shows HOW sensors       │
│ sensors matter  │ specific pred.  │ relate to each other    │
│ most overall    │ was made        │                         │
│                 │                 │                         │
│ ■ Waterfall     │ ■ Contribution  │ ■ Sensor×Sensor matrix  │
│   direction     │   bar chart     │ ■ Residual scatter      │
│ ■ Positive =    │ ■ Human-        │   analysis              │
│   reduces RUL   │   readable text │                         │
│ ■ Negative =    │ ■ Local fidelity│                         │
│   increases RUL │   score         │                         │
└─────────────────┴─────────────────┴─────────────────────────┘
```

---

## 🔄 Data Flow & Workflow

### User Workflow

```
                    ┌─────────────┐
                    │  DASHBOARD  │  ← Start here: fleet overview
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
       ┌────────────┐ ┌────────┐ ┌───────────┐
       │   ENGINE   │ │  MODEL │ │PREDICTIONS│
       │  Simulate  │ │ BUILDER│ │  & SHAP   │
       │  & Monitor │ │  Train │ │  Explain  │
       └─────┬──────┘ └───┬────┘ └─────┬─────┘
             │             │            │
             └─────────────┼────────────┘
                           ▼
                    ┌─────────────┐
                    │   PHYSICS   │  ← Validate ML with physics
                    │  FEA / CFD  │
                    └─────────────┘
```

### Data Architecture

```
Engine Fleet (4 engines)
│
├── Engine CFM-001 (Warning)
│   ├── Components (8): Fan, Compressor, Combustor, HPT, LPT, Shaft, Bearing, Nozzle
│   │   └── Each has: health%, temperature, stress, vibration, degradation,
│   │       RUL, material, yieldStrength, fatigueLimit, failureModes[], weight
│   │
│   ├── Sensors (14): CMAPSS-based thermodynamic & mechanical sensors
│   │   └── Each has: real-time value, unit, 200-point history, status
│   │
│   └── Prediction: RUL=87 cycles, Confidence=89%, Range=[72-102]
│
├── Engine CFM-002 (Healthy)  → RUL=156, Conf=93%
├── Engine CFM-003 (Critical) → RUL=32,  Conf=95%
└── Engine CFM-004 (Healthy)  → RUL=198, Conf=91%
```

### Sensor Specifications (CMAPSS-based)

| Sensor ID | Measurement | Unit | Position |
|-----------|-------------|------|----------|
| s1 | Total Temperature at Fan Inlet | °R | Fan section |
| s2 | Total Temperature at LPC Outlet | °R | Low-pressure compressor |
| s3 | Total Temperature at HPC Outlet | °R | High-pressure compressor |
| s4 | Total Temperature at LPT Outlet | °R | Low-pressure turbine |
| s7 | Total Pressure at HPC Outlet | psia | HPC exit |
| s8 | Physical Fan Speed | rpm | Fan shaft |
| s9 | Physical Core Speed | rpm | Core shaft |
| s11 | Static Pressure at HPC Outlet | psia | HPC exit |
| s12 | Fuel Flow Ratio | pps/psi | Combustor |
| s14 | Bypass Ratio | — | Fan duct |
| s15 | HPC Outlet / LPC Outlet Ratio | — | Compressor |
| s17 | HPT Coolant Bleed | lbm/s | Turbine |
| s20 | HPT Pressure Ratio | — | HP Turbine |
| s21 | LPT Pressure Ratio | — | LP Turbine |

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | Next.js 16.1.6 (App Router) | Server-side rendering, routing, optimization |
| **Language** | TypeScript 5.x | Type safety across entire codebase |
| **3D Rendering** | React Three Fiber 9.5 + Drei 10.7 | WebGL-based 3D engine visualization |
| **3D Engine** | Three.js r183 | Geometry, materials, lighting, animation |
| **Charts** | Recharts 3.7 | AreaChart, BarChart, RadarChart, ScatterChart |
| **Animation** | Framer Motion 12.34 | Page transitions, micro-interactions |
| **State** | Zustand 5.0 | Lightweight global state management |
| **Styling** | Tailwind CSS 4.0 | Utility-first CSS, dark theme, glassmorphism |
| **Icons** | Lucide React 0.575 | Consistent icon system |
| **Build** | Turbopack | Fast dev compilation & HMR |

---

## 📁 Project Structure

```
MechAI/
├── 📄 package.json              # Dependencies & scripts
├── 📄 tsconfig.json             # TypeScript configuration
├── 📄 next.config.ts            # Next.js configuration
├── 📄 postcss.config.mjs        # PostCSS + Tailwind
├── 📄 eslint.config.mjs         # ESLint rules
├── 📁 public/                   # Static assets
├── 📁 src/
│   ├── 📁 app/
│   │   ├── 📄 layout.tsx        # Root layout (Geist fonts)
│   │   ├── 📄 page.tsx          # App shell: Sidebar + page routing
│   │   └── 📄 globals.css       # Theme, glass effects, animations
│   │
│   ├── 📁 store/
│   │   └── 📄 useStore.ts       # Central Zustand store
│   │
│   └── 📁 components/
│       ├── 📁 3d/
│       │   └── 📄 EngineViewer3D.tsx  # 3D turbofan engine
│       ├── 📁 ui/
│       │   ├── 📄 Sidebar.tsx         # Navigation
│       │   └── 📄 Cards.tsx           # Reusable UI primitives
│       └── 📁 pages/
│           ├── 📄 DashboardPage.tsx   # Fleet overview
│           ├── 📄 EnginePage.tsx      # Engine simulation
│           ├── 📄 ModelBuilderPage.tsx# ML training
│           ├── 📄 PredictionsPage.tsx # RUL & explainability
│           └── 📄 PhysicsPage.tsx     # FEA, CFD, machine design
```

---

## ⚡ Quick Start

### Prerequisites

- **Node.js** ≥ 18.17 ([Download](https://nodejs.org))
- **npm** ≥ 9.x (comes with Node.js)
- **Git** ([Download](https://git-scm.com))

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/MechAI.git
cd MechAI

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open in browser
# → http://localhost:3000
```

That's it! The app runs entirely in the browser — no backend server, database, or Python environment needed.

---

## 📖 Detailed Setup Guide

### Step 1: Clone & Install

```bash
git clone https://github.com/<your-username>/MechAI.git
cd MechAI
npm install
```

### Step 2: Development Mode

```bash
npm run dev
```

This starts the Next.js dev server with Turbopack (fast HMR). Open `http://localhost:3000`.

### Step 3: Production Build

```bash
npm run build     # Creates optimized production build
npm run start     # Serves the production build on port 3000
```

### Step 4: Linting

```bash
npm run lint      # Runs ESLint checks
```

### Environment Variables (Optional)

No environment variables are required. The application uses simulated data and runs entirely client-side.

### System Requirements

| Requirement | Minimum | Recommended |
|-------------|---------|-------------|
| Node.js | 18.17+ | 20.x LTS |
| RAM | 4 GB | 8 GB+ |
| Browser | Chrome 90+ | Chrome/Edge latest |
| GPU | Integrated | Dedicated (for smooth 3D) |
| Disk Space | 500 MB | 1 GB |

### Troubleshooting

| Issue | Solution |
|-------|----------|
| `EACCES` permission error | Run `npm install` without sudo, or fix npm permissions |
| Port 3000 in use | Kill existing process: `npx kill-port 3000` |
| 3D not rendering | Ensure WebGL is enabled in browser settings |
| Slow 3D performance | Try reducing browser window size or close other GPU-heavy tabs |
| Module not found | Delete `node_modules` and `package-lock.json`, then `npm install` |

---

## 📄 Pages & Modules

### 1. 🏠 Dashboard (`/` → Dashboard)

The **command center** for the entire fleet:
- **6 KPI stat cards**: Fleet health %, average RUL, warnings, critical alerts, trained models count, best R² score
- **Interactive 3D engine preview** with link to full engine view
- **Fleet status list** with progress rings and click-to-navigate
- **Health degradation trend chart** (all 4 engines over time)
- **RUL bar chart** with color-coded status
- **System performance radar** (temperature, vibration, pressure, speed, efficiency, fuel)
- **Component health grid** — all 8 components at a glance
- **Quick insight cards**: Critical alert, ML model status, simulation status

### 2. 🛩️ Engine (`Engine`)

Full **digital twin** simulation environment:
- **3D engine** with 4 view modes: Normal / Exploded / X-Ray / Heatmap
- **Engine controls**: START / STOP, 6 operating modes
- **Simulation sliders**: RPM (0-15000), Fuel Flow (0-2000 kg/h), Altitude (0-50000 ft), Sim Speed
- **Component inspector**: Click any of 8 components for:
  - Performance metrics (health, temperature, stress, vibration)
  - Material properties (yield strength, fatigue limit, max temp)
  - Degradation timeline with progress bar
  - Stress margin visualization (current vs yield vs fatigue limit)
  - Failure modes list
  - Health radar chart
  - HPC temperature trend (AreaChart)
  - Maintenance recommendations
- **Live sensor readout**: HPC Temp, Core RPM, Vibration, Pressure

### 3. 🧪 Model Builder (`Model Builder`)

Train and compare **7 ML algorithms**:
- **Algorithm selector** with description cards
- **Training simulation** per algorithm with real-time epoch progress
- **Training loss curve** (train loss + validation loss)
- **Comparison dashboard** (shows after ≥1 model trained):
  - Ranked algorithm table with R², MAE, RMSE, MAPE, training time
  - R² score bar chart comparison
  - MAPE % bar chart comparison
  - Multi-algorithm radar comparison
- **Layer architecture builder** (visual neural network layers)
- **SHAP-style feature importance** ranking

### 4. 📊 Predictions (`Predictions`)

RUL forecasting with full **explainability**:
- **6 metric badges**: R², MAE, RMSE, MAPE, Training Time, Algorithms Trained
- **3D RUL gauges** for 3 key engines
- **Model quality radar** (accuracy, precision, stability, reliability, speed, generalization)
- **Algorithm comparison charts** (R² and MAPE side-by-side)
- **Explainability tabs**:
  - **SHAP**: Global feature importance + waterfall direction (which sensors reduce/increase RUL)
  - **LIME**: Local contribution bars + human-readable text explanation
  - **Attention**: Sensor-to-sensor heatmap + residual scatter plot
- **Fleet RUL summary** with per-engine confidence bands
- **Multi-model RUL trend** (LSTM vs Transformer vs Ensemble vs Actual)
- **Maintenance schedule** with priority, due cycles, and cost estimates

### 5. ⚙️ Physics (`Physics`)

Physics-based validation and **engineering analysis**:
- **3D stress visualization** (Von Mises stress blade + crack propagation)
- **5 analysis tabs**:
  - **FEA Stress**: Temperature-stress field, Von Mises distribution (AreaChart)
  - **S-N Fatigue**: S-N curve (Basquin equation), Miner's damage rule, safety factors
  - **CFD Analysis**: Velocity profile, pressure distribution, temperature profile, CFD stats
  - **Machine Design**: Shaft design, gear analysis, bearing life (L10), bolt analysis
  - **Physics vs ML**: Correlation comparison, validation checklist, confidence metrics

---

## 👥 Use Cases & Target Audience

### Who Can Use MechAI?

| Audience | Use Case |
|----------|----------|
| **Mechanical Engineering Students** | Learn predictive maintenance, RUL prediction, FEA/CFD concepts interactively |
| **Aerospace Engineers** | Explore turbofan component degradation, sensor correlation, failure modes |
| **Data Scientists / ML Engineers** | Study multi-algorithm comparison, SHAP/LIME explainability, model evaluation |
| **Maintenance Engineers (MRO)** | Understand condition-based maintenance scheduling and decision support |
| **Researchers** | Demonstrate digital twin concept, physics-informed ML validation |
| **University Professors** | Teaching aid for predictive maintenance, ML for engineering, Industry 4.0 |
| **Portfolio / Capstone Projects** | Showcase full-stack engineering + ML + 3D visualization skills |

### Industry Applications

- **Aviation**: Turbofan engine fleet health management
- **Power Generation**: Gas turbine predictive maintenance
- **Manufacturing**: Rotating machinery health monitoring
- **Oil & Gas**: Compressor and pump condition monitoring
- **Automotive**: Powertrain degradation prediction

---

## 🚢 Deployment

### Deploy on Vercel (Recommended)

```bash
npm install -g vercel
vercel --prod
```

Or connect your GitHub repo to [Vercel](https://vercel.com) for automatic deployments.

### Deploy with Docker

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

### Deploy on Other Platforms

| Platform | Command |
|----------|---------|
| **Netlify** | `npm run build` → Deploy `.next` folder |
| **AWS Amplify** | Connect GitHub repo → Auto-deploy |
| **Railway** | `railway up` |
| **DigitalOcean** | App Platform → Link repository |

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/my-feature`
3. **Commit** changes: `git commit -m 'feat: add amazing feature'`
4. **Push** to branch: `git push origin feature/my-feature`
5. **Open** a Pull Request

### Development Guidelines

- Use **TypeScript** for all new code
- Follow existing **component patterns** (glass-card, motion animations)
- Ensure **no TypeScript errors** before committing (`npm run build`)
- Keep **Zustand state immutable** (use `[...array]` before `.sort()`)
- Use **Recharts** for new charts, **Framer Motion** for animations

---

## 📝 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgements

- **NASA C-MAPSS** — The sensor naming and degradation patterns are inspired by the [C-MAPSS dataset](https://data.nasa.gov/Aerospace/CMAPSS-Jet-Engine-Simulated-Data/ff5v-kuh6)
- **React Three Fiber** — Declarative 3D rendering for React
- **Recharts** — Composable React charting library
- **Framer Motion** — Production-ready animation library
- **Zustand** — Minimal state management for React
- **Next.js** — Full-stack React framework by Vercel
- **Tailwind CSS** — Utility-first CSS framework

---

<div align="center">

**Built with ❤️ for Mechanical Engineering + AI**

⭐ Star this repo if you find it useful!

</div>
