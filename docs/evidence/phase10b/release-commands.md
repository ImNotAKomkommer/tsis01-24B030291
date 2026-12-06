# Manual final release and submission

Run the following PowerShell commands from the repository root when the release evidence and submission files are ready. These are instructions for the student. The tag and fresh checkout were pending when this document was prepared.

## Inspect and commit the final package

Review the final hosted result, the current limitations and any remaining student-provided evidence before committing. Stage the working documents and deliverables for this release. Inspect the exact staged paths and text changes before proceeding to the next block.

```powershell
git status --short --branch
git diff --exit-code HEAD -- src
git add -- README.md docs/04_testing.md docs/05_ai_review.md docs/06_deployment.md docs/07_reflection.md docs/tests.csv docs/evidence/phase10a docs/evidence/phase10b submission.json submission/README.md submission/01_Report.pdf submission/02_Source.txt submission/03_AI_Evidence.pdf submission/04_Demo.txt submission/05_presentation.pptx
git add -- "docs/evidence/deployment/Снимок экрана 2026-12-06 152528.png" "docs/evidence/deployment/Снимок экрана 2026-12-06 212025.png"
git diff --cached --check
git diff --cached --name-status
git diff --cached --stat
git diff --cached -- README.md docs/04_testing.md docs/05_ai_review.md docs/06_deployment.md docs/07_reflection.md submission.json submission/02_Source.txt submission/04_Demo.txt
git ls-files -- reference/
```

The final command should print nothing. Inspect any additional staged changes and confirm the package contains only intended public material. Once approved, commit on `main`. The guide specifies a lightweight `v1.0` tag so `git rev-parse v1.0` returns the graded commit itself.

```powershell
if ((git branch --show-current) -ne 'main') { throw 'Expected the main branch' }
git commit -m "Prepare final TSIS portfolio submission and verified evidence"
if ($LASTEXITCODE) { throw 'Commit failed' }
git tag v1.0
if ($LASTEXITCODE) { throw 'Tag creation failed' }
git push origin main
if ($LASTEXITCODE) { throw 'Branch push failed' }
git push origin v1.0
if ($LASTEXITCODE) { throw 'Tag push failed' }
$gradedSha = git rev-parse v1.0
$remoteTag = git ls-remote --tags origin refs/tags/v1.0
if ($LASTEXITCODE -or !$remoteTag -or (($remoteTag -split '\s+')[0] -ne $gradedSha)) { throw 'Remote tag mismatch' }
$gradedSha
```

## Verify T-14 from a fresh checkout

Use a new destination and a free local port 8000. From the same PowerShell session, clone the public tag and compare its commit to the SHA above.

```powershell
$checkout = Join-Path $env:TEMP ('tsis01-v1.0-' + [guid]::NewGuid().ToString())
git clone --branch v1.0 --single-branch https://github.com/ImNotAKomkommer/tsis01-24B030291.git $checkout
if ($LASTEXITCODE) { throw 'Fresh clone failed' }
Set-Location -LiteralPath $checkout
if ((git rev-parse HEAD) -ne $gradedSha) { throw 'Checkout SHA mismatch' }
git status --short
python -m http.server 8000 --directory src
```

Open `http://localhost:8000/` in a browser. Verify the English introduction, switch to Kazakh and Russian, and follow a navigation link. In a second PowerShell window, run the following from the fresh checkout to check the five served bytes against its manifest. Record the commit, commands, date and actual observations for T-14. Stop the preview with Ctrl+C.

```powershell
@'
import hashlib, json, urllib.request
from pathlib import Path
manifest = json.loads(Path("docs/evidence/phase8/deployment-manifest.json").read_bytes())
for entry in manifest["files"]:
    name = Path(entry["path"]).name
    with urllib.request.urlopen("http://localhost:8000/" + name, timeout=10) as response:
        data = response.read()
        assert response.status == 200
    assert len(data) == entry["bytes"] and hashlib.sha256(data).hexdigest() == entry["sha256"], name
    print(name, len(data), "PASS")
'@ | python -
```

## Submit the graded SHA

The submission guide requires a public repository and one Microsoft Forms response through the TSIS assignment in MS Teams by **6 December 2026, 23:59 UTC+5**. Enter student ID, full name, the exact group, HTTPS site and repository URLs, the full 40-character commit SHA of `v1.0`, and the vibe-coding platform name. This site requires no login. The guide places `submission.json` in the repository root. The commit identified by the form is the graded submission.
