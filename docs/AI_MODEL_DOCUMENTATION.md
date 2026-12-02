# CropGuard — AI Model Documentation

## Architecture
- **Backbone**: MobileNetV2 pre-trained on ImageNet (`include_top=False`)
- **Classification Head**: `GlobalAveragePooling2D` → `Dropout(0.3)` → `Dense(10, activation='softmax')`
- **Input Shape**: `(1, 224, 224, 3)` float32 tensor normalized to `[-1, 1]`

## Supported Classes (`src/data/diseases.js`)
1. `Pepper__bell___Bacterial_spot`
2. `Pepper__bell___healthy`
3. `Potato___Early_blight`
4. `Potato___Late_blight`
5. `Potato___healthy`
6. `Tomato_Early_blight`
7. `Tomato_Late_blight`
8. `Tomato_Leaf_Mold`
9. `Tomato_Septoria_leaf_spot`
10. `Tomato_healthy`

## Training & Data Leakage Prevention (`ml-training/train_model.py`)
- Files are split into **70% train / 15% validation / 15% test** using `sklearn.model_selection.train_test_split(..., stratify=labels, random_state=42)` *before* dataset construction.
- Data augmentation (`RandomFlip`, `RandomRotation`, `RandomZoom`, `RandomContrast`) is applied strictly to the training split.
- `class_indices.json` and `test_split.json` are saved alongside `cropguard_mobilenetv2.keras`.

## Evaluation & Export
- `ml-training/evaluate_model.py` computes test loss, test accuracy, precision/recall/F1 (`classification_report`), and saves `confusion_matrix.png`.
- `ml-training/export_model.py` converts the Keras model to TensorFlow.js Layers format in `public/models/plant_disease/`.

## Current Workspace Status
Pre-trained weights are **not** bundled in `public/models/plant_disease/` because the PlantVillage dataset is not included in the repository. Until exported or loaded locally in the browser, `aiService.js` reports `unavailable` and prevents inference.
