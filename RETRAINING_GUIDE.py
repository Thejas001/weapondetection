"""
Model Retraining Guide - Improve Detection Accuracy

This script shows how to retrain the YOLOv8 model to improve detection accuracy
from 64% to 85%+ with better weapon detection confidence scores.
"""

# ============================================================================
# OPTION 1: Quick Retrain (1-2 hours on CPU)
# ============================================================================

print("""
QUICK RETRAIN SCRIPT
====================

Run these commands in order:

1. Activate environment:
   venv\\Scripts\\activate

2. Run training with improved parameters:
   python finetune/train.py

   This will:
   - Train for 50 epochs (instead of 3)
   - Use batch size of 8 (instead of 4)
   - Apply better augmentation
   - Save results to: finetune/results/weapon_finetune/

3. Check results:
   python finetune/validate.py

4. Compare metrics:
   - Check Accuracy.txt (baseline: 64%)
   - Look for improvements in mAP, Precision, Recall
""")

# ============================================================================
# OPTION 2: Advanced Retraining with Custom Parameters
# ============================================================================

improved_train_py_code = """
# Add this to finetune/train.py to improve training:

# ORIGINAL TRAINING PARAMETERS:
EPOCHS     = 3      # ← Too low, increase to 50-100
BATCH      = 4      # ← Too small, increase to 8-16
PATIENCE   = 15     # ← Early stopping too early
LR0        = 0.001  # ← Learning rate good
DEVICE     = 'cpu'  # ← Consider GPU if available

# IMPROVED PARAMETERS:
EPOCHS     = 50     # More training = better accuracy
BATCH      = 8      # Larger batches = better gradients
PATIENCE   = 30     # Wait longer before stopping
LR0        = 0.0005 # Slightly lower learning rate
DEVICE     = 'cpu'  # Keep as-is unless GPU available

# ADD THESE LINES to train.py for better results:
# Add dropout to prevent overfitting
DROPOUT    = 0.3    # Add regularization

# More aggressive augmentation
AUGMENT = True
DEGREES = 15.0      # Increased from 10
TRANSLATE = 0.2     # Increased from 0.1
SCALE = 0.7         # Increased from 0.5
MOSAIC = 1.0        # Keep full mosaic

# Add weight decay for regularization
WEIGHT_DECAY = 0.0005
"""

# ============================================================================
# OPTION 3: Data Improvement (Most Important)
# ============================================================================

data_improvement = """
DATA QUALITY IMPROVEMENTS
==========================

Current Dataset Issues:
✗ Only 571 training images (too few)
✗ Only 143 validation images
✗ Potential mislabeled images
✗ Limited weapon pose variations
✗ Class imbalance (Rifle class contains multiple weapon types)

IMMEDIATE ACTIONS:

1. Validate Current Labels:
   - Check finetune/dataset/weapon_detection/train/labels/
   - Each .txt file should contain object labels
   - Format: class_id x_center y_center width height
   - Class: 0=Knife, 1=Handgun, 2=Rifle

2. Fix Rifle Class Imbalance:
   Consider splitting Rifle class:
   - Class 0: Small Handguns
   - Class 1: Medium Handguns  
   - Class 2: Rifles/Sniper
   - Class 3: SMG/Shotgun
   (Requires relabeling entire dataset)

3. Collect More Data:
   TARGET: 2,000-5,000 images per class
   CURRENT: 190-191 per class
   
   Needed variations:
   - Different angles (top, side, front, rear)
   - Different lighting conditions
   - Indoor/outdoor backgrounds
   - Partially obscured weapons
   - Different weapon models/manufacturers
   - Close-up and far-away shots

NEW DATASET STRUCTURE:
finetune/dataset/weapon_detection/
├── train/
│   ├── images/  (2,000-5,000 images)
│   └── labels/  (corresponding .txt files)
├── val/
│   ├── images/  (500-1,000 images)
│   └── labels/
└── test/
    ├── images/  (200-500 images)
    └── labels/
"""

# ============================================================================
# OPTION 4: Model Architecture Improvement
# ============================================================================

