"""Crop documented screenshots for the editable presentation layout."""
import json
import sys
from collections import Counter
from pathlib import Path

from PIL import Image

from common import ROOT, rows

output = Path(sys.argv[1])
output.mkdir(parents=True, exist_ok=True)
tests = rows("docs/tests.csv")
counts = Counter(row["result"] for row in tests)
(output / "stats.json").write_text(json.dumps({"count": len(tests), **counts}), encoding="utf-8")
phase9 = "docs/evidence/phase9/screenshots"
images = {
    "geometry": (phase9 + "/chromium-en-1440.png", (756, 170, 1362, 700)),
    "mobile": (phase9 + "/firefox-kk-375.png", (0, 0, 375, 670)),
    "prototype": ("docs/evidence/phase10a/phase3-original-chrome-1440.png", (0, 0, 1424, 706)),
    "refined": (phase9 + "/chromium-en-1440.png", (0, 0, 1440, 714)),
    "retry": ("docs/evidence/phase7b/targeted/screenshots/firefox-timeout.png", None),
    "https": ("docs/evidence/deployment/Снимок экрана 2026-12-06 125743.png", None),
}
for name, (source, box) in images.items():
    image = Image.open(ROOT / source).convert("RGB")
    if box:
        assert 0 <= box[0] < box[2] <= image.width and 0 <= box[1] < box[3] <= image.height
        image = image.crop(box)
    image.save(output / f"{name}.png")
