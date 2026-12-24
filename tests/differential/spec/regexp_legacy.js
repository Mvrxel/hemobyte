// proposal-regexp-legacy-features: b a c 1 true TypeError TypeError. Both QuickJS pins: undefined undefined undefined undefined false undefined /z/.
const results = [];
/b(1)?/.exec("0b1"); "ab1c".replace(/b(1)/, "");
results.push(RegExp.lastMatch && RegExp.lastMatch[0], RegExp.leftContext, RegExp.rightContext, RegExp.$1, "$&" in RegExp);
const derived = new (class extends RegExp {})("d");
derived.exec("d");
for (const use of [() => RegExp.$1, () => derived.compile("z")]) { try { results.push(String(use())); } catch (e) { results.push(e.name); } }
print(results.map(String).join(" "));
