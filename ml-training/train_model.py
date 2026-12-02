"""
CropGuard - PlantVillage Transfer Learning Training Script (MobileNetV2)
Prevents data leakage by performing a deterministic stratified file-level split
before creating TensorFlow datasets and applying training-only augmentation.
"""

import argparse
import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import tensorflow as tf
from sklearn.model_selection import train_test_split

IMG_SIZE = (224, 224)
AUTOTUNE = tf.data.AUTOTUNE
VALID_EXTS = {".jpg", ".jpeg", ".png", ".webp"}


def collect_dataset_files(data_dir: Path):
    class_dirs = sorted([d for d in data_dir.iterdir() if d.is_dir()])
    if not class_dirs:
        raise ValueError(f"No class subdirectories found in {data_dir}")

    file_paths = []
    labels = []
    class_names = [d.name for d in class_dirs]

    for idx, class_dir in enumerate(class_dirs):
        images = [p for p in class_dir.rglob("*") if p.suffix.lower() in VALID_EXTS]
        for img_path in images:
            file_paths.append(str(img_path))
            labels.append(idx)

    return np.array(file_paths), np.array(labels), class_names


def decode_and_resize(path, label):
    img_bytes = tf.io.read_file(path)
    img = tf.image.decode_image(img_bytes, channels=3, expand_animations=False)
    img = tf.image.resize(img, IMG_SIZE)
    img = tf.keras.applications.mobilenet_v2.preprocess_input(img)
    return img, label


def build_dataset(paths, labels, batch_size: int, training: bool = False):
    ds = tf.data.Dataset.from_tensor_slices((paths, labels))
    if training:
        ds = ds.shuffle(buffer_size=min(len(paths), 4096), seed=42, reshuffle_each_iteration=True)
    ds = ds.map(decode_and_resize, num_parallel_calls=AUTOTUNE)

    if training:
        aug = tf.keras.Sequential([
            tf.keras.layers.RandomFlip("horizontal_and_vertical"),
            tf.keras.layers.RandomRotation(0.15),
            tf.keras.layers.RandomZoom(0.12),
            tf.keras.layers.RandomContrast(0.1),
        ])
        ds = ds.map(lambda x, y: (aug(x, training=True), y), num_parallel_calls=AUTOTUNE)

    return ds.batch(batch_size).prefetch(AUTOTUNE)


def build_model(num_classes: int):
    base_model = tf.keras.applications.MobileNetV2(
        input_shape=(*IMG_SIZE, 3),
        include_top=False,
        weights="imagenet",
    )
    base_model.trainable = False

    inputs = tf.keras.Input(shape=(*IMG_SIZE, 3))
    x = base_model(inputs, training=False)
    x = tf.keras.layers.GlobalAveragePooling2D()(x)
    x = tf.keras.layers.Dropout(0.3)(x)
    outputs = tf.keras.layers.Dense(num_classes, activation="softmax")(x)

    model = tf.keras.Model(inputs, outputs)
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model, base_model


def save_training_curves(history, out_path: Path):
    fig, axes = plt.subplots(1, 2, figsize=(12, 4.5))
    axes[0].plot(history.history["accuracy"], label="Train Acc")
    axes[0].plot(history.history["val_accuracy"], label="Val Acc")
    axes[0].set_title("Model Accuracy")
    axes[0].set_xlabel("Epoch")
    axes[0].legend()

    axes[1].plot(history.history["loss"], label="Train Loss")
    axes[1].plot(history.history["val_loss"], label="Val Loss")
    axes[1].set_title("Model Loss")
    axes[1].set_xlabel("Epoch")
    axes[1].legend()

    plt.tight_layout()
    plt.savefig(out_path, dpi=150)
    plt.close(fig)


def main():
    parser = argparse.ArgumentParser(description="Train CropGuard PlantVillage classifier")
    parser.add_argument("--data_dir", type=str, required=True, help="Path to PlantVillage class folders")
    parser.add_argument("--output_dir", type=str, default="./artifacts", help="Directory for saved model & metadata")
    parser.add_argument("--epochs", type=int, default=12)
    parser.add_argument("--batch_size", type=int, default=32)
    args = parser.parse_args()

    data_dir = Path(args.data_dir)
    out_dir = Path(args.output_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    paths, labels, class_names = collect_dataset_files(data_dir)
    print(f"Found {len(paths)} images across {len(class_names)} classes.")

    # Stratified split: 70% train, 15% val, 15% test (prevents data leakage)
    x_train, x_temp, y_train, y_temp = train_test_split(
        paths, labels, test_size=0.30, stratify=labels, random_state=42
    )
    x_val, x_test, y_val, y_test = train_test_split(
        x_temp, y_temp, test_size=0.50, stratify=y_temp, random_state=42
    )

    # Persist split manifest & class index mapping
    with open(out_dir / "class_indices.json", "w", encoding="utf-8") as f:
        json.dump({str(i): name for i, name in enumerate(class_names)}, f, indent=2)

    with open(out_dir / "test_split.json", "w", encoding="utf-8") as f:
        json.dump({"paths": x_test.tolist(), "labels": y_test.tolist()}, f)

    train_ds = build_dataset(x_train, y_train, args.batch_size, training=True)
    val_ds = build_dataset(x_val, y_val, args.batch_size, training=False)

    model, base_model = build_model(len(class_names))
    callbacks = [
        tf.keras.callbacks.EarlyStopping(monitor="val_loss", patience=3, restore_best_weights=True),
        tf.keras.callbacks.ModelCheckpoint(
            filepath=str(out_dir / "cropguard_mobilenetv2.keras"),
            monitor="val_accuracy",
            save_best_only=True,
        ),
    ]

    history = model.fit(train_ds, validation_data=val_ds, epochs=args.epochs, callbacks=callbacks)

    # Optional fine-tuning of top MobileNetV2 layers
    base_model.trainable = True
    for layer in base_model.layers[:-30]:
        layer.trainable = False
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-4),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    model.fit(train_ds, validation_data=val_ds, epochs=4, callbacks=callbacks)

    save_training_curves(history, out_dir / "training_curves.png")
    print(f"Training complete. Artifacts saved to {out_dir}")


if __name__ == "__main__":
    main()
