# CropGuard — Module Documentation

## 1. Overview Dashboard (`src/pages/Dashboard.jsx`)
Displays live KPI counters (`AnimatedCounter`), real-data Recharts visualizations (Crop Health Distribution, Disease Distribution, Crop Activity Breakdown), recent activity feed, daily agronomic tip, and quick module navigation cards.

## 2. AI Leaf Disease Detection (`src/pages/DiseaseDetection.jsx`)
Accepts JPG, JPEG, PNG, and WebP images (max 10 MB) via drag-and-drop or file browser. Runs `aiService.predictLeafImage()`, displays crop, disease, healthy/affected status, confidence %, top-3 alternatives, symptoms, prevention, next steps, and safety disclaimer. Supports loading local TF.js `model.json` + `.bin` files.

## 3. Plant Health Classification (`src/pages/PlantHealth.jsx`)
Shares `aiService` inference to classify foliage as Healthy or Disease-Affected, clearly separating AI model output from general plant-care guidance.

## 4. Crop Information Center (`src/pages/CropInformation.jsx`)
Offline reference library (`src/data/crops.js`) for 12 crops with search, category filters, previous/next navigation, climate/pH/water/duration cards, common diseases, and care instructions.

## 5. Soil Suitability Analyzer (`src/pages/SoilAnalyzer.jsx`)
Validates pH (`0–14`), N, P, K, soil type, and optional organic carbon. Computes a weighted rule-based suitability score (`0–100`) and renders a Recharts comparison bar chart.

## 6. Smart Irrigation Calculator (`src/pages/IrrigationCalculator.jsx`)
Computes net and gross daily/weekly water demand (liters and m³), recommended irrigation intervals, and area conversions (acres, hectares, m²) using crop `Kc` base values, growth stage, soil retention, irrigation efficiency, and optional temperature assumptions.

## 7. Fertilizer & Nutrient Guidance (`src/pages/FertilizerGuidance.jsx`)
Evaluates N, P, and K against crop reference ranges, highlights deficiencies, and recommends organic soil amendments (compost, vermicompost, green manure, PSB) without inventing unsafe chemical dosages.

## 8. Crop Growth Simulator (`src/pages/GrowthSimulator.jsx`)
Models 6 growth stages (Germination to Maturity) across configurable watering, nutrient, and duration parameters, with a Recharts area chart and balanced-baseline scenario comparison.

## 9. Crop Monitoring & Comparison (`src/pages/CropMonitoring.jsx`)
Provides `localStorage`-backed observation CRUD with compressed image thumbnails (`createCompressedThumbnail`), optional AI check attachment, confirmation-guarded deletion, and side-by-side comparison.

## 10. Farm Analytics (`src/pages/FarmAnalytics.jsx`)
Filters genuine local activity by date range (`All Time`, `Last 7 Days`, `Last 30 Days`) and crop, rendering Pie, Bar, and Line charts.

## 11. Smart Farm Report Generator (`src/pages/Reports.jsx`)
Allows users to toggle which modules to include and exports a formatted PDF via `jsPDF` and `jspdf-autotable`.

## 12. Settings (`src/pages/Settings.jsx`)
Manages farm/plot name, default area unit, notification preferences, and confirmation-guarded clearing of observations, analysis history, or preferences.
