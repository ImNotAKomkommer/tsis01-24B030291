# Agent instructions

## Scope
Implement only the static portfolio defined in docs/01_requirements.md and docs/requirements.csv. Do not invent personal facts or evidence.

## Commands
Local preview: `python -m http.server 8000 --directory src`. Record actual test commands and results.

## Conventions
UTF-8, semantic HTML, separate CSS and translation data, no unnecessary dependencies. Preserve template filenames and CSV/JSON schemas. Never commit secrets. Public URLs must use HTTPS.

## Acceptance criteria
All AC IDs in docs/requirements.csv must be tested. Required markers: data-testid lang-kk, lang-ru, lang-en; data-section intro, education, subjects, activities, projects, plans, contact, privacy. Update HTML lang and metadata when switching. No overflow at 375 px. Every image has alt text. Do not fabricate tests, checkpoints or AI exchanges.
