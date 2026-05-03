from pathlib import Path
from ultralytics import YOLO
import os

# Dynamically get project root (parent of finetune folder)
ROOT = Path(__file__).parent.parent
DATASET = (ROOT / 'finetune' /
           'dataset' / 'dataset.yaml')
BACKUP  = ROOT / 'finetune' / 'backup'

def validate(model_path, label):
    print(f"\n=== {label} ===")
    try:
        model = YOLO(str(model_path))
        results = model.val(
            data=str(DATASET),
            imgsz=640,
            batch=4,
            conf=0.15,  # Lowered from 0.25 for better detection
            iou=0.6,
            verbose=False,
            device='cpu'
        )
        map50 = float(results.box.map50)
        prec  = float(results.box.p.mean())
        rec   = float(results.box.r.mean())
        
        print(f"  mAP@50:    {map50*100:.1f}%")
        print(f"  Precision: {prec*100:.1f}%")
        print(f"  Recall:    {rec*100:.1f}%")
        return map50
    except Exception as e:
        print(f"  Error: {e}")
        return 0.0

if __name__ == '__main__':
    current = validate(
        ROOT / 'best.pt',
        "Current Model (best.pt)"
    )
    
    # Find latest backup
    if BACKUP.exists():
        pts = list(BACKUP.glob('*.pt'))
        if pts:
            latest = max(pts,
                key=os.path.getmtime)
            old = validate(
                latest,
                f"Previous ({latest.name})"
            )
            diff = (current - old) * 100
            print(f"\n=== Result ===")
            if diff > 0:
                print(f"  ✓ Improved by "
                      f"+{diff:.1f}%!")
            else:
                print(f"  Change: {diff:.1f}%")
