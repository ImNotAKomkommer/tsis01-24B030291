"""Audit the five-file release bundle and print its deployment manifest."""
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[3]
SOURCE = ROOT / "src"
BASE = "f609130a3dbaaa56293728360e769082f2dbcf0b"
FILES = ["index.html", "styles.css", "site.js", "translations.json", "favicon.png"]
SECTIONS = ["intro", "education", "subjects", "activities", "projects", "plans", "contact", "privacy"]


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.tags = []
        self.feed(source)

    def handle_starttag(self, name, attrs):
        self.tags.append((name, dict(attrs)))


def unique_keys(pairs):
    result = dict(pairs)
    assert len(result) == len(pairs), "Duplicate catalog keys"
    return result


def git_blob(name):
    return subprocess.check_output(["git", "show", f"{BASE}:src/{name}"], cwd=ROOT)


assert {path.name for path in SOURCE.iterdir()} == {*FILES, ".gitkeep"}
files = {name: (SOURCE / name).read_bytes() for name in FILES}
assert {name for name, body in files.items() if body != git_blob(name)} == {"translations.json"}
text = {name: files[name].decode("utf-8") for name in FILES if name != "favicon.png"}
html = Page(text["index.html"])
assert ("html", {"lang": "en"}) in html.tags
assert [(attr.get("id"), attr["data-section"]) for _, attr in html.tags if "data-section" in attr] == [
    (section, section) for section in SECTIONS
]
assert sorted(attr["data-testid"] for _, attr in html.tags if "data-testid" in attr) == ["lang-en", "lang-kk", "lang-ru"]
assert any(name == "meta" and attr.get("charset", "").lower() == "utf-8" for name, attr in html.tags)
assert any(name == "meta" and attr.get("name") == "viewport" for name, attr in html.tags)
assert all("alt" in attr for name, attr in html.tags if name == "img")
assert {attr["src"] for _, attr in html.tags if "src" in attr} == {"./site.js"}
assert {attr["href"] for name, attr in html.tags if name == "link"} == {"./styles.css", "./favicon.png"}
anchors = {attr["href"] for name, attr in html.tags if name == "a" and "href" in attr}
assert {link for link in anchors if not link.startswith("#")} == {
    "mailto:y_gorokhvodatskiuy@kbtu.kz", "https://github.com/ImNotAKomkommer"
}
assert {link[1:] for link in anchors if link.startswith("#")} <= {attr.get("id") for _, attr in html.tags}

catalog = json.loads(text["translations.json"], object_pairs_hook=unique_keys)
prior = json.loads(git_blob("translations.json"))
assert set(catalog) == {"en", "ru", "kk"}
bindings = {
    attr[key] for _, attr in html.tags for key in ("data-i18n", "data-i18n-label") if key in attr
}
bindings |= {"pageTitle", "pageDescription", "languageLoading", "languageError"}
assert len(bindings) == 63
for values in catalog.values():
    assert values.keys() == bindings
    assert all(isinstance(value, str) and value.strip() and "\ufffd" not in value for value in values.values())
assert catalog["ru"]["projectDuelTitle"] == "Игра с магическими дуэлями"
assert catalog["kk"]["projectDuelTitle"] == "Сиқырлы дуэльдер ойыны"
assert "Сиқыр қолдануға" in catalog["kk"]["projectDuelBody"]
assert catalog["kk"]["projectDeadlockTitle"] == "Deadlock модификациясы"
assert "ойынын модификациялау" in catalog["kk"]["projectDeadlockBody"]
assert catalog["kk"]["projectBlenderTitle"] == "Blender-дегі 3D ойын ресурстарының жинағы"
assert {f"{locale}.{key}" for locale, values in catalog.items() for key, value in values.items()
        if prior[locale][key] != value} == {
    "ru.projectDuelTitle", "kk.projectDuelTitle", "kk.projectDuelBody",
    "kk.projectDeadlockBody", "kk.projectBlenderTitle"
}
assert 'fetch("./translations.json"' in text["site.js"]
assert "http://" not in "".join(text.values())
student_id = json.loads((ROOT / "submission.json").read_text(encoding="utf-8"))["student_id"]
assert all(student_id.lower().encode() not in body.lower() for body in files.values())
credential = re.compile(r"(?i)-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:gh[pousr]_|github_pat_|sk-)[a-z0-9_-]{20,}|AKIA[0-9A-Z]{16}")
assert all(not credential.search(body) for body in text.values())
assert files["favicon.png"].startswith(b"\x89PNG\r\n\x1a\n")

manifest = {
    "url": "https://imnotakomkommer.gamer.free/",
    "hosting_directory": "htdocs",
    "files": [
        {"path": f"src/{name}", "bytes": len(body), "sha256": hashlib.sha256(body).hexdigest()}
        for name, body in files.items()
    ],
}
print(json.dumps(manifest, indent=2))
