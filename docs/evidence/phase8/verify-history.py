"""Verify saved test evidence against immutable repository snapshots."""
import hashlib
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[3]
EVIDENCE = "docs/evidence"
PHASE_3B = "55aa9c388024ccb560d7de6740f79b4550ae6870"
PHASE_4 = "d5a69e70071c107c89c420e4bcb3910df6f81291"
PHASE_5 = "2974def54fc245b97744134347d3d381465d3228"
PHASE_6 = "9d7b10c33674deb52466e52eb91eda79ce4e6393"
PHASE_7 = "f609130a3dbaaa56293728360e769082f2dbcf0b"


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def blob(commit, path):
    return git("show", f"{commit}:{path}")


def verify_hashes(commit, hashes):
    for path, expected in hashes.items():
        assert hashlib.sha256(blob(commit, path)).hexdigest() == expected, (commit, path)


def verify_preserved(commit, *paths):
    files = git("ls-tree", "-r", "--name-only", "-z", commit, "--", *paths).decode().split("\0")
    assert files != [""], (commit, paths)
    for path in filter(None, files):
        assert (ROOT / path).read_bytes() == blob(commit, path), path


def verify_archived_register(commit, *args):
    with tempfile.TemporaryDirectory(prefix="tsis-phase8-snapshot-") as folder:
        with zipfile.ZipFile(io.BytesIO(git("archive", "--format=zip", commit))) as archive:
            archive.extractall(folder)
        print(f"Run the original register verifier from {commit}", flush=True)
        # Phase 5 also reads a Git blob from the recorded Phase 4 commit.
        env = {**os.environ, "GIT_DIR": git("rev-parse", "--absolute-git-dir").decode().strip()}
        subprocess.run([sys.executable, "-X", "utf8", *args], cwd=folder, env=env, check=True)


verify_preserved(PHASE_3B, f"{EVIDENCE}/initial-prompt.md", f"{EVIDENCE}/first-output")
for path in ("index.html", "styles.css", "site.js", "translations.json", "favicon.png"):
    assert hashlib.sha256(blob(PHASE_3B, f"{EVIDENCE}/first-output/{path}")).hexdigest() == (
        json.loads(blob(PHASE_4, f"{EVIDENCE}/phase4/run-2026-12-06/results.json"))
        ["environment"]["sourceAndProtectedFiles"][f"{EVIDENCE}/first-output/{path}"]
    ), path
print(f"Phase 3 first-output files and exact prompt are preserved in {PHASE_3B}. No separate Phase 3 source commit was identified.")

runs = [
    ("phase4/run-2026-12-06", PHASE_3B, PHASE_4, "sourceAndProtectedFiles"),
    ("phase5/before", PHASE_4, PHASE_5, "fileHashes"),
    ("phase5/after", PHASE_5, PHASE_5, "fileHashes"),
    ("phase5/regression", PHASE_5, PHASE_5, "fileHashes"),
    ("phase6/mobile", PHASE_6, PHASE_6, "fileHashes"),
    ("phase6/regression", PHASE_6, PHASE_6, "fileHashes"),
    ("phase7b/regression", PHASE_7, PHASE_7, "fileHashes"),
]
for run, candidate, archive, field in runs:
    base = f"{EVIDENCE}/{run}"
    verify_preserved(archive, base)
    report = json.loads(blob(archive, f"{base}/results.json"))
    hashes = report["environment"][field]
    verify_hashes(candidate, hashes)
    print(f"{run}: {len(hashes)} source and protected-file hashes match {candidate}. Saved evidence matches {archive}.")

for stage, commit in (("before", PHASE_5), ("after", PHASE_6)):
    base = f"{EVIDENCE}/phase6/header-{stage}"
    verify_preserved(PHASE_6, base)
    sources = json.loads(blob(PHASE_6, f"{base}/results.json"))["sources"]
    verify_hashes(commit, {f"src/{name}": digest for name, digest in sources.items()})
    print(f"Phase 6 header {stage}: all five source hashes match {commit}.")

verify_preserved(PHASE_7, "ai", f"{EVIDENCE}/phase7b/targeted", f"{EVIDENCE}/deployment")
verify_preserved(PHASE_4, f"{EVIDENCE}/phase4/write-register.py")
verify_preserved(PHASE_5, f"{EVIDENCE}/phase5/write-retests.py")
verify_archived_register(
    PHASE_4,
    f"{EVIDENCE}/phase4/write-register.py",
    f"{EVIDENCE}/phase4/run-2026-12-06/results.json",
    "--fix",
    "T-20=D-01. Shorten the Russian header label with student approval or let the link span the row at narrow widths.",
)
verify_archived_register(PHASE_5, f"{EVIDENCE}/phase5/write-retests.py")
print("Verified both archived registers and preservation of the earlier exchanges and verifiers.")
