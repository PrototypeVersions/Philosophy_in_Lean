# The Philosophy Atlas

A scholarly index of arguments, sources and disputed inferences. Follow a claim back to its passage, vary a premise, or collect commitments in a private workspace.

## Open the atlas

Open [dist/index.html](dist/index.html) in a browser after downloading the repository. For a consistent origin and persistent workspace across visits, serve the same address each time.

```sh
python3 -m http.server 8000 --directory dist
```

Visit `http://localhost:8000/`. The reader and private workspace run locally. The editorial inbox contacts GitHub when a reader requests public discussions. A successful GitHub Actions run also produces a downloadable `philosophy-atlas` site archive.

## A reading path

1. Open **Responsibility without alternatives**. Under **Test an inference**, withdraw the judgment that Jones lacked an alternative. Inspect the resulting countervaluation.
2. Record **Accept** on responsibility, absence of alternatives, and the local responsibility-requires-alternatives principle. **My workspace** identifies the conflicting selections. Suspend one judgment and inspect a compatible valuation.
3. Open **Which alternatives does determinism exclude?** and withdraw the interpretive bridge from agency to same-history possibility. Follow the cross-paper link to the responsibility principle.
4. **From knowability to knowledge** and **A paradox of representation** open the original modal and paraconsistent studies. Legacy links such as `#fitch/restricted` still open their original reading.

These are editorial reconstructions. The finite workspace currently analyzes the explicit classical action-case fragment. The Fitch and Myers studies have their own semantics and Lean sources. Private draft maps record interpretive relationships.

## Reproduce

From the repository root, with Python 3.10+, Node 20+ and elan available:

```sh
python3 scripts/build.py --check
node --test tests/atlas.test.cjs
python3 scripts/check.py --check
```

To run the browser suite:

```sh
python3 -m pip install playwright==1.58.0
python3 -m playwright install chromium
python3 tests/browser.py
```

An existing Chromium executable can be selected with `ATLAS_CHROMIUM`. Use `python3 scripts/build.py` to regenerate the browser catalog after editorial changes. The proof checker uses the pinned `lean-toolchain`; it also compares the Myers table with its Lean export. `scripts/offline.py output.html` still builds the original two-study review copy.

## Project notes

- [Project brief](docs/PROJECT.md) — readership, editorial model, independence and stages of growth.
- [Handoff for maintainers and AI collaborators](AGENTS.md) — architecture, working commands, known limits and the next slice.
- [Authoring and editorial workflow](docs/AUTHORING.md) — publish an entry, define its formal scope, handle discussion and prepare an update.

**Credits.** The original Philosophy Lab credits Blake A. Myers. Its Fitch and Myers studies and formal sources are retained. The atlas adds editorial reconstructions of work by Frankfurt and van Inwagen. Bibliographic records identify authors of source works separately from atlas editorial work. This edition was prepared with AI assistance.
