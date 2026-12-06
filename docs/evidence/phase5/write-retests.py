"""Append the observed Phase 5 results without modifying Phase 4 rows."""
from pathlib import Path
import argparse
import csv
import hashlib
import io
import json
import subprocess

ROOT = Path(__file__).resolve().parents[3]
EVIDENCE = Path(__file__).resolve().parent
HEADER = ["test_id", "ac_id", "category", "steps", "expected", "actual", "result", "date", "evidence", "fix"]
CSS = "src/styles.css"

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--write", action="store_true", help="Append the Phase 5 records to the Phase 4 register")
args = parser.parse_args()

def read_result(stage):
    return json.loads((EVIDENCE / stage / "results.json").read_text(encoding="utf-8"))

before, after, regression = map(read_result, ["before", "after", "regression"])
baseline_hashes = before["environment"]["fileHashes"]
fixed_hashes = after["environment"]["fileHashes"]
assert set(baseline_hashes) == set(fixed_hashes)
assert [name for name in baseline_hashes if baseline_hashes[name] != fixed_hashes[name]] == [CSS]
assert fixed_hashes == regression["environment"]["fileHashes"]
for name, expected in fixed_hashes.items():
    assert hashlib.sha256((ROOT / name).read_bytes()).hexdigest() == expected, name

original = subprocess.check_output(
    ["git", "show", before["environment"]["commit"] + ":docs/tests.csv"], cwd=ROOT
)
original_reader = csv.DictReader(io.StringIO(original.decode("utf-8")))
assert original_reader.fieldnames == HEADER
previous = {row["test_id"]: row for row in original_reader}
assert len(previous) == 21 and previous["T-20"]["result"] == "FAIL"
assert original.endswith(b"\n")

local_cases = regression["caseResults"]
assert len(local_cases) == 20
assert {case["test_id"] for case in local_cases} == set(previous) - {"T-26"}
assert regression["externalObservations"][0]["test_id"] == "T-26"
assert all(item["result"] == "OBSERVED" for item in regression["externalObservations"])
first_id = max(int(test_id.split("-")[1]) for test_id in previous) + 1

rows = []
fix = "D-01 fixed with flexible navigation rows in src/styles.css. The translated label is unchanged."
for index, case in enumerate(local_cases, first_id):
    original_id = case["test_id"]
    assert case["result"] in {"PASS", "FAIL"} and case["ac_id"] == previous[original_id]["ac_id"]
    rows.append({
        **{key: case[key] for key in ("ac_id", "category", "expected", "actual", "result", "date")},
        "test_id": f"T-{index:02d}",
        "steps": "Phase 5 rerun of " + original_id + ". " + case["steps"],
        "evidence": "docs/evidence/phase5/regression/results.json",
        "fix": fix if original_id == "T-20" and case["result"] == "PASS" else "",
    })

mobile = [item for item in after["measurements"] if item["locale"] != "test-label"]
wide_label = [item for item in after["measurements"] if item["locale"] == "test-label"]
assert {(m["engine"], m["locale"], m["viewport"]) for m in mobile} == {
    (engine, locale, width) for engine in ("chromium", "firefox") for locale in ("en", "ru", "kk") for width in (320, 375)
}
assert len(mobile) == 12 and len(wide_label) == 2
assert all(m["clientWidth"] == m["scrollWidth"] for m in mobile + wide_label)
assert all(link["lines"] == 1 and link["withinNav"] for m in mobile for link in m["links"])
assert all(m["links"][-1]["lines"] > 1 and m["links"][-1]["withinNav"] for m in wide_label)
assert all(m["keyboard"] == dict(languageButtons=3, navigationLinks=8, activations=8, focusVisible=True) for m in mobile)
date = after["environment"]["date"]
rows.extend([
    dict(test_id="T-47", ac_id="AC-06", category="responsive",
         steps="Measure all navigation links in EN, RU and KK at 320 and 375 px in both engines. Test a label wider than the menu.",
         expected="Current labels stay intact without overflow. An overlong label wraps within the full navigation width.",
         actual="All 12 localized layouts were within the viewport. Every current label used one line. The overlong label wrapped safely in both engines.",
         result="PASS", date=date, evidence="docs/evidence/phase5/after/results.json", fix=fix),
    dict(test_id="T-48", ac_id="AC-07", category="accessibility",
         steps="Tab through the three language buttons and eight navigation links. Activate all anchors using Enter in 12 mobile scenarios.",
         expected="Tab order matches the source, all focus outlines are visible and each anchor reaches its section.",
         actual="132 focus states and 96 keyboard anchor activations passed across Chromium and Firefox.",
         result="PASS", date=date, evidence="docs/evidence/phase5/after/results.json", fix=""),
])

for row in rows:
    assert (ROOT / row["evidence"]).is_file(), row["evidence"]
addition = io.StringIO(newline="")
csv.DictWriter(addition, fieldnames=HEADER, lineterminator="\n").writerows(rows)
combined = original + addition.getvalue().encode("utf-8")
target = ROOT / "docs/tests.csv"
current = target.read_bytes()
if args.write and current == original:
    target.write_bytes(combined)
else:
    assert current == combined, "The register differs from the preserved Phase 4 rows and Phase 5 evidence"
print(f"Preserved {len(previous)} Phase 4 rows, including T-20 FAIL, and verified {len(rows)} Phase 5 retest rows.")
print("External T-26 was observed without a new graded row. Only src/styles.css differs across the recorded candidates.")
