import json
import numpy as np
import cv2


def get_labels():
    # Load classes from shared JSON file (compatible with Docker working dir and local launch)
    from pathlib import Path

    pkg_dir = Path(__file__).resolve().parent
    candidates = [
        pkg_dir.parents[1]
        / "classes.json",  # /app/classes.json when /app/scripts is package
        Path.cwd() / "classes.json",  # fallback to current working dir
        Path("/app/classes.json"),  # explicit path if one exists in container
    ]

    classes_path = next((p for p in candidates if p.exists()), None)
    if classes_path is None:
        raise FileNotFoundError(
            f"classes.json introuvable, essayé: {[str(p) for p in candidates]}"
        )

    with open(classes_path, "r", encoding="utf-8") as f:
        return json.load(f)


def draw_strokes(drawing, size=28, thickness=1):
    img = np.zeros((size, size), dtype=np.uint8)

    all_x = np.concatenate([np.array(stroke[0]) for stroke in drawing])
    all_y = np.concatenate([np.array(stroke[1]) for stroke in drawing])
    min_x, max_x = all_x.min(), all_x.max()
    min_y, max_y = all_y.min(), all_y.max()

    range_x = max_x - min_x + 1e-5
    range_y = max_y - min_y + 1e-5
    scale = (size - 2) / max(range_x, range_y)
    offset_x = (size - scale * range_x) / 2
    offset_y = (size - scale * range_y) / 2

    for stroke in drawing:
        x = ((np.array(stroke[0]) - min_x) * scale + offset_x).astype(np.int32)
        y = ((np.array(stroke[1]) - min_y) * scale + offset_y).astype(np.int32)

        for i in range(len(x) - 1):
            pt1 = (x[i], y[i])
            pt2 = (x[i + 1], y[i + 1])
            cv2.line(
                img, pt1, pt2, 1, thickness, lineType=cv2.LINE_8
            )  # Tracé en 1 pour la binarité

    img = (img * 255).astype(np.uint8)  # Conversion stricte en noir/blanc

    return img
