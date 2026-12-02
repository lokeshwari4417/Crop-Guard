# CropGuard — AI-Powered Intelligent Crop Health Monitoring & Agricultural Decision Support System

## 1. Project Overview

**CropGuard** is a 100% client-side, browser-based intelligent agriculture platform built with React, Vite, Tailwind CSS, Recharts, jsPDF, and TensorFlow.js. It combines in-browser computer vision for crop leaf disease screening with transparent, rule-based agronomic calculators, an offline crop knowledge base, local observation tracking, farm analytics, and downloadable PDF reporting—operating without external databases, paid APIs, authentication, or backend servers.

---

## 2. Problem Statement

Smallholder farmers, agricultural students, and field advisors often lack immediate access to unified, privacy-preserving tools for preliminary leaf disease screening, soil suitability evaluation, irrigation planning, and structured record-keeping—especially in low-connectivity environments or without paid cloud subscriptions.

---

## 3. Objectives

- Provide **in-browser AI leaf disease screening** using TensorFlow.js without uploading user images to external servers.
- Deliver **transparent, rule-based decision support** for soil suitability, irrigation water budgeting, and nutrient guidance.
- Offer an **offline 12-crop agronomic reference library** and an **educational crop growth simulator**.
- Persist field observations and analysis logs locally in the browser using `localStorage` with graceful fallback.
- Generate **structured, printable PDF farm reports** directly in the browser.

---

## 4. Key Features

- **Zero-Backend Architecture**: Runs entirely in the browser; no database, login, or paid API keys required.
- **Genuine TensorFlow.js Inference**: Uses MobileNetV2 transfer learning exported to TensorFlow.js format; explicitly reports uninitialized state rather than simulating predictions.
- **Botanical Light UI**: High-clarity light theme (`#FFFFFF`, `#F6F8F2`, `#F3F5EA`, `#E4EFE3`, `#24845B`, `#204C35`) with responsive desktop, tablet, and mobile layouts.
- **Local Privacy & Cleanup**: Images are processed locally via HTML5 Canvas and TensorFlow tensors are disposed via `tf.tidy()`.
- **Exportable PDF Reports**: Multi-section PDF summaries with tables, timestamps, disclaimers, and pagination.

---

## 5. Application Modules

| # | Module | Route | Description |
| :--- | :--- | :--- | :--- |
| 1 | **Overview Dashboard** | `/` | KPI summary cards, real-data health/disease/crop charts, daily agronomic tip, recent activity, and quick module navigation. |
| 2 | **AI Disease Detection** | `/disease-detection` | Drag-and-drop leaf upload, TensorFlow.js inference, confidence score, top-3 alternatives, symptoms, prevention, and local model file loader. |
| 3 | **Plant Health** | `/plant-health` | Healthy vs. disease-affected foliage classification using the shared TensorFlow.js model, separated from general care advice. |
| 4 | **Crop Information** | `/crops` | Searchable, category-filterable offline library covering 12 crops (Rice, Wheat, Maize, Tomato, Potato, Onion, Cotton, Groundnut, Sugarcane, Banana, Chilli, Brinjal). |
| 5 | **Soil Analyzer** | `/soil-analyzer` | Rule-based pH, N, P, K, organic carbon, and soil-texture suitability scoring with comparison bar chart. |
| 6 | **Irrigation Calculator** | `/irrigation` | Daily & weekly water volume estimates, acres/hectares/m² conversions, efficiency factors, and formula breakdown. |
| 7 | **Fertilizer Guidance** | `/fertilizer` | Rule-based NPK deficiency analysis against crop reference ranges with organic enrichment options. |
| 8 | **Growth Simulator** | `/growth-simulator` | Interactive 6-stage educational simulation comparing current watering/nutrient scenarios against a balanced baseline. |
| 9 | **Crop Monitoring** | `/monitoring` | Create, edit, delete, and compare dated crop observations with compressed image thumbnails in `localStorage`. |
| 10 | **Farm Analytics** | `/analytics` | Date-range and crop-filtered Pie, Bar, and Line visualizations of genuine local application activity. |
| 11 | **PDF Reports** | `/reports` | Selectable-section PDF report generation and download via `jsPDF` and `jspdf-autotable`. |
| 12 | **Settings** | `/settings` | Farm/plot metadata, default area unit, notification preferences, and confirmation-guarded local data clearing. |

---

## 6. AI / ML Architecture

- **Base Architecture**: MobileNetV2 (`include_top=False`, ImageNet weights) + `GlobalAveragePooling2D` + `Dropout(0.3)` + `Dense(num_classes, softmax)`.
- **Input Specification**: `224 × 224 × 3` RGB images normalized to `[-1, 1]` (`pixel / 127.5 - 1.0`).
- **Browser Runtime**: `@tensorflow/tfjs` via `tf.loadLayersModel()`, wrapped in `tf.tidy()` for automatic tensor memory disposal.
- **Safety Threshold**: Predictions with top probability `< 0.40` (40%) are flagged as low-confidence/uncertain.

---

## 7. Dataset Information

