"""Audit the required schemas and write the Phase 4 rows from a real suite run."""
from pathlib import Path
import argparse
import collections
import csv
import json
import re

ROOT = Path(__file__).resolve().parents[3]
REQUIREMENTS = ["id", "type", "parent", "text", "priority", "iteration"]
TESTS = ["test_id", "ac_id", "category", "steps", "expected", "actual", "result", "date", "evidence", "fix"]
PENDING = {
    "T-07": ("AC-05", "Verify the native email draft and complete the contact flow without sending mail."),
    "T-12": ("AC-10", "Verify the deployed InfinityFree HTTPS URL, assets, links and all locales on both engines."),
    "T-14": ("AC-12", "Start a fresh checkout of the tagged release using the README command."),
    "T-15": ("AC-06", "Run the checklist with an independent participant and record their observations."),
    "T-25": ("AC-01", "Have the student confirm the flagged localized terms and publication wording."),
}

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("run", type=Path, help="Path to the actual results.json")
parser.add_argument("--fix", action="append", default=[], metavar="ID=DESCRIPTION", help="Record a proposed correction for a failed test")
parser.add_argument("--write", action="store_true", help="Populate the template tests.csv")
args = parser.parse_args()
fixes = dict(value.split("=", 1) for value in args.fix)

with (ROOT / "docs/requirements.csv").open(encoding="utf-8", newline="") as f:
    registry = csv.DictReader(f)
    assert registry.fieldnames == REQUIREMENTS, registry.fieldnames
    requirements = list(registry)
by_id = {row["id"]: row for row in requirements}
assert len(by_id) == len(requirements)
criteria = {row["id"] for row in requirements if row["type"] == "AC"}
for row in requirements:
    assert re.fullmatch(row["type"] + r"-\d{2}", row["id"]), row
    if row["type"] == "AC":
        assert re.search(r"^Given .+, When .+, Then .+", row["text"]), row
        assert by_id[row["parent"]]["type"] == "US", row
    if row["type"] == "US":
        assert by_id[row["parent"]]["type"] == "FR", row
        assert any(child["parent"] == row["id"] for child in requirements), row

test_path = ROOT / "docs/tests.csv"
with test_path.open(encoding="utf-8", newline="") as f:
    csv_input = csv.DictReader(f)
    assert csv_input.fieldnames == TESTS, csv_input.fieldnames
    existing = list(csv_input)

run_path = args.run.resolve()
run = json.loads(run_path.read_text(encoding="utf-8"))
records = []
for observation in run["records"]:
    record = {key: observation[key] for key in TESTS[:8]}
    assert re.fullmatch(r"T-\d{2}", record["test_id"]), record
    assert record["ac_id"] in criteria and record["result"] in {"PASS", "FAIL"}, record
    assert record["date"] == run["environment"]["date"] and record["actual"], record
    evidence = run_path
    if observation["screenshots"]:
        evidence = run_path.parent / observation["screenshots"][0]
    if record["test_id"] == "T-23":
        evidence = run_path.parent / "screenshots/chromium-en-1440.png"
    assert evidence.is_file(), evidence
    record["evidence"] = evidence.relative_to(ROOT).as_posix()
    record["fix"] = fixes.get(record["test_id"], "")
    records.append(record)

records.sort(key=lambda record: record["test_id"])
ids = {row["test_id"] for row in records}
assert len(ids) == len(records)
assert not ids.intersection(PENDING)
assert ids.union(PENDING) == {f"T-{n:02d}" for n in range(1, 27)}
assert set(fixes).issubset({record["test_id"] for record in records if record["result"] == "FAIL"})
assert {row["ac_id"] for row in records} == criteria, "Every AC must have an executed local or full-scope row"
assert all(row["test_id"] in ids for row in existing), "Do not drop an existing executed test ID"

if args.write:
    with test_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=TESTS, lineterminator="\n")
        writer.writeheader()
        writer.writerows(records)
else:
    assert existing == records, "The existing register differs from the verified run"

counts = collections.Counter(row["result"] for row in records)
print(f"{len(requirements)} requirements rows, {len(criteria)} criterion IDs with executed mappings")
print(f"{len(records)} executed, {counts['PASS']} passed, {counts['FAIL']} failed, {len(PENDING)} pending")
for case, (criterion, description) in PENDING.items():
    print(f"{case} {criterion}: {description}")
