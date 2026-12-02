# CropGuard — Limitations & Scope

1. **AI Model Availability**: Pre-trained PlantVillage model weights are not bundled in the repository. Users must either run the Python training & export scripts in `ml-training/` or load exported `model.json` + `.bin` files locally in the browser.
2. **Supported Disease Scope**: The configured PlantVillage class metadata covers 10 specific classes across Bell Pepper, Potato, and Tomato. Predictions on unsupported crops or non-leaf images may yield low-confidence or inaccurate results.
3. **Educational & Preliminary Nature**: AI predictions are not a substitute for professional plant pathology diagnosis.
4. **Rule-Based Agronomy**: Soil suitability, irrigation volume, fertilizer guidance, and growth simulation rely on configurable reference ranges and user-entered assumptions (e.g., default 25°C temperature) rather than live weather APIs or laboratory soil spectroscopy.
5. **Browser Storage Limits**: `localStorage` is typically capped at ~5–10 MB per origin; storing many high-frequency observation photos may eventually reach browser quota limits.
