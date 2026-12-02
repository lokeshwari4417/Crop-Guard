# CropGuard — PlantVillage AI Model Training Pipeline

This folder contains the reproducible Python training, evaluation, and TensorFlow.js export pipeline for CropGuard's browser-based leaf disease classifier.

## 1. Dataset Preparation

Download the **PlantVillage** dataset (e.g., from Kaggle or Mendeley Data) and extract the class folders into a directory such as `ml-training/dataset/`.

Recommended 10-class subset matching `src/data/diseases.js`:
- `Pepper__bell___Bacterial_spot`
- `Pepper__bell___healthy`
- `Potato___Early_blight`
- `Potato___Late_blight`
- `Potato___healthy`
- `Tomato_Early_blight`
- `Tomato_Late_blight`
- `Tomato_Leaf_Mold`
- `Tomato_Septoria_leaf_spot`
- `Tomato_healthy`

## 2. Install Python Dependencies

```bash
cd ml-training
python -m venv venv
# Windows: venv\Scripts\activate
# Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
```

## 3. Train & Evaluate

```bash
python train_model.py --data_dir ./dataset --output_dir ./artifacts --epochs 12 --batch_size 32
python evaluate_model.py --artifacts_dir ./artifacts
```

This performs a stratified 70/15/15 split before preprocessing to prevent data leakage, trains MobileNetV2 with transfer learning + fine-tuning, and saves `training_curves.png` and `confusion_matrix.png`.

## 4. Export to TensorFlow.js for Browser Inference

```bash
python export_model.py --artifacts_dir ./artifacts --tfjs_out ../public/models/plant_disease
```

Once `public/models/plant_disease/model.json`, weight `.bin` shards, and `class_indices.json` are generated, CropGuard will automatically load the model locally in the browser!
