#!/usr/bin/env python3
"""
Diagnostic script to test YOLOv8 model detection on sample images
Analyzes why weapons are not being detected
"""
import cv2
from ultralytics import YOLO
from pathlib import Path
import json

print("="*60)
print("WEAPON DETECTION DIAGNOSTIC TEST")
print("="*60)

# Load model
model = YOLO('best.pt')
print(f"\n✓ Model loaded: best.pt")
print(f"✓ Classes: {model.names}")

# Test on validation images
val_dir = Path('finetune/dataset/weapon_detection/val/images')
test_images = list(val_dir.glob('Handgun*.jpeg'))[:3]

print(f"\n{'='*60}")
print("TESTING ON HANDGUN IMAGES")
print(f"{'='*60}")

results_data = []

for img_path in test_images:
    print(f"\n📷 Testing: {img_path.name}")
    
    # Test with different confidence thresholds
    thresholds = [0.1, 0.25, 0.5, 0.75]
    
    for conf_threshold in thresholds:
        results = model(
            str(img_path),
            conf=conf_threshold,
            iou=0.45,
            verbose=False
        )
        
        detections = results[0].boxes
        num_detections = len(detections)
        
        print(f"  conf={conf_threshold:.2f}: {num_detections} detections", end="")
        
        if num_detections > 0:
            for box in detections:
                conf = float(box.conf.item())
                class_id = int(box.cls.item())
                class_name = model.names[class_id]
                print(f" → {class_name} ({conf:.2%})", end="")
        print()
        
        # Store results
        if num_detections > 0:
            for box in detections:
                results_data.append({
                    'file': img_path.name,
                    'confidence': float(box.conf.item()),
                    'class': model.names[int(box.cls.item())],
                    'threshold': conf_threshold
                })

# Summary
print(f"\n{'='*60}")
print("ANALYSIS SUMMARY")
print(f"{'='*60}")

if results_data:
    print(f"\n✓ Total detections found: {len(results_data)}")
    
    by_class = {}
    for det in results_data:
        class_name = det['class']
        if class_name not in by_class:
            by_class[class_name] = []
        by_class[class_name].append(det['confidence'])
    
    for class_name, confs in by_class.items():
        avg_conf = sum(confs) / len(confs)
        min_conf = min(confs)
        max_conf = max(confs)
        print(f"\n  {class_name}:")
        print(f"    - Count: {len(confs)}")
        print(f"    - Avg Confidence: {avg_conf:.2%}")
        print(f"    - Range: {min_conf:.2%} - {max_conf:.2%}")
else:
    print("\n✗ NO DETECTIONS FOUND!")
    print("\nPossible causes:")
    print("  1. Model was not trained on these specific weapon variations")
    print("  2. Image quality/resolution too low")
    print("  3. Weapon partially obscured or at unusual angle")
    print("  4. Model accuracy too low (current: 64%)")
    print("  5. Class mapping issues")

print(f"\n{'='*60}")
print("RECOMMENDATIONS")
print(f"{'='*60}")
print("\n1. Lower confidence threshold in app.py from 0.25 to 0.1-0.15")
print("2. Retrain model with more weapon images and variations")
print("3. Check if image preprocessing is causing issues")
print("4. Validate dataset labels are correct")
print("5. Test with different weapon angles and lighting")

print()
