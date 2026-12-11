# The Philosophy Lab

An interactive philosophy-in-Lean site by Blake A. Myers. Open `dist/index.html` directly or serve `dist/` with any static web server. Deep links identify the experiment and variant, for example `#fitch/restricted` or `#myers/exclusive`. The site runs without accounts, a solver, or a live Lean server.

## Experiments

- **Fitch’s knowability paradox.** Compare the classical derivation, the constructive double-negation result, and an explicit countermodel for atom-restricted knowability.
- **Myers’ paradox.** Change what counts as an accurate assertion in a bilateral LP reconstruction. Inspect the admissible triples or the no-assignment result.

## Reproduce

Install elan and Python 3. From the repository root, run `python3 scripts/check.py --check`. The pinned toolchain checks the Fitch source, checks the Myers source, evaluates the LP equations, and compares the result with the committed browser data. To regenerate the table, run the same command without `--check`. The web interface displays curated variants; the theorem statements and translation notes give their scope.

## Contribute

The **Challenge this reading** link opens a GitHub issue draft that identifies the exact experiment. To propose an argument, include its source, your reconstruction, and the inference a reader should test. A variant can be considered alongside a competing reading. Before merging a new checked result, review the translation, assumptions, theorem, and any model independently of whether the code compiles. Credit the original argument, formalizer, and substantive objections separately.

## Hosting

The material under `dist/` is portable static HTML, CSS, and JavaScript. Building the proof data is independent of hosting. Public launch and outreach are separate editorial decisions.
