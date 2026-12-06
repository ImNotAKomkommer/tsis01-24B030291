"""Remove orphan slide-master declarations emitted by the PowerPoint generator."""
from pathlib import Path
import re
import sys
from xml.etree import ElementTree as ET
from zipfile import ZipFile

draft, final = map(Path, sys.argv[1:])
namespace = "http://schemas.openxmlformats.org/package/2006/content-types"
ET.register_namespace("", namespace)

with ZipFile(draft) as source:
    parts = set(source.namelist())
    types = ET.fromstring(source.read("[Content_Types].xml"))
    removed = 0
    for element in list(types):
        target = element.get("PartName", "").lstrip("/")
        if target and target not in parts:
            assert re.fullmatch(r"ppt/slideMasters/slideMaster\d+\.xml", target), target
            types.remove(element)
            removed += 1
    with ZipFile(final, "x") as output:
        for entry in source.infolist():
            data = (ET.tostring(types, encoding="utf-8", xml_declaration=True)
                    if entry.filename == "[Content_Types].xml" else source.read(entry))
            output.writestr(entry, data)
print(f"Validated PowerPoint content types and removed {removed} orphan declarations")
