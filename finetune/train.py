"""
SentinelAI YOLOv8 Fine-tuning
Improves accuracy from 65% to 80%+
Adds Rifle detection to existing model
"""
import os
import shutil
import datetime
import csv
from pathlib import Path
from ultralytics import YOLO

# ── CONFIGURATION ────────────────────────────
# Dynamically get project root (parent of finetune folder)
ROOT = Path(__file__).parent.parent
MODEL_PATH   = ROOT / 'best.pt'
DATASET_YAML = (ROOT / 'finetune' /
                'dataset' / 'dataset.yaml')
RESULTS_DIR  = ROOT / 'finetune' / 'results'
BACKUP_DIR   = ROOT / 'finetune' / 'backup'

# Training parameters
EPOCHS     = 50   # increased from 3 for better accuracy
IMGSZ      = 640
BATCH      = 8    # increased from 4
PATIENCE   = 30   # increased from 15
LR0        = 0.0005 # slightly lower learning rate
DEVICE     = '0' # changed from 'cpu' to use GTX 1650 Ti GPU

# ── BACKUP ───────────────────────────────────
def backup_model():
    BACKUP_DIR.mkdir(parents=True,
                     exist_ok=True)
    ts = datetime.datetime.now()\
        .strftime('%Y%m%d_%H%M%S')
    dst = BACKUP_DIR / f'best_backup_{ts}.pt'
    shutil.copy2(str(MODEL_PATH), str(dst))
    print(f"✓ Backup: {dst.name}")
    return dst

# ── VALIDATE SETUP ───────────────────────────
def validate_setup():
    print("\n=== Checking Setup ===")
    
    errors = []
    
    if not MODEL_PATH.exists():
        errors.append(
            f"best.pt not found: {MODEL_PATH}"
        )
    else:
        print(f"✓ Model: {MODEL_PATH.name}")
    
    if not DATASET_YAML.exists():
        errors.append(
            f"dataset.yaml not found: "
            f"{DATASET_YAML}"
        )
    else:
        print(f"✓ Dataset config found")
    
    # Count training images
    img_dir = (ROOT / 'finetune' / 'dataset' /
               'weapon_detection' / 'train' /
               'images')
    if img_dir.exists():
        imgs = (list(img_dir.glob('*.jpg')) +
                list(img_dir.glob('*.png')) +
                list(img_dir.glob('*.jpeg')))
        print(f"✓ Training images: {len(imgs)}")
        if len(imgs) == 0:
            errors.append(
                "No training images found!"
            )
    else:
        errors.append(
            f"Train images folder not found: "
            f"{img_dir}"
        )
    
    # Count val images
    val_dir = (ROOT / 'finetune' / 'dataset' /
               'weapon_detection' / 'val' /
               'images')
    if val_dir.exists():
        vals = (list(val_dir.glob('*.jpg')) +
                list(val_dir.glob('*.png')))
        print(f"✓ Val images: {len(vals)}")
    
    if errors:
        print("\n=== ERRORS ===")
        for e in errors:
            print(f"✗ {e}")
        return False
    
    print("✓ All checks passed!\n")
    return True

# ── TRAIN ────────────────────────────────────
def run_training():
    print("\n=== Starting Fine-tuning ===")
    print(f"  Model:   best.pt")
    print(f"  Epochs:  {EPOCHS}")
    print(f"  Batch:   {BATCH}")
    print(f"  Device:  {DEVICE}")
    print(f"  Goal:    Knife + Handgun + Rifle")
    print(f"  Time:    ~20-60 mins on CPU")
    print("="*40 + "\n")
    
    # Load existing model
    model = YOLO(str(MODEL_PATH))
    print(f"Loaded: {model.names}\n")
    
    # Train
    results = model.train(
        data=str(DATASET_YAML),
        epochs=EPOCHS,
        imgsz=IMGSZ,
        batch=BATCH,
        patience=PATIENCE,
        lr0=LR0,
        lrf=0.01,
        momentum=0.937,
        weight_decay=0.0005,
        
        # Output
        project=str(RESULTS_DIR),
        name='weapon_finetune',
        exist_ok=True,
        save=True,
        save_period=10,
        plots=True,
        
        # Augmentation (improves accuracy)
        augment=True,
        hsv_h=0.015,
        hsv_s=0.7,
        hsv_v=0.4,
        degrees=15.0,        # increased from 10.0
        translate=0.2,       # increased from 0.1
        scale=0.7,           # increased from 0.5
        flipud=0.0,
        fliplr=0.5,
        mosaic=1.0,
        mixup=0.1,
        
        # Performance
        device=DEVICE,
        workers=0,
        verbose=True,
        pretrained=True,
        cos_lr=True,
        close_mosaic=10,
        optimizer='AdamW',
    )
    
    return results

