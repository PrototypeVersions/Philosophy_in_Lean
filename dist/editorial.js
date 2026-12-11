/* GitHub Issues is the public, durable discussion store for this edition. */
const AtlasEditorial = (() => {
  const repo = "PrototypeVersions/Philosophy_in_Lean";
  const api = "https://api.github.com/repos/" + repo;
  const web = "https://github.com/" + repo;
  const targetPattern = /^[a-z0-9-]+@v[1-9][0-9]*(?:\/(?:claim|route)\/[a-z0-9-]+)?$/;

  function draftURL(target, kind, title, wording, source) {
    if (!targetPattern.test(target)) throw Error("Invalid contribution target");
    const url = new URL(web + "/issues/new");
    url.searchParams.set("title", "[Atlas] " + title);
    url.searchParams.set("body", ["Atlas target: " + target, "Type: " + kind, "", wording,
      "", "Source or passage: " + (source || "Unspecified")].join("\n"));
    return url.href;
  }
  function targetOf(body) {
    const header = (body || "").split(/\r?\n/, 1)[0];
    const key = header.startsWith("Atlas target: ") ? header.slice(14) : "";
    return targetPattern.test(key) ? key : null;
  }
  async function pages(path, signal) {
    const rows = [];
    let page = 1;
    while (true) {
      const url = new URL(api + path);
      url.searchParams.set("per_page", "100");
      url.searchParams.set("page", String(page++));
      const res = await fetch(url, {signal, credentials:"omit", headers:{Accept:"application/vnd.github+json"}});
      if (!res.ok) throw Error("GitHub returned " + res.status + ". Retry later or open the discussions on GitHub.");
      const batch = await res.json();
      rows.push(...batch);
      if (batch.length < 100) return rows;
    }
  }
  async function load(state, signal) {
    const issues = await pages("/issues?state=" + state, signal);
    return issues.filter(i => !i.pull_request && targetOf(i.body)).map(i => ({
      id:i.number, target:targetOf(i.body), title:i.title, body:i.body, state:i.state,
      author:i.user?.login || "unknown", url:web + "/issues/" + i.number, comments:i.comments
    })).sort((a,b) => a.target.localeCompare(b.target) || a.id-b.id);
  }
  const quoted = value => String(value).split(/\r?\n/).map(l => "> " + l).join("\n");
  async function packet(items, signal) {
    const groups = new Map();
    for (const item of items) {
      if (!groups.has(item.target)) groups.set(item.target, []);
      const replies = item.comments ? await pages("/issues/" + item.id + "/comments", signal) : [];
      const block = ["### Contribution #" + item.id, "", "Status: " + item.state, item.url,
        "", "@" + item.author, quoted(item.title), quoted(item.body)];
      for (const reply of replies) block.push("", "Reply #" + reply.id + " · @" + (reply.user?.login || "unknown"), quoted(reply.body));
      groups.get(item.target).push(block.join("\n"));
    }
    return ["# Philosophy Atlas · editorial review packet",
      "Exported " + new Date().toISOString() + ". Items are grouped by their original target version.",
      "Quoted remarks are contributor material. Check sources and the current revision before proposing an edit.",
      ...Array.from(groups, ([key, rows]) => "## " + key + "\n\n" + rows.join("\n\n"))].join("\n\n") + "\n";
  }
  return {web, draftURL, targetOf, load, packet};
})();
if (typeof module !== "undefined") module.exports = AtlasEditorial;
