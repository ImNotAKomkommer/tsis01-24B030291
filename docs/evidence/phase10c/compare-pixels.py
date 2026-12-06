"""Compare the sampled favicon with the frozen PNG and both browsers' measured hashes."""
import hashlib
import json
from pathlib import Path

from PIL import Image

here = Path(__file__).resolve().parent
root = here.parents[2]
results = json.loads((here / "hosted/results.json").read_bytes())


def decode(path):
    binary = path.read_bytes()
    with Image.open(path) as png:
        assert png.format == "PNG" and png.n_frames == 1
        rgba = png.convert("RGBA")
        return rgba, {
            "bytes": len(binary), "sha256": hashlib.sha256(binary).hexdigest(),
            "size": list(rgba.size), "rgba_sha256": hashlib.sha256(rgba.tobytes()).hexdigest(),
        }


local, expected = decode(root / "src/favicon.png")
hosted, observed = decode(here / "hosted-favicon.png")
for engine in results["engines"]:
    records = [asset for asset in engine["files"] if asset["name"] == "favicon.png"]
    assert len(records) == 2 and all(
        asset["status"] == 200 and asset["expectedSha256"] == expected["sha256"]
        and asset["observedSha256"] == observed["sha256"] for asset in records
    )
same_size = local.size == hosted.size
difference = sum(a != b for a, b in zip(local.getdata(), hosted.getdata())) if same_size else None
print(json.dumps({"local": expected, "hosted": observed, "differing_rgba_pixels": difference,
                  "identical_pixels": same_size and difference == 0}, indent=2))