The training pipeline is designed for the **PlantVillage** leaf disease dataset (10 supported classes configured in `src/data/diseases.js`):
- `Pepper__bell___Bacterial_spot`, `Pepper__bell___healthy`
- `Potato___Early_blight`, `Potato___Late_blight`, `Potato___healthy`
- `Tomato_Early_blight`, `Tomato_Late_blight`, `Tomato_Leaf_Mold`, `Tomato_Septoria_leaf_spot`, `Tomato_healthy`

*Note: The PlantVillage image dataset is not bundled in this repository.*

---

## 8. Model Training Instructions

See [ml-training/README.md](./ml-training/README.md) for full details:

```bash
cd ml-training
python -m venv venv
# Activate venv, then:
pip install -r requirements.txt
python train_model.py --data_dir ./dataset --output_dir ./artifacts --epochs 12 --batch_size 32
python evaluate_model.py --artifacts_dir ./artifacts
python export_model.py --artifacts_dir ./artifacts --tfjs_out ../public/models/plant_disease
```

---

## 9. Technology Stack

- **Frontend**: React 19, Vite 6, React Router DOM 7
- **Styling & Motion**: Tailwind CSS 4, Framer Motion 12, Lucide React
- **AI / ML**: TensorFlow.js (`@tensorflow/tfjs` 4.x)
- **Visualization**: Recharts 2.x
- **PDF Generation**: jsPDF + jsPDF AutoTable
- **Testing**: Node.js built-in test runner (`node --test`)

---

## 10. System Architecture

```text
Browser Client (100% Client-Side SPA)
 ├── React UI & Router (12 Lazy-Loaded Pages)
 ├── AppContext State + LocalStorage Persistence (storageService.js)
 ├── Agronomic Rule Engines (soil, irrigation, fertilizer, growthSimulation)
 ├── Image Preprocessing (HTML5 Canvas -> imageService.js)
 ├── TensorFlow.js Inference Engine (aiService.js -> /models/plant_disease/model.json)
 └── PDF Report Builder (reportService.js -> jsPDF + AutoTable)
```

---

## 11. Project Folder Structure

```text
CropGuard/
├── public/
│   ├── favicon.svg
│   └── models/plant_disease/     # Place exported TF.js model.json + .bin shards here
├── src/
│   ├── components/
│   │   ├── common/               # AnimatedCounter, BotanicalHeroGraphic, ConfirmDialog, ErrorBoundary, ImageDropzone, ToastContainer
│   │   └── layout/               # MainLayout, Sidebar, Topbar, navItems
│   ├── context/AppContext.jsx
│   ├── data/                     # crops.js, diseases.js, soilRequirements.js, irrigationData.js
│   ├── pages/                    # 12 route pages
│   ├── services/                 # aiService.js, imageService.js, reportService.js, storageService.js
│   ├── styles/index.css
│   ├── utils/                    # soilCalculations.js, irrigationCalculations.js, fertilizerCalculations.js, growthSimulation.js, validators.js
│   ├── App.jsx
│   └── main.jsx
├── ml-training/                  # Python training, evaluation, and TF.js export scripts
├── docs/                         # Detailed engineering & project documentation
├── tests/                        # Automated unit tests
├── vercel.json                   # SPA rewrite configuration for Vercel
└── vite.config.js
```

---

## 12. Installation & Local Development

```bash
git clone <your-repository-url>
cd CropGuard
npm install
npm run dev
```

Run unit tests:

```bash
npm test
```

---

## 13. Model Setup Instructions

1. Train and export the PlantVillage model using `ml-training/` into `public/models/plant_disease/` (`model.json`, `.bin` shards, and `class_indices.json`), **OR**
2. Open **AI Disease Detection** in the running web app and click **Load Local TF.js Model** to select your exported `model.json` and `.bin` files directly from disk.

---

## 14. Production Build

```bash
npm run build
npm run preview
```

The production bundle is output to `dist/`.

---

## 15. Vercel Deployment Instructions

1. Push the repository to GitHub (ensure `node_modules/` and `ml-training/dataset/` are excluded via `.gitignore`).
2. Import the repository in [Vercel](https://vercel.com/).
3. Framework Preset: **Vite** | Build Command: `npm run build` | Output Directory: `dist`.
4. `vercel.json` is preconfigured with SPA rewrites so all React Router paths resolve to `/index.html`.

---

## 16. Screenshots

*No fabricated screenshots are included. Run `npm run dev` locally to capture live screenshots from your environment for project reports or presentations.*

---

## 17. Limitations

- Pre-trained PlantVillage model weights are not bundled in the repository due to dataset/model size; users must run the training/export script or load local TF.js model files.
- Soil, irrigation, fertilizer, and growth simulation modules use transparent rule-based reference formulas rather than live weather APIs or laboratory soil telemetry.
- LocalStorage capacity is browser-limited (~5–10 MB depending on browser); observation photos are compressed to thumbnails before saving.

---

## 18. Future Enhancements

- Multilingual interface support for regional farming communities.
- Progressive Web App (PWA) service worker caching for full offline installation.
- Expanded PlantVillage and regional crop disease class coverage.

---

## 19. Disclaimer

**CropGuard provides AI-assisted educational predictions and rule-based agronomic estimates. Results are not a substitute for professional agricultural diagnosis, certified laboratory soil testing, or local agricultural extension officer advice.**
