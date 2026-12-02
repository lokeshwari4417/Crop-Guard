# CropGuard — Testing Report

## Automated Unit Tests (`npm test`)
Executed via Node.js built-in test runner (`node --test tests/*.test.js`):
- `validateImageFile`: Valid JPG/PNG/WebP acceptance, invalid MIME rejection, >10 MB rejection, null input rejection.
- `validateSoilInputs`: Boundary pH (`0`, `14`), negative value rejection, out-of-range pH rejection.
- `analyzeSoilSuitability`: High suitability scoring for optimal Tomato loamy soil, low-pH deficiency detection, optional organic carbon handling.
- `calculateIrrigationRequirements`: Hectare/m²/acre conversions, default 25°C baseline vs. custom temperature, drip vs. flood efficiency comparison, daily/weekly consistency.
- `validateIrrigationInputs`: Zero/negative area rejection, extreme temperature rejection.
- `generateFertilizerGuidance`: Low nitrogen detection, organic enrichment recommendations.
- `runGrowthSimulation`: Optimal vs. stressed vigor index comparison and stage timeline generation.
- `storageService`: Graceful fallback when `window.localStorage` is unavailable.

## Static & Build Verification
- **Color & Typography Audit**: Verified 0 blue-family classes (`blue`, `sky`, `cyan`, `indigo`, `navy`) and 0 tiny text classes (`text-[10px]`, `text-[11px]`) in `src/`.
- **AI Integrity Audit**: Verified 0 `Math.random()` calls in `src/services/` and `src/pages/`.
- **Production Build (`npm run build`)**: Verified clean Vite compilation into `dist/`.

## Manual / Browser QA Status
Automated Chrome DevTools browser inspection could not connect in this environment (`DevToolsActivePort` not enabled). Interactive browser verification (DOM clicks, PDF file download inspection, and live viewport checks) should be performed locally via `npm run preview`.
