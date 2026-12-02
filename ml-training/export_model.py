"""
CropGuard - Export Trained Keras Model to TensorFlow.js Browser Format
Outputs model.json, weight shards (.bin), and class_indices.json into public/models/plant_disease/
"""

import argparse
import shutil
from pathlib import Path

import tensorflow as tf
import tensorflowjs as tfjs


def main():
    parser = argparse.ArgumentParser(description="Convert trained Keras model to TensorFlow.js")
    parser.add_argument("--artifacts_dir", type=str, default="./artifacts")
    parser.add_argument("--tfjs_out", type=str, default="../public/models/plant_disease")
    args = parser.parse_args()

    art_dir = Path(args.artifacts_dir)
    out_dir = Path(args.tfjs_out)
    out_dir.mkdir(parents=True, exist_ok=True)

    model_path = art_dir / "cropguard_mobilenetv2.keras"
    if not model_path.exists():
        raise FileNotFoundError(f"Trained model not found at {model_path}. Run train_model.py first.")

    model = tf.keras.models.load_model(model_path)
    tfjs.converters.save_keras_model(model, str(out_dir))

    cls_src = art_dir / "class_indices.json"
    if cls_src.exists():
        shutil.copy(cls_src, out_dir / "class_indices.json")

    print(f"TensorFlow.js model exported successfully to {out_dir.resolve()}")


if __name__ == "__main__":
    main()
