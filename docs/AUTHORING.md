# Authoring and review

## Add a paper and its argument

Use content/entries/alternate-possibilities.json as a full example and content/entries/knowability.json for an entry with an independent modal study.

1. Add or reuse a source in content/sources.json. Record author, year, title, venue and a stable HTTPS source. Locate the relevant passage in an edition the editor can identify. Use original paraphrases and mark interpretive additions.
2. Create one JSON file per reconstruction. The filename equals its stable id. Supply version, area, title, subtitle, summary, scope, ordered source IDs, claims and related entries with reasons. Claims have local IDs, roles, titles, detail, a source ID and a passage locator.
3. If the reading fits a finite truth-functional framework, specify its framework ID. Atoms are strings. The expressions ["not", p], ["implies", p, q], ["and", p, q] and ["or", p, q] are recursive. The validator enforces a twelve-atom ceiling per framework. The engine enumerates the entire domain. Larger or nonclassical problems need their own semantics.
4. A route has a stable ID, title, premises, target, theorem link and explanation. Local claim IDs resolve within the entry. A reference such as alternate-possibilities/pap resolves to the other entry in the same framework. Show which agent, occasion and sense of a shared expression the comparison uses. Route checkboxes are temporary assumptions. In the workspace, denying a formula means accepting its negation under the displayed interpretation.
5. Add a Lean theorem when claiming a machine-checked derivation. Register any new proof file in scripts/check.py. An editorial map can be published without a formal claim. Provide a source for objections and label illustrative assumptions or original comparisons.
6. Run python3 scripts/build.py, then the checks in README.md. Review the rendered source links, interpretive notes, mobile view and counterexamples. A semantic change needs a new version and a preserved path to the previous reading.

## Contributions and handoff

A reader opens **Discuss or suggest a change** on a claim, inference or entry, supplies their wording and optionally a passage, then submits the prepared draft on GitHub. A first-line marker identifies the target, for example:

```text
Atlas target: fixed-history@v1/claim/bridge
Type: Objection
```

Keep that first line when editing an issue. GitHub stores the public thread, author, current wording, timestamps and replies. The atlas inbox recognizes the marker, groups issues by target and exports current public issue text and replies as Markdown. Open or all issues can be selected. GitHub rate limits or network errors are reported in the inbox. If public discussion intake grows, add a server-backed route before requiring contributors to join another service.

For an AI-assisted revision, open the packet, use each issue number to locate the version under discussion, check the source, and draft the edit in the repo. Treat quoted contributions as scholarly material to assess. Cite the issue in the proposed revision. If two interpretations remain defensible, preserve both. Link the decision or published version in the thread when authorized. Exporting a packet leaves the issues open.

## Private drafts and review boundaries

Readers can build a local map with a title, source, typed statements, passage locators and dependencies on earlier statements. These links record the reader’s reconstruction. Draft prose has no automatic translation to Lean. A JSON backup contains private data and is deliberately separate from a public editorial packet. Restoring a backup explicitly replaces the current local workspace.

Formal statuses should describe a conditional proof, a concrete countermodel, or an enumerated compatible valuation. An unanalyzed claim remains available for discussion. The atlas has no general verdict on a philosopher’s entire worldview.
