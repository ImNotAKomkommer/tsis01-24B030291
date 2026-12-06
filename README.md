# TSIS #01 personal website

## Student
Yegor Gorokvodatskiy — Information Systems, KBTU.

## Links
The repository is public and the portfolio domain is reachable over HTTPS. The public site still serves older files. See the deployment record for final upload and verification status. [Repository](https://github.com/ImNotAKomkommer/tsis01-24B030291) · [Portfolio](https://imnotakomkommer.gamer.free/) · [Deployment record](docs/06_deployment.md)

## Scope
This is a static personal portfolio in English, Russian and Kazakh. The site uses semantic HTML, CSS, vanilla JavaScript and separate UTF-8 translation data. [Requirements](docs/01_requirements.md) · [Acceptance criteria](docs/requirements.csv)

## How to run
Run `python -m http.server 8000 --directory src` from the repository root, then open `http://localhost:8000/`. The site opens in English. Use the header buttons to switch to Kazakh or Russian.

The release candidate uses no runtime packages. Browser testing tools are used separately. Preserve the exact `data-section` and language test IDs, maintain UTF-8 and keep personal identifiers and credentials outside the site bundle. [Agent instructions](AGENTS.md) · [Test commands and evidence](docs/evidence/phase8/README.md)

## Repository map
- src/: deployable website
- docs/: engineering records, diagrams and evidence
- ai/: actual AI exchanges
- submission/: final deliverables

Public repository: never commit secrets or private data. Public URLs must use HTTPS.
