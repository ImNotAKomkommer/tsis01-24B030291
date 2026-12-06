"""Print exact repository exchange text and the original implementation prompt."""
from html import escape
from pathlib import Path
import hashlib
import sys

from common import META, ROOT, artifact, figure, read, sheet, table

archive = sorted((ROOT / "ai").glob("exchange-*.md"))
assert len(archive) >= 6
initial = "docs/evidence/initial-prompt.md"
prototype = ROOT / "docs/evidence/first-output"


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def literal(source):
    return f'<pre class="archive">{escape(source)}</pre>'


cover = sheet("KBTU / Software Engineering / TSIS #01", "AI evidence", f"""
<p class="sub">Exact prompts, complete responses and verification records</p>
<p><b>{escape(META["full_name"])}</b><br>Information Systems · Group {escape(META["group"])}<br>Tool recorded in the archive: OpenAI Codex · GPT-6</p>
<p>This edition includes all {len(archive)} recorded exchanges. It preserves their Markdown text, front matter, prompt, response, output used, problems, changes and verification sources. Long lines wrap for printing.</p>
<h3>Student evaluation</h3>
{table(["Decision", "Review IDs", "Recorded action"], [
    ("Accepted", "R-01 through R-07", "Hosted release, metadata, submission, manual testing, responsive navigation, translation recovery and approved terminology."),
    ("Corrected", "R-08", "Use immutable Git snapshots for historical verification. Both original archive verifiers passed."),
    ("Rejected", "R-09", "Keep the existing English no-script fallback. The additional conditional copy was outside the agreed scope."),
], tight=True)}
<h3>Archive index</h3>
{table(["Exchange", "Recorded stage"], [
    (path.name, next(line.removeprefix("stage: ") for line in path.read_text(encoding="utf-8").splitlines() if line.startswith("stage: ")))
    for path in archive
], tight=True)}
<p>Acceptance of a suggestion reflects the student's decision. The report and test register describe what has been implemented and verified.</p>
""", "docs/05_ai_review.md · ai/exchange-01.md through ai/exchange-10.md", cover=True)

original = sheet("Original implementation", "First usable prototype", f"""
<p>The original green-and-graphite prototype was preserved before the subsequent content and palette changes. Its first tracked copy is in commit <code>55aa9c388024ccb560d7de6740f79b4550ae6870</code>.</p>
{figure("docs/evidence/phase10a/phase3-original-chrome-1440.png", "Original Phase 3 Chrome smoke-test capture, 1440 px. Cropped to the top of the original prototype.", 706)}
{table(["Archived prototype file", "Bytes", "SHA-256"], [
    (path.name, path.stat().st_size, digest(path))
    for path in sorted(prototype.iterdir()) if path.is_file()
], tight=True)}
<p>Subsequent exchanges record the brass-and-graphite revision, responsive corrections and timeout, student-approved terminology and hosted browser verification.</p>
""", "docs/evidence/first-output/ · ai/exchange-02.md · docs/evidence/phase10a/phase3-original-chrome-1440.png")

prompt = ('<section class="transcript"><header><div class="eyebrow">Original implementation</div>'
          '<h2>Initial prompt</h2><p class="small">docs/evidence/initial-prompt.md</p></header>'
          + literal(read(initial)) + "</section>")

records = []
for path in archive:
    source = path.read_text(encoding="utf-8")
    assert "## Exact prompt" in source and "## Complete response" in source
    stage = next(line.removeprefix("stage: ") for line in source.splitlines() if line.startswith("stage: "))
    number = path.stem.split("-")[1]
    records.append(
        f'<section class="transcript"><header><div class="eyebrow">Exchange {escape(number)}</div>'
        f'<h2>{escape(stage[:1].upper() + stage[1:])}</h2><p class="small">ai/{escape(path.name)}</p></header>'
        + literal(source) + "</section>"
    )

artifact(sys.argv[1], "TSIS #01 — AI evidence", cover + original + prompt + "".join(records), """
.transcript {break-before:page;width:180mm}
.archive {white-space:pre-wrap;overflow-wrap:anywhere;font-size:8.6pt;line-height:1.34;orphans:2;widows:2}
.sheet table td:last-child {overflow-wrap:anywhere}
""")
