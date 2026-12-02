# CropGuard — System Architecture

## High-Level Client-Side Architecture

```mermaid
flowchart TD
    User["Farmer / Agronomist Browser"] --> UI["React 19 + Vite SPA (MainLayout & 12 Lazy Pages)"]
    UI --> Ctx["AppContext State Manager"]
    Ctx --> Storage["storageService.js (localStorage)"]
    Ctx --> AI["aiService.js (@tensorflow/tfjs)"]
    UI --> Img["imageService.js (HTML5 Canvas)"]
    UI --> Calc["Agronomic Rule Engines (src/utils/)"]
    UI --> PDF["reportService.js (jsPDF + AutoTable)"]
    AI --> Model["/models/plant_disease/model.json + .bin"]
```

## Layer Breakdown
- **Presentation Layer (`src/pages/`, `src/components/`)**: Lazy-loaded React pages wrapped in an `ErrorBoundary` and `MainLayout` (collapsible `Sidebar`, `Topbar` with quick module search, `ToastContainer`).
- **State & Persistence Layer (`src/context/AppContext.jsx`, `src/services/storageService.js`)**: Centralized state synced to `localStorage` keys (`cropguard_*_v1`) with storage-availability and quota-exceeded guards.
- **AI Inference Layer (`src/services/aiService.js`, `src/services/imageService.js`)**: Loads TensorFlow.js Layers models from `/models/plant_disease/model.json` or user-selected local files, resizes images to `224×224`, normalizes pixels to `[-1, 1]`, and disposes tensors via `tf.tidy()`.
- **Domain & Calculation Layer (`src/data/`, `src/utils/`)**: Pure JavaScript modules for validation, soil suitability scoring, irrigation water budgeting, fertilizer deficiency checks, and 6-stage crop growth simulation.
- **Reporting Layer (`src/services/reportService.js`)**: Generates multi-table A4 PDF reports with automatic pagination and disclaimers.
