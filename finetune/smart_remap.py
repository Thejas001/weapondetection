from pathlib import Path

# Dynamically get project root
ROOT = Path(__file__).parent.parent
DATASET = ROOT / 'finetune' / 'dataset' / 'weapon_detection'

counts = {0: 0, 1: 0, 2: 0}
files_changed = 0

for split in ['train', 'val']:
    labels_dir = DATASET / split / 'labels'
    for txt in labels_dir.glob("*.txt"):
        name = txt.name.lower()
        if "knife" in name or "sword" in name:
            new_id = 0
        elif "handgun" in name:
            new_id = 1
        else:
            new_id = 2  # rifle, smg, shotgun, etc.
            
        with open(txt, "r") as f:
            lines = f.readlines()
            
        new_lines = []
        for line in lines:
            parts = line.strip().split()
            if parts:
                parts[0] = str(new_id)
                new_lines.append(" ".join(parts))
                counts[new_id] += 1
                
        with open(txt, "w") as f:
            f.write("\n".join(new_lines))
        files_changed += 1

print(f"Smart remap complete!")
print(f"Files processed: {files_changed}")
print(f"Total boxes by class:")
print(f"  Class 0 (Knife/Sword): {counts[0]}")
print(f"  Class 1 (Handgun):     {counts[1]}")
print(f"  Class 2 (Rifle/Other): {counts[2]}")
