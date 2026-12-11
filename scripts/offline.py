"""Create a self-contained review copy of the Fitch and Myers studies at the supplied path."""
from pathlib import Path
import argparse
import base64

parser = argparse.ArgumentParser()
parser.add_argument("output", type=Path)
args = parser.parse_args()
src = Path(__file__).resolve().parents[1] / "dist"
html = (src / "lab.html").read_text()
html = html.replace('<link rel="stylesheet" href="lab.css">', '<style>' + (src / "lab.css").read_text() + '</style>')
for filename in ("solutions.js", "lab.js"):
    code = (src / filename).read_text()
    html = html.replace(f'<script src="{filename}"></script>', '<script>' + code + '</script>')
from json import dumps
files = {key: base64.b64encode((src / "proofs" / (key+".lean")).read_bytes()).decode()
         for key in ("Fitch","Myers")}
html = html.replace('<script>const lpSolutions', '<script>const proofFiles = '+dumps(files)+';</script><script>const lpSolutions')
html = html.replace('href="proofs/\'+source+\'.lean"', 'download="\'+source+\'.lean" href="data:text/plain;base64,\'+proofFiles[source]+\'"')
html = html.replace('<a href="index.html#/">Argument index</a>', '')
args.output.write_text(html)
