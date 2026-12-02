"""
CropGuard - Held-Out Test Set Evaluation & Confusion Matrix Generator
"""

import argparse
import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import seaborn as sns
import tensorflow as tf
from sklearn.metrics import classification_report, confusion_matrix

from train_model import build_dataset


def main():
    parser = argparse.ArgumentParser(description="Evaluate trained CropGuard model on held-out test split")
    parser.add_argument("--artifacts_dir", type=str, default="./artifacts")
    parser.add_argument("--batch_size", type=int, default=32)
    args = parser.parse_args()

    art_dir = Path(args.artifacts_dir)
    model = tf.keras.models.load_model(art_dir / "cropguard_mobilenetv2.keras")

    with open(art_dir / "class_indices.json", "r", encoding="utf-8") as f:
        class_map = json.load(f)
    class_names = [class_map[str(i)] for i in range(len(class_map))]

    with open(art_dir / "test_split.json", "r", encoding="utf-8") as f:
        test_data = json.load(f)

    test_ds = build_dataset(
        np.array(test_data["paths"]),
        np.array(test_data["labels"]),
        args.batch_size,
        training=False,
    )

    loss, acc = model.evaluate(test_ds)
    print(f"Test Loss: {loss:.4f} | Test Accuracy: {acc:.4f}")

    preds = model.predict(test_ds)
    y_pred = np.argmax(preds, axis=1)
    y_true = np.array(test_data["labels"])

    print("\nClassification Report:")
    print(classification_report(y_true, y_pred, target_names=class_names))

    cm = confusion_matrix(y_true, y_pred)
    plt.figure(figsize=(10, 8))
    sns.heatmap(cm, annot=True, fmt="d", cmap="Greens", xticklabels=class_names, yticklabels=class_names)
    plt.title("CropGuard Test Set Confusion Matrix")
    plt.ylabel("True Label")
    plt.xlabel("Predicted Label")
    plt.tight_layout()
    plt.savefig(art_dir / "confusion_matrix.png", dpi=150)
    plt.close()
    print(f"Saved confusion matrix to {art_dir / 'confusion_matrix.png'}")


if __name__ == "__main__":
    main()
