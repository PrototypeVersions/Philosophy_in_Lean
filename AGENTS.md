# Maintainer handoff

## Start here

This repository is the Philosophy Atlas candidate. Read README.md, docs/PROJECT.md and docs/AUTHORING.md. The stable browser entry is dist/index.html. The project deliberately uses a static reader and portable data, so adding the next paper involves editing an entry, validating it and regenerating the catalog.

## Where things live

| Path | Responsibility |
| --- | --- |
| content/entries/*.json | Canonical versioned reconstructions, local claim IDs, source locators, inference routes and relationships |
| content/sources.json | Bibliographic identities and external sources |
| content/frameworks.json | Named finite fragments with explicit scope and atom meanings |
| scripts/build.py | Validate records and compile dist/catalog.js |
| dist/logic.js | Truth-functional evaluation, exhaustive model search and one deletion-minimal conflict |
| dist/atlas.js and atlas.css | Reader, index, navigation, inference controls, source links and inbox |
| dist/workspace.js | Private attitudes, draft argument editor, JSON backup and restore |
| dist/editorial.js | Public issue convention, pagination, original text and replies, Markdown packet |
| dist/lab.html, lab.js, proofs/ and solutions.js | Original Fitch/Myers interface, source proofs and LP table, plus FreeWill.lean |
| tests/ | Logic, packet and real-browser regression checks |
| .github/workflows/check.yml | Rebuild checks, Lean verification, browser suite and a downloadable static site |

## An end-to-end check

Start the local server from README.md. Inspect the fixed-history entry with and without its bridge. Record commitments from both free-will readings and inspect the workspace. Reload, export and restore a draft. Open a legacy reading. The integration suite exercises these paths with a mocked public discussion so CI never posts live comments.

Check the latest workflow for the exact commit before describing a revision as verified. The browser checks every allowed valuation in the named finite framework. Lean proves the three full-premise free-will implications and the independent Fitch/Myers results. The general JavaScript evaluator has regression tests. It has no machine-checked equivalence proof to Lean. Use the wording appropriate to the result.

## Decisions already made

- The editor can build the collection before any outside contributors arrive. New cases should make existing disagreements easier to trace.
- Two papers share an atom only under an explicit shared interpretation. A change of agent, occasion, or meaning can invalidate cross-paper comparison. Future editions may need multiple contexts per reading.
- Keep modal and LP work in their own frameworks. Private positions about them can be saved and are marked outside the finite checker.
- Topic navigation, private commitments and temporary premise toggles are separate. Opening a paper cannot silently add a personal commitment.
- Published contributions currently use public GitHub Issues. GitHub submission is an explicit final step by the contributor. The inbox fetches on demand. Private notes and email addresses are excluded from the export pipeline.
- Preserve reading links. An entry version belongs in the anchor and in every submitted contribution. Semantic changes should have a new revision. Git history preserves the exact old record.

## Next implementation slices

1. **Grow the free-will collection.** Add one sourced published objection to the Frankfurt reading, locate the disputed step, give the new author their own bibliographic record, and test whether a different sense of “alternative” needs a separate atom. Independent review of the attribution and locators is still open.
2. **Publish durable edition links.** The current interface serves the latest revision of each record and older versions remain available via Git history. Add a version archive and comparison view before changing the substance of a published v1 record.
3. **Support several cases in one notebook.** Add explicit per-case groupings before enabling multiple occasion-sensitive interpretations in the same framework. Migrate the current local workspace key with a versioned reader.
4. **Ease contribution for non-GitHub users.** A shared on-site inbox and optional editor-only submission require a backend, moderation, storage and a retention decision. Today a reader can submit public threads via GitHub and download open or all discussions with replies.
5. **Prepare public hosting and scholarly review.** The dist directory is portable. Choose a host and canonical domain before inviting public citations. Have a reader check interpretations, source links, keyboard navigation and phone behavior before outreach.

For a future “continue”, pick the first unfinished slice the user authorizes, read the current records and issues, run the relevant verification, and leave the handoff accurate enough for another maintainer to resume.
