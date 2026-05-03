"""
SentinelAI YOLOv8 Fine-tuning Script
Improves model to detect Knife, Handgun AND Rifle
"""
import os
import shutil
from pathlib import Path
from ultralytics import YOLO
import datetime

# ── PATHS ────────────────────────────────────
ROOT = Path(__file__).parent.parent
MODEL = ROOT / 'best.pt'
DATASET = Path(__file__).parent / \
    'dataset' / 'dataset.yaml'
RESULTS = Path(__file__).parent / 'results'
BACKUP = Path(__file__).parent / 'backup'

# ── BACKUP OLD MODEL ─────────────────────────
def backup():
    BACKUP.mkdir(exist_ok=True)
    ts = datetime.datetime.now()\
        .strftime('%Y%m%d_%H%M%S')
    dst = BACKUP / f'best_backup_{ts}.pt'
    shutil.copy2(str(MODEL), str(dst))
    print(f"✓ Backup saved: {dst}")
    return dst

# ── TRAIN ────────────────────────────────────
def train():
    print("\n" + "="*50)
    print("SentinelAI YOLOv8 Fine-tuning")
    print("="*50)
    print(f"Base model: {MODEL}")
    print(f"Dataset: {DATASET}")
    print(f"New classes: Knife, Handgun, Rifle")
    print("="*50 + "\n")

    # Verify files exist
    if not MODEL.exists():
        print("ERROR: best.pt not found!")
        return
    if not DATASET.exists():
        print("ERROR: dataset.yaml not found!")
        print(f"Expected: {DATASET}")
        return

    # Backup existing model
    backup()

    # Load model
    print("Loading existing model...")
    model = YOLO(str(MODEL))
    print(f"Current classes: {model.names}")

    # Start training
    print("\nStarting fine-tuning...")
    print("This will take 20-60 minutes on CPU\n")

    results = model.train(
        data=str(DATASET),
        epochs=50,
        imgsz=640,
        batch=8,
        patience=15,
        lr0=0.001,
        lrf=0.01,
        momentum=0.937,
        weight_decay=0.0005,

        # Save settings
        project=str(RESULTS),
        name='weapon_finetune',
        exist_ok=True,
        save=True,
        save_period=10,
        plots=True,

        # Augmentation
        augment=True,
        hsv_h=0.015,
        hsv_s=0.7,
        hsv_v=0.4,
        degrees=10.0,
        translate=0.1,
        scale=0.5,
        fliplr=0.5,
        mosaic=1.0,

        # Device
        device='cpu',
        workers=2,
        verbose=True,
        pretrained=True,
        cos_lr=True,
    )

    return results

# ── DEPLOY ───────────────────────────────────
def deploy():
    new_model = RESULTS / \
        'weapon_finetune' / 'weights' / 'best.pt'

    if not new_model.exists():
        print(f"\nERROR: New model not found!")
        print(f"Expected: {new_model}")
        return False

    print("\n=== Validating New Model ===")
    try:
        test = YOLO(str(new_model))
        print(f"New model classes: {test.names}")
        print("✓ New model is valid!")
    except Exception as e:
        print(f"ERROR: {e}")
        return False

    # Replace best.pt
    shutil.copy2(str(new_model), str(MODEL))
    print(f"\n✓ NEW MODEL DEPLOYED!")
    print(f"  Location: {MODEL}")
    print(f"  Now detects: Knife, Handgun, Rifle")
    print(f"\n  Restart python app.py to use it!")
    return True

# ── RESULTS ──────────────────────────────────
def show_results():
    csv = RESULTS / 'weapon_finetune' / \
        'results.csv'
    if not csv.exists():
        return

    import csv as csv_module
    print("\n=== Training Results ===")
    with open(csv) as f:
        rows = list(csv_module.reader(f))
    if len(rows) > 1:
        headers = [h.strip() for h in rows[0]]
        last = rows[-1]
        for h, v in zip(headers, last):
            if any(k in h.lower() for k in
                ['map', 'precision',
                 'recall']):
                try:
                    pct = float(v) * 100
                    print(f"  {h.strip()}: "
                          f"{pct:.1f}%")
                except:
                    pass

# ── MAIN ─────────────────────────────────────
if __name__ == '__main__':
    try:
        results = train()
        if results:
            success = deploy()
            show_results()
            if success:
                print("\n" + "="*50)
                print("FINE-TUNING COMPLETE!")
                print("New model: Knife + Handgun + Rifle")
                print("Restart app.py to use new model")
                print("="*50)
    except KeyboardInterrupt:
        print("\nTraining stopped. Partial results saved.")
    except Exception as e:
        print(f"\nERROR: {e}")
        import traceback
        traceback.print_exc()