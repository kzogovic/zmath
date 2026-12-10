# Builds trig-lab/lab.js from src/*.js, wrapped so its names never clash with a book's scripts.
import pathlib, hashlib
here = pathlib.Path(__file__).parent
parts = [(here / "src" / f).read_text(encoding="utf-8").replace('"use strict";', "") for f in ["core.js", "tools-a.js", "tools-b.js", "tools-c.js"]]
out = '/* Trig & Polar Lab bundle: built from src/ by build.py. Edit the files in src/, then run python3 build.py */\n(function () {\n"use strict";\n' + "\n".join(parts) + "\n})();\n"
(here / "lab.js").write_text(out, encoding="utf-8")
print("lab.js", len(out), hashlib.sha1(out.encode()).hexdigest()[:8])
