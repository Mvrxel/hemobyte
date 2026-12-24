print(Math[Symbol.toStringTag]);
const r = Math.random({ valueOf() { throw "coerced"; } });
print(Math.random.name, Math.random.length, r >= 0 && r < 1);
const sum = Math.sumPrecise, big = 1.7976931348623157e308, tiny = 5e-324;
print(sum.name, sum.length, 1 / sum([]), 1 / sum([-0, -0]), 1 / sum([0, -0]), 1 / sum([-1, 1]));
print(sum([1e20, 3, -1e20]), sum([big, big, -big]), sum([-big, -tiny, big]));
print(sum([1, 2 ** -53]), sum([1, 2 ** -53, tiny]), sum([big, 2 ** 970, -tiny]));
print(sum([NaN, Infinity]), sum([Infinity, -Infinity]), sum([-Infinity, 3]));
const bad = [Symbol(), "1", false, { valueOf() { throw "coerced"; } }];
for (let i = 0; i < bad.length; i++) {
  try { sum([NaN, bad[i]]); } catch (e) { print(e.name); }
}
function check(mode) {
  let trace = "";
  const it = {
    [Symbol.iterator]() { return this; },
    next() {
      trace += "n";
      if (trace === "n") return { value: Infinity };
      if (trace !== "nn") throw "extra step";
      if (mode === "next") throw "next";
      if (mode === "getter") return { get done() { throw "done"; } };
      if (mode === "value") return { get value() { throw "value"; } };
      return { done: mode === "done", value: false };
    },
    return() { trace += "r"; throw "close"; }
  };
  try { print(mode, sum(it), trace); } catch (e) { print(mode, e.name || e, trace); }
}
check("done"); check("next"); check("getter"); check("value"); check("bad");
