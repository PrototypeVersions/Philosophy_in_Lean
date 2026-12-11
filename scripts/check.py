"""Check the formalizations and export the finite LP solutions used by the site."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parents[1]
site = root / "dist"
def lean(path):
    return subprocess.run(["lean", str(path)], cwd=root, check=True, text=True,
                          stdout=subprocess.PIPE).stdout

for filename in ("FreeWill.lean", "Fitch.lean"):
    print(lean(site / "proofs" / filename), end="")
source = (site / "proofs/Myers.lean").read_text()
# Export from the same LP operations and equalities as the checked theorem.
export = """
open Myers.LP Myers.LP.V
def values := [yes, no, both]
def label : V → String | yes => "T" | no => "F" | both => "B"
#eval show IO Unit from do
  for k in values do
    for p in values do
      for r in values do
        for n in values do
          if r = test k (meet p r) ∧ n = test k (meet (neg p) n) then
            IO.println (String.intercalate " " ([k,p,r,n].map label))
"""
with tempfile.TemporaryDirectory() as temp:
    path = Path(temp) / "Export.lean"
    path.write_text(source + export)
    rows = [line.split() for line in lean(path).splitlines()]
by_test = {k: [row[1:] for row in rows if row[0] == k] for k in ["B", "T", "F"]}
asset = "const lpSolutions = " + json.dumps(by_test) + ";\n"
target = site / "solutions.js"
if "--check" in sys.argv:
    if target.read_text() != asset:
        sys.exit("LP display data differ from the verified export")
else:
    target.write_text(asset)
print("All three Lean files checked. Solution counts:", [len(v) for v in by_test.values()])