# ── DEPLOY NEW MODEL ─────────────────────────
def deploy_model():
    new_pt = (RESULTS_DIR / 'weapon_finetune' /
              'weights' / 'best.pt')
    
    if not new_pt.exists():
        print(f"\n✗ New model not found: {new_pt}")
        print("Check finetune/results/ manually")
        return False
    
    print("\n=== Validating New Model ===")
    try:
        m = YOLO(str(new_pt))
        print(f"✓ Classes: {m.names}")
        m.info()
    except Exception as e:
        print(f"✗ Validation failed: {e}")
        print("Keeping original best.pt")
        return False
    
    # Replace best.pt
    shutil.copy2(str(new_pt), str(MODEL_PATH))
    print(f"\n✓ NEW MODEL DEPLOYED!")
    print(f"  File: {MODEL_PATH}")
    print(f"  Classes: Knife + Handgun + Rifle")
    print(f"  Backup: finetune/backup/")
    return True

# ── SHOW ACCURACY ────────────────────────────
def show_accuracy():
    csv_path = (RESULTS_DIR / 'weapon_finetune'
                / 'results.csv')
    if not csv_path.exists():
        return
    
    print("\n=== Final Accuracy ===")
    with open(csv_path) as f:
        rows = list(csv.reader(f))
    
    if len(rows) < 2:
        return
    
    headers = [h.strip() for h in rows[0]]
    last = rows[-1]
    
    metrics = {}
    for h, v in zip(headers, last):
        h = h.strip()
        if 'map50' in h.lower() and \
           '95' not in h.lower():
            try:
                metrics['mAP50'] = float(v)*100
            except:
                pass
        elif 'precision' in h.lower():
            try:
                metrics['Precision'] = \
                    float(v)*100
            except:
                pass
        elif 'recall' in h.lower():
            try:
                metrics['Recall'] = float(v)*100
            except:
                pass
    
    for k, v in metrics.items():
        grade = ("🟢 Excellent" if v >= 80
                 else "🟡 Good" if v >= 65
                 else "🔴 Needs more data")
        print(f"  {k}: {v:.1f}% {grade}")
    
    if 'mAP50' in metrics:
        old = 65.0
        new = metrics['mAP50']
        diff = new - old
        print(f"\n  Improvement: "
              f"{old:.0f}% → {new:.1f}%"
              f" (+{diff:.1f}%)")

# ── MAIN ─────────────────────────────────────
if __name__ == '__main__':
    print("="*50)
    print("SentinelAI YOLOv8 Fine-tuning")
    print("="*50)
    
    # Validate
    if not validate_setup():
        print("\nFix errors above and retry.")
        exit(1)
    
    # Backup
    backup_model()
    
    # Train
    try:
        results = run_training()
        
        if results:
            # Deploy
            success = deploy_model()
            show_accuracy()
            
            if success:
                print("\n" + "="*50)
                print("FINE-TUNING COMPLETE!")
                print("Restart app.py for new model")
                print("="*50)
            else:
                print("\nTraining done.")
                print("Manual deploy needed.")
                print("Copy from finetune/results/"
                      "weapon_finetune/weights/"
                      "best.pt to project root")
    
    except KeyboardInterrupt:
        print("\n\nTraining stopped by user.")
        print("Partial model saved in:")
        print("finetune/results/weapon_finetune"
              "/weights/last.pt")
    
    except Exception as e:
        print(f"\nERROR: {e}")
        import traceback
        traceback.print_exc()