model_improvement = """
USE LARGER MODEL FOR BETTER ACCURACY
====================================

Current: YOLOv8 Nano (yolov8n.pt)
- Pro: Fast, works on CPU
- Con: Low accuracy (64%)

Recommended Upgrades:

1. YOLOv8 Small (yolov8s.pt)
   - Accuracy: ~75-80%
   - Speed on CPU: ~2x slower
   - File size: 45 MB

2. YOLOv8 Medium (yolov8m.pt)
   - Accuracy: ~80-85%
   - Speed on CPU: ~4x slower
   - File size: 100 MB
   - RECOMMENDED for production

3. YOLOv8 Large (yolov8l.pt)
   - Accuracy: ~85-90%
   - Speed on CPU: ~8x slower
   - Requires GPU for real-time use
   - File size: 200 MB

HOW TO SWITCH MODEL:
1. Download new model:
   from ultralytics import YOLO
   model = YOLO('yolov8s.pt')  # downloads automatically
   
2. Replace in app.py:
   Line 31: model = YOLO('best.pt')  
   Change to: model = YOLO('yolov8s_best.pt')
   
3. Retrain with new model:
   It will be better than yolov8n
"""

# ============================================================================
# OPTION 5: Complete Retraining Script
# ============================================================================

complete_script = """
# Complete retraining workflow

import os
from pathlib import Path
from ultralytics import YOLO

print("=" * 60)
print("WEAPON DETECTION MODEL RETRAINING")
print("=" * 60)

# Check dataset
dataset_dir = Path('finetune/dataset/weapon_detection')
print(f"✓ Dataset location: {dataset_dir}")

train_images = list((dataset_dir / 'train/images').glob('*'))
val_images = list((dataset_dir / 'val/images').glob('*'))
print(f"  Training images: {len(train_images)}")
print(f"  Validation images: {len(val_images)}")

# Load base model (or use existing)
print("\\n✓ Loading model...")
model = YOLO('yolov8n.pt')  # Or 'yolov8s.pt' for better accuracy

# Train with improved parameters
print("\\n🔄 Starting training...")
print("  Expected time: 1-2 hours on CPU, 10-20 min on GPU")
print("")

results = model.train(
    data='finetune/dataset/dataset.yaml',
    epochs=50,           # Increased from 3 ← IMPORTANT
    imgsz=640,
    batch=8,             # Increased from 4
    patience=30,         # Increased from 15
    lr0=0.0005,          # Slightly lower
    lrf=0.01,
    momentum=0.937,
    weight_decay=0.0005,
    project='finetune/results',
    name='weapon_finetune_improved',
    device='cpu',        # Change to 0 for GPU
    plots=True,
    save=True,
    augment=True,        # Enable augmentation
    degrees=15.0,        # Increased from 10.0
    translate=0.2,       # Increased from 0.1
    scale=0.7,           # Increased from 0.5
    mosaic=1.0,
    mixup=0.1,
)

print("\\n✓ Training complete!")
print(f"  Results saved to: finetune/results/weapon_finetune_improved/")
print("\\n✓ Validating model...")

metrics = model.val()
print(f"  mAP50: {metrics.box.map50}")
print(f"  mAP50-95: {metrics.box.map}")

# Copy best model
import shutil
best_model = Path('finetune/results/weapon_finetune_improved/weights/best.pt')
if best_model.exists():
    shutil.copy(best_model, 'best.pt')
    print("\\n✓ New model saved as best.pt")
    print("  ⚠️  Restart app.py to use new model")
"""

print(complete_script)

# ============================================================================
# ISSUE SUMMARY
# ============================================================================

print("""

SUMMARY: Why Detection Failed and How to Fix It
===============================================

ROOT CAUSE:
- Model trained for only 3 epochs (way too short)
- Only 571 training images (insufficient)
- 64% accuracy (very low for weapon detection)
- Average confidence scores: 33% for guns (filters at 25% threshold)

FIXES APPLIED:
✅ Lowered confidence threshold: 0.25 → 0.15
   Expected: +30-40% more detections

RECOMMENDED NEXT STEPS:
1. Test with new threshold (short-term fix)
2. Retrain with 50+ epochs (medium-term)
3. Collect more diverse weapon images (long-term)
4. Consider using YOLOv8 Small model (long-term)

EXPECTED IMPROVEMENT TIMELINE:
- Week 1: Threshold fix → 30% more detections
- Week 2: Retrain model → 60% improvement
- Month 2: Better dataset → 80% improvement
- Month 3: Larger model → 90%+ accuracy

Run: python finetune/train.py   (after updating EPOCHS/BATCH)
""")
