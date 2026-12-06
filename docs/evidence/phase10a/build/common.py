from base64 import b64encode
from html import escape
from io import BytesIO
import csv
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
META = json.loads((ROOT / "submission.json").read_text(encoding="utf-8"))
SITE = META["site_url"]
REPO = META["repo_url"]

STYLE = """
@page {
  size: A4; margin: 15mm 15mm 16mm;
  @bottom-left { content: 'TSIS #01  /  Yegor Gorokvodatskiy'; color:#675b49; font: 8pt 'Segoe UI'; }
  @bottom-right { content: counter(page); color:#675b49; font: 8pt 'Segoe UI'; }
}
* {box-sizing:border-box}
html {background:#fbf9f4;color:#181917;font-family:'Segoe UI',Arial,sans-serif;font-size:10.4pt;line-height:1.43}
body {margin:0}
.sheet {width:180mm}
.sheet+.sheet {break-before:page}
header {border-top:2px solid #83652e;padding-top:11px;margin-bottom:20px}
.eyebrow {color:#6f5327;font-weight:700;text-transform:uppercase;letter-spacing:1.6px;font-size:8.5pt;margin-bottom:6px}
h1,h2,h3,p {margin:0 0 10px}
h1 {font-size:33pt;line-height:1.05;letter-spacing:-1.25px}
h2 {font-size:23pt;line-height:1.12;letter-spacing:-.8px}
h3 {font-size:12.3pt;color:#573f1b;margin:16px 0 5px}
.sub {font-size:12.5pt;color:#615647}
.soft {color:#615647}
.small, figcaption, .refs {font-size:8.65pt}
.refs {color:#615647;padding-top:9px;margin-top:12px;border-top:1px solid #c5bba9;overflow-wrap:anywhere}
table {border-collapse:collapse;width:100%;margin:8px 0 12px;font-size:9.25pt}
tr {break-inside:avoid}
th {background:#eae1cf;color:#38290f;text-align:left;font-weight:700}
th,td {padding:6px 8px;border-bottom:1px solid #d8cfbe;vertical-align:top}
.tight th,.tight td {padding:4px 6px}
td:first-child,th:first-child {white-space:normal}
ul, ol {padding-left:23px;margin:5px 0 12px}
li {margin:4px 0}
a {color:#644914;text-decoration:underline;text-underline-offset:2px}
.card {background:#eee6d7;border-left:3px solid #83652e;padding:10px 13px;margin:12px 0}
.card p:last-child {margin-bottom:0}
figure {margin:12px 0 15px;break-inside:avoid}
figcaption {color:#524838;margin:5px 0 0}
img {display:block;max-width:100%;object-fit:contain}
.two {display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}
.pair {display:grid;grid-template-columns:1.75fr 1fr;gap:16px;align-items:start}
.pair figure,.two figure {margin-top:0}
.thumb {border:1px solid #b9aa8f;width:100%;max-height:420px;object-fit:contain;background:#181917}
pre {font-family:Consolas,'DejaVu Sans Mono',monospace;font-size:8.5pt;white-space:pre;margin:0}
.wire {border:1px solid #c5bba9;padding:10px;background:#f0ebe1}
[data-diagram] {background:#fff;border:1px solid #c5bba9;padding:10px}
[data-diagram] svg {display:block;width:100%;height:auto;max-height:350px;margin:auto}
code {font-family:Consolas,'DejaVu Sans Mono',monospace}
.hash {overflow-wrap:anywhere;font-size:8.4pt}
"""


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def rows(name):
    with (ROOT / name).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream))


def artifact(path, title, body, style=""):
    Path(path).write_text(
        '<!doctype html><html lang="en"><meta charset="utf-8"><title>'
        + escape(title) + "</title><style>" + STYLE + style + "</style><body>" + body + "</body></html>",
        encoding="utf-8",
    )


def table(headers, items, tight=False):
    top = "".join(f"<th>{escape(str(key))}</th>" for key in headers)
    values = "\n".join(
        "<tr>" + "".join(f"<td>{escape(str(value))}</td>" for value in row) + "</tr>" for row in items
    )
    return f'<table class="{"tight" if tight else ""}"><thead><tr>{top}</tr></thead><tbody>{values}</tbody></table>'


def figure(name, caption, crop_height=None, max_height=None):
    path = Path(name)
    image = Image.open(path if path.is_absolute() else ROOT / path)
    if crop_height:
        image = image.crop((0, 0, image.width, min(image.height, crop_height)))
    image.thumbnail((1500, 1600))
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    data = b64encode(buffer.getvalue()).decode()
    height = f' style="max-height:{max_height}px"' if max_height else ""
    return (f'<figure><img class="thumb"{height} src="data:image/png;base64,{data}" alt="{escape(caption)}">'
            f"<figcaption>{escape(caption)}</figcaption></figure>")


def diagram(name, caption):
    return (f'<figure><div data-diagram>{escape(read("docs/diagrams/" + name + ".mmd"))}</div>'
            f"<figcaption>{escape(caption)}</figcaption></figure>")


def sheet(label, title, body, refs="", cover=False):
    heading = "h1" if cover else "h2"
    sources = f'<p class="refs">Repository evidence · {escape(refs)}</p>' if refs else ""
    return (f'<section class="sheet"><header><div class="eyebrow">{escape(label)}</div>'
            f"<{heading}>{escape(title)}</{heading}></header>{body}{sources}</section>")
