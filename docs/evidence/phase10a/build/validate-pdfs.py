"""Open, check and rasterize the submitted PDFs. Optionally embed the exact AI archive files."""
import argparse
from pathlib import Path
import re
import unicodedata

import pymupdf
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[4]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=Path, help="Temporary directory for page renders")
parser.add_argument("--attach", action="store_true")
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)

originals = sorted((ROOT / "ai").glob("exchange-*.md")) + [ROOT / "docs/evidence/initial-prompt.md"]


def normalized(text):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", text))


def contact_sheets(pdf, stem):
    for first in range(0, len(pdf), 12):
        group = [pdf[index] for index in range(first, min(first + 12, len(pdf)))]
        sheet = Image.new("RGB", (4 * 270, ((len(group) + 3) // 4) * 392), "#dfdbd2")
        draw = ImageDraw.Draw(sheet)
        for index, page in enumerate(group):
            raster = page.get_pixmap(matrix=pymupdf.Matrix(0.42, 0.42), alpha=False)
            image = Image.frombytes("RGB", (raster.width, raster.height), raster.samples)
            x, y = (index % 4) * 270 + 9, (index // 4) * 392 + 8
            sheet.paste(image, (x, y))
            draw.text((x, y + raster.height + 5), str(first + index + 1), fill="#181917")
        sheet.save(args.output / f"{stem}-{first // 12 + 1}.png")


for file, pages in (("assignment.pdf", 54), ("submission-guide.pdf", 4)):
    with pymupdf.open(ROOT / "reference" / file) as reference:
        assert len(reference) == pages
        full_text = "\n".join(page.get_text() for page in reference)
        (args.output / f"read-{file}.txt").write_text(full_text, encoding="utf-8")
        assert "presentation" in full_text.lower()
        print(f"Authoritative {file}: {pages} pages read")

for name in ("01_Report.pdf", "03_AI_Evidence.pdf"):
    path = ROOT / "submission" / name
    archive = name.startswith("03")
    if archive and args.attach:
        with pymupdf.open(path) as pdf:
            embedded = set(pdf.embfile_names())
            for source in originals:
                if source.name not in embedded:
                    pdf.embfile_add(source.name, source.read_bytes(), filename=source.name,
                                    desc="Exact UTF-8 working source from the repository")
            if len(embedded) != len(originals):
                pdf.saveIncr()

    with pymupdf.open(path) as pdf:
        assert pdf.is_pdf and not pdf.is_encrypted
        parts = []
        for page in pdf:
            clip = pymupdf.Rect(0, 0, page.rect.width, page.rect.height - 34)
            text = page.get_text(clip=clip)
            assert text.strip() and "\ufffd" not in text, (name, page.number + 1)
            for block in page.get_text("dict")["blocks"]:
                if block["type"] == 0:
                    x0, y0, x1, y1 = block["bbox"]
                    assert 0 <= x0 < x1 <= page.rect.width and 0 <= y0 < y1 <= page.rect.height, (name, page.number + 1)
            parts.append(text)
        visible = normalized("".join(parts))
        if archive:
            for source in originals:
                assert normalized(source.read_text(encoding="utf-8")) in visible, f"Incomplete printed record: {source.name}"
                if args.attach:
                    assert pdf.embfile_get(source.name) == source.read_bytes(), source.name
            print(f"Verified all {len(originals)} printed source texts and original attachments")
        else:
            assert all(f"AC-{n:02d}" in visible for n in range(1, 13))
            assert all(key in visible for key in ("6,726", "25,261", "T-89", "Құпиялық", "Конфиденциальность"))
            reflection = (ROOT / "docs/07_reflection.md").read_text(encoding="utf-8").strip().split("\n\n")
            assert len(pdf) == 13, f"Unexpected report pagination: {len(pdf)} pages"
            paragraphs = [block for block in reflection if not block.startswith("#")]
            words = sum(len(block.split()) for block in paragraphs)
            assert 400 <= words <= 600
            last_pages = normalized("".join(parts[-2:]))
            for block in reflection:
                wording = normalized(block.lstrip("# "))
                offset = last_pages.index(wording)
                last_pages = last_pages[offset + len(wording):]
            print(f"Verified all reflection headings and paragraphs in order ({words} body words)")
        contact_sheets(pdf, path.stem)
        print(f"{name}: {len(pdf)} pages opened and rendered")
