"""Copy song .abc files into docs/library and write catalog.json.

Usage: python3 sync_library.py <dir-with-abc-files> [...]   (searched recursively)
Songs are never committed (docs/library/ is gitignored).
"""
import json, pathlib, re, shutil, sys

lib = pathlib.Path(__file__).parent / "docs" / "library"
lib.mkdir(parents=True, exist_ok=True)
for old in lib.glob("*.abc"):
    old.unlink()
cat = []
for src in sys.argv[1:]:
    for f in sorted(pathlib.Path(src).rglob("*.song.abc")):
        text = f.read_text(encoding="utf-8")
        h = lambda k: next(iter(re.findall(rf"^{k}:(.*)$", text, re.M)), "").strip()
        shutil.copy(f, lib / f.name)
        cat.append({"file": f.name, "title": h("T") or f.stem, "note": h("C"), "key": h("K")})
(lib / "catalog.json").write_text(json.dumps(cat, indent=1))
print(f"{len(cat)} songs ->", lib)
