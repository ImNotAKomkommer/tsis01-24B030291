"""Check translation key coverage without introducing a site dependency."""
from collections import defaultdict
from pathlib import Path
import json
import re

root = Path(__file__).resolve().parents[3]
source = root / "src"
html = (source / "index.html").read_text(encoding="utf-8")

def unique_pairs(pairs):
    result = {}
    for key, value in pairs:
        assert key not in result, f"Duplicate JSON key: {key}"
        result[key] = value
    return result

catalog = json.loads((source / "translations.json").read_text(encoding="utf-8"), object_pairs_hook=unique_pairs)
required = set(re.findall(r'\bdata-i18n(?:-label)?="([^"]+)"', html))
required.update(("pageTitle", "pageDescription", "languageError"))
assert set(catalog) == {"en", "ru", "kk"}
for locale, copy in catalog.items():
    assert set(copy) == required, (locale, sorted(required - copy.keys()), sorted(copy.keys() - required))
    repeated = defaultdict(list)
    for key, value in copy.items():
        assert isinstance(value, str) and value.strip() and "\ufffd" not in value, (locale, key)
        repeated[value].append(key)
    print(f"{locale}: {len(copy)} required non-empty strings, no duplicate JSON keys.")
    for keys in repeated.values():
        if len(keys) > 1:
            print("  Intentional context-specific repeat:", ", ".join(keys))
