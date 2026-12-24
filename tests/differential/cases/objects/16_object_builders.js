var log = "";
var pair = {
    get 0() { log += "k"; return { toString() { log += "s"; return "__proto__"; } }; },
    get 1() { log += "v"; return 7; }
};
var o = Object.fromEntries([pair, ["a", 2], ["a", 3]]);
print(log + " " + o.__proto__ + " " + o.a + " " + (Object.getPrototypeOf(o) === Object.prototype));
var xs = [4, , 2];
var groups = Object.groupBy(xs, function (x, i) {
    if (i === 0) xs[3] = 9;
    return i % 2 ? "odd" : "__proto__";
});
print((Object.getPrototypeOf(groups) === null) + " " + groups.__proto__ + " " + groups.odd);
print(Object.groupBy("x😀x", function (c) { return c.length; })[2][0]);
// Two __proto__ entries are an error in an object, not in a pattern.
for (const source of [
    "(({ __proto__: a, __proto__: b }) => a === b)({})", "[{ __proto__: a, '__proto__': b }] = [{}]; a === b", "for ({ __proto__: a, __proto__: b } of [{}]); a === b",
    "({ __proto__: a, __proto__: b })", "[{ __proto__: a, __proto__: b }]", "({ a = { __proto__: b, __proto__: b } } = {})"
]) {
    var a = null, b;
    try { print(eval(source)); } catch (e) { print(e.name); }
}
