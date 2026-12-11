/* Finite classical fragments only. Inputs are validated at publication. */
const AtlasLogic = (() => {
  function holds(formula, world) {
    if (typeof formula === "string") {
      if (!Object.hasOwn(world, formula)) throw Error("Unknown atom " + formula);
      return world[formula];
    }
    const [op, p, q] = formula;
    switch (op) {
      case "not": return !holds(p, world);
      case "and": return holds(p, world) && holds(q, world);
      case "or": return holds(p, world) || holds(q, world);
      case "implies": return !holds(p, world) || holds(q, world);
      default: throw Error("Unknown connective " + op);
    }
  }
  function worlds(atoms) {
    const keys = Object.keys(atoms);
    if (keys.length > 12) throw Error("Framework exceeds the finite checker limit.");
    return Array.from({length: 2 ** keys.length}, (_, row) =>
      Object.fromEntries(keys.map((key, i) => [key, Boolean(row & (1 << i))])));
  }
  function models(framework, formulas) {
    return worlds(framework.atoms).filter(w => formulas.every(f => holds(f, w)));
  }
  function consequence(framework, premises, target) {
    const candidates = models(framework, premises);
    if (!candidates.length) return {kind: "conflict"};
    const witness = candidates.find(w => !holds(target, w));
    return witness ? {kind: "countermodel", witness} : {kind: "follows", count: candidates.length};
  }
  function conflictCore(framework, choices) {
    if (models(framework, choices.map(c => c.formula)).length) return [];
    let core = choices.slice();
    for (const item of choices) {
      const smaller = core.filter(c => c !== item);
      if (!models(framework, smaller.map(c => c.formula)).length) core = smaller;
    }
    return core;
  }
  function notation(expr) {
    if (typeof expr === "string") return expr;
    if (expr[0] === "not") return "¬" + notation(expr[1]);
    return "(" + notation(expr[1]) + " " + ({implies:"→", and:"∧", or:"∨"})[expr[0]] + " " + notation(expr[2]) + ")";
  }
  return {holds, models, consequence, conflictCore, notation};
})();
if (typeof module !== "undefined") module.exports = AtlasLogic;
