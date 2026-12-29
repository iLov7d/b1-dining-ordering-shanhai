#!/usr/bin/env python3
"""Verify 4-part Visual Coding deliverable package structure, data parity,
rubric 3D binary schema, XML SVG validity, JS syntax, and zero external URLs."""

from __future__ import annotations

import json
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
REQUIRED_FILES = [
    "01_prompt/brief.md",
    "02_inputs/menu_data.json",
    "02_inputs/pricing_spec.md",
    "02_inputs/design_tokens.json",
    "02_inputs/layout_wireframe.svg",
    "03_reference_solution/package.json",
    "03_reference_solution/index.html",
    "03_reference_solution/styles.css",
    "03_reference_solution/README.md",
    "03_reference_solution/assets/brand_mark.svg",
    "03_reference_solution/assets/dish_art.js",
    "03_reference_solution/src/data.js",
    "03_reference_solution/src/icons.js",
    "03_reference_solution/src/pricing.js",
    "03_reference_solution/src/store.js",
    "03_reference_solution/src/ui.js",
    "04_rubric/rubric.json",
    "05_rights/LICENSE_AND_PROVENANCE.md",
    "verify/test_pricing.mjs",
]

EXT_URL_RE = re.compile(r"https?://[^\s\"'<>)]+", re.IGNORECASE)
ALLOWED_XML_NS = {"http://www.w3.org/2000/svg"}


def main() -> None:
    missing = [rel for rel in REQUIRED_FILES if not (ROOT / rel).exists()]
    if missing:
        raise SystemExit(f"Missing required files: {missing}")

    # 1. Validate menu_data.json schema
    menu = json.loads((ROOT / "02_inputs/menu_data.json").read_text(encoding="utf-8"))
    assert len(menu["categories"]) == 6, f"Expected 6 categories, got {len(menu['categories'])}"
    assert len(menu["tables"]) == 12, f"Expected 12 tables, got {len(menu['tables'])}"
    assert len(menu["coupons"]) == 6, f"Expected 6 coupons, got {len(menu['coupons'])}"
    assert len(menu["items"]) == 27, f"Expected 27 items, got {len(menu['items'])}"
    combos = [i for i in menu["items"] if i.get("combo_slots")]
    assert len(combos) == 4, f"Expected 4 combo meals, got {len(combos)}"
    sold_out = [i for i in menu["items"] if i.get("sold_out")]
    assert len(sold_out) >= 1, "Expected at least 1 sold-out edge-case item"
    for item in menu["items"]:
        assert isinstance(item["price_fen"], int) and item["price_fen"] > 0

    # 2. Verify data.js exact semantic parity with menu_data.json
    data_js_raw = (ROOT / "03_reference_solution/src/data.js").read_text(encoding="utf-8")
    prefix = "export const MENU_DATA = "
    idx = data_js_raw.index(prefix) + len(prefix)
    embedded_json = data_js_raw[idx:].strip().rstrip(";")
    embedded = json.loads(embedded_json)
    assert embedded == menu, "data.js does not match 02_inputs/menu_data.json!"

    # 3. Validate design_tokens.json
    tokens = json.loads((ROOT / "02_inputs/design_tokens.json").read_text(encoding="utf-8"))
    assert "palette" in tokens and "typography" in tokens

    # 4. Validate rubric.json (3 dimensions, all binary=True)
    rub = json.loads((ROOT / "04_rubric/rubric.json").read_text(encoding="utf-8"))
    criteria = rub.get("criteria", [])
    dims = {"visual": 0, "functional": 0, "quantitative": 0}
    ids = set()
    for c in criteria:
        assert c.get("binary") is True, f"Criterion {c.get('id')} must be binary"
        assert c["id"] not in ids, f"Duplicate rubric id: {c['id']}"
        ids.add(c["id"])
        dims[c["dimension"]] += 1
    assert dims["visual"] >= 10 and dims["functional"] >= 12 and dims["quantitative"] >= 10, f"Weak dims: {dims}"

    # 5. Validate all SVG files are well-formed XML
    svg_files = list(ROOT.rglob("*.svg"))
    for sf in svg_files:
        ET.parse(sf)

    # 6. Verify zero external URLs in 03_reference_solution (except W3C SVG XML namespace in .svg)
    sol_dir = ROOT / "03_reference_solution"
    ext_hits = []
    for f in sol_dir.rglob("*"):
        if f.is_file() and f.suffix in (".html", ".css", ".js", ".mjs", ".svg", ".json"):
            txt = f.read_text(encoding="utf-8")
            for m in EXT_URL_RE.findall(txt):
                cleaned = m.rstrip(";,")
                if f.suffix == ".svg" and cleaned in ALLOWED_XML_NS:
                    continue
                ext_hits.append(f"{f.relative_to(ROOT)} -> {cleaned}")
    assert not ext_hits, f"External URLs found in reference solution: {ext_hits}"

    # 7. Verify JS syntax using node --check on all JS/MJS modules
    js_files = sorted(list((sol_dir).rglob("*.js")) + list((ROOT / "verify").rglob("*.mjs")))
    for jf in js_files:
        res = subprocess.run(["node", "--check", str(jf)], capture_output=True, text=True)
        assert res.returncode == 0, f"Syntax check failed for {jf}: {res.stderr}"

    print(
        json.dumps(
            {
                "status": "PASS",
                "files_verified": len(REQUIRED_FILES),
                "categories": len(menu["categories"]),
                "items": len(menu["items"]),
                "combos": len(combos),
                "coupons": len(menu["coupons"]),
                "tables": len(menu["tables"]),
                "data_parity": True,
                "rubric_counts": dims,
                "svg_files_valid": len(svg_files),
                "js_syntax_checked": len(js_files),
                "external_urls_in_solution": 0,
            },
            indent=2,
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
