import os
from pathlib import Path

# Dynamically get project root (parent of finetune folder)
ROOT = Path(__file__).parent.parent
DATASET = (ROOT / 'finetune' / 'dataset' /
           'weapon_detection')

def remap_labels(labels_dir, old_id, new_id):
    labels_dir = Path(labels_dir)
    if not labels_dir.exists():
        print(f"NOT FOUND: {labels_dir}")
        return 0
    
    files = list(labels_dir.glob('*.txt'))
    count = 0
    for fpath in files:
        with open(fpath, 'r') as f:
            lines = f.readlines()
        
        new_lines = []
        changed = False
        for line in lines:
            parts = line.strip().split()
            if not parts:
                continue
            if parts[0] == str(old_id):
                parts[0] = str(new_id)
                changed = True
            new_lines.append(
                ' '.join(parts)
            )
        
        if changed:
            with open(fpath, 'w') as f:
                f.write('\n'.join(new_lines))
            count += 1
    
    print(f"Remapped {count}/{len(files)}"
          f" files in {labels_dir.name}")
    return count

print("Remapping labels...")
print("Class 0 (Rifle) → Class 2 (Rifle)")
print("(preserving 0=Knife, 1=Handgun)")

# Remap train labels
remap_labels(
    DATASET / 'train' / 'labels',
    old_id=0,
    new_id=2
)

# Remap val labels
remap_labels(
    DATASET / 'val' / 'labels',
    old_id=0,
    new_id=2
)

# Verify
print("\nVerifying remapped labels...")
try:
    sample = list(
        (DATASET/'train'/'labels').glob('*.txt')
    )[0]
    with open(sample) as f:
        content = f.read()
    print(f"Sample label content:\n{content[:200]}")
    print("\nLabel remapping complete!")
except IndexError:
    print("No .txt labels found to verify.")