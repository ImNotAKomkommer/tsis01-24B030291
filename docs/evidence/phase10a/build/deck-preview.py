"""Check the saved PPTX and create a layout preview from its native slide XML."""
from base64 import b64encode
from html import escape
from io import BytesIO
from pathlib import Path
import posixpath
import re
import sys
from xml.etree import ElementTree as ET
from zipfile import ZipFile

from PIL import Image

source, output = map(Path, sys.argv[1:])
ns = {"p": "http://schemas.openxmlformats.org/presentationml/2006/main",
      "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
      "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}


def get(node, query):
    return node.find(query, ns)


def px(emu):
    return int(emu) / 9525


def rgb(node, query, default="transparent"):
    value = get(node, query)
    return default if value is None else "#" + value.get("val")


with ZipFile(source) as archive:
    assert archive.testzip() is None
    assert all(ET.fromstring(archive.read(name)) is not None for name in archive.namelist()
               if name.endswith((".xml", ".rels")))
    presentation = ET.fromstring(archive.read("ppt/presentation.xml"))
    size = get(presentation, "p:sldSz")
    width, height = px(size.get("cx")), px(size.get("cy"))
    count = len(get(presentation, "p:sldIdLst"))
    assert count == 8 and abs(width / height - 16 / 9) < 0.01
    slides, durations = [], []

    for index in range(1, count + 1):
        document = ET.fromstring(archive.read(f"ppt/slides/slide{index}.xml"))
        body = get(document, "p:cSld")
        bg = rgb(body, "p:bg/p:bgPr/a:solidFill/a:srgbClr")
        relationships = ET.fromstring(archive.read(f"ppt/slides/_rels/slide{index}.xml.rels"))
        targets = {entry.get("Id"): entry.get("Target") for entry in relationships}
        notes = ET.fromstring(archive.read(f"ppt/notesSlides/notesSlide{index}.xml"))
        note = " ".join(node.text or "" for node in notes.findall(".//a:t", ns))
        durations.append(int(re.search(r"Notes \((\d+) seconds\)", note).group(1)))
        assert "Sources" in note
        shapes = []
        for element in get(body, "p:spTree"):
            prop = get(element, "p:spPr")
            if prop is None:
                continue
            transform = get(prop, "a:xfrm")
            offset, extent = get(transform, "a:off"), get(transform, "a:ext")
            x, y, w, h = [px(value) for value in (offset.get("x"), offset.get("y"), extent.get("cx"), extent.get("cy"))]
            assert x >= 0 and y >= 0 and x + w <= width + 0.05 and y + h <= height + 0.05, (index, x, y, w, h)
            geometry = f"left:{x}px;top:{y}px;width:{w}px;height:{h}px;"
            if element.tag == "{" + ns["p"] + "}pic":
                target = get(element, "p:blipFill/a:blip").get("{" + ns["r"] + "}embed")
                image = archive.read(posixpath.normpath("ppt/slides/" + targets[target]))
                with Image.open(BytesIO(image)) as decoded:
                    decoded.verify()
                alt = get(element, "p:nvPicPr/p:cNvPr").get("descr", "")
                assert alt.strip()
                shapes.append(f'<img style="{geometry}" src="data:image/png;base64,{b64encode(image).decode()}" alt="{escape(alt)}">')
                continue
            box = get(element, "p:txBody")
            color = rgb(prop, "a:ln/a:solidFill/a:srgbClr")
            if box is None:
                geom = get(prop, "a:prstGeom").get("prst")
                if geom == "line":
                    tip = f'<span style="position:absolute;right:0;top:-4px;border-left:8px solid {color};border-top:5px solid transparent;border-bottom:5px solid transparent"></span>' if get(prop, "a:ln/a:tailEnd") is not None else ""
                    shapes.append(f'<div style="{geometry}border-top:1px solid {color}">{tip}</div>')
                else:
                    fill = rgb(prop, "a:solidFill/a:srgbClr")
                    shapes.append(f'<div style="{geometry}background:{fill};border:1px solid {color}"></div>')
                continue
            anchor = get(box, "a:bodyPr").get("anchor")
            paragraphs = []
            for paragraph in box.findall("a:p", ns):
                align_node = get(paragraph, "a:pPr")
                align = {"ctr": "center", "r": "right"}.get(align_node.get("algn"), "left") if align_node is not None else "left"
                runs = []
                for run in paragraph.findall("a:r", ns):
                    prop = get(run, "a:rPr")
                    text = get(run, "a:t").text or ""
                    assert "\ufffd" not in text
                    part_size = int(prop.get("sz")) * 0.013333333
                    font = get(prop, "a:latin").get("typeface")
                    assert font == "Segoe UI"
                    ink = rgb(prop, "a:solidFill/a:srgbClr", "#EEE8DB")
                    weight = 700 if prop.get("b") == "1" else 400
                    runs.append(f'<span style="font-size:{part_size}px;color:{ink};font-weight:{weight}">{escape(text)}</span>')
                paragraphs.append(f'<div style="text-align:{align}">{"".join(runs)}</div>')
            vertical = "center" if anchor == "ctr" else "flex-start"
            shapes.append(f'<div class="text" style="{geometry}justify-content:{vertical}"><div>{"".join(paragraphs)}</div></div>')
        slides.append(f'<section style="width:{width}px;height:{height}px;background:{bg}">{"".join(shapes)}</section>')

assert sum(durations) == 300
output.write_text(
    '<!doctype html><html lang="en"><meta charset="utf-8"><style>'
    'body{margin:0;background:#fff;font:16px "Segoe UI";line-height:1.12}'
    'section{position:relative;overflow:hidden} section>div,section>img{position:absolute;box-sizing:border-box}'
    '.text{display:flex;flex-direction:column;white-space:pre-wrap}'
    '</style><body>' + "".join(slides) + "</body></html>", encoding="utf-8",
)
print(f"Opened {source.name}: {count} slides, 16:9, valid XML and images, {sum(durations)} seconds of speaker cues")
