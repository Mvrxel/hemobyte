// Reads through a string value. Every function runs several times, because an engine may remember where a string or an
// object last had the property. Then the answer changes.
const S = String.prototype, O = Object.prototype;
const show = (name, f) => { let r; try { r = f(); } catch (e) { r = e instanceof Error ? e.name + ": " + e.message : e; } print(name, JSON.stringify(r)); };
const read = x => x.extra, call = x => x.extra(1), size = x => x.length, code = (x, i) => x.charCodeAt(i);
const strings = ["", "abc", "\u{1f49c}x", "x".repeat(300) + "y".repeat(300)];
const each = f => strings.map(x => f(x));
const warm = () => { for (let i = 0; i < 3; i++) { each(read); each(size); each(x => code(x, 0)); } };

show("absent", () => [each(read), each(size)]);
O.extra = "object"; show("on Object.prototype", () => [each(read), each(read)]);
S.extra = "string"; show("hidden by String.prototype", () => [each(read), each(read)]);
S.extra = "changed"; show("new value", () => each(read));
delete S.extra; show("uncovered again", () => [each(read), each(read)]);
Object.defineProperty(S, "extra", { configurable: true, get() { "use strict"; return typeof this; } }); show("strict getter", () => [each(read), each(read)]);
Object.defineProperty(S, "extra", { configurable: true, get() { return typeof this + this.length; } }); show("sloppy getter", () => each(read));
Object.defineProperty(S, "extra", { configurable: true, get() { delete S.extra; return "once"; } }); show("getter that goes away", () => [read("a"), read("a"), read("b")]);
S.extra = function (x) { "use strict"; return [typeof this, this.length, x]; }; show("method", () => [each(call), call("z")]);
delete S.extra; delete O.extra; show("gone", () => each(read));

const inner = Object.setPrototypeOf({ extra: "between" }, O);
warm(); Object.setPrototypeOf(S, inner); show("new prototype", () => [each(read), each(read)]);
inner.extra = "later"; show("its new value", () => each(read));
const seen = [];
Object.setPrototypeOf(S, new Proxy(O, { get(t, k, r) { seen.push(String(k), typeof r); return "trap"; } }));
show("proxy", () => [read("a"), read("a"), size("abc"), code("abc", 1), seen]);
Object.setPrototypeOf(S, O); show("restored", () => [each(read), code("abc", 1)]);

// One place that sees every kind of value
S.extra = "string"; Number.prototype.extra = "number"; Array.prototype.extra = "array";
const mixed = ["a", 1, [1, 2], new String("ab"), Object.assign(new String("cd"), { extra: "own" }), { extra: "object", length: "own length" }, "b", Object("c"), true, "d"];
show("mixed", () => [mixed.map(read), mixed.map(read), mixed.map(size), mixed.map(size)]);
show("undefined", () => read(undefined)); show("null", () => size(null));
delete Number.prototype.extra; delete Array.prototype.extra; delete S.extra;
show("mixed again", () => mixed.map(read));

// Built-in methods replaced and put back
const { charCodeAt } = S;
warm(); S.charCodeAt = function (i) { return "patched " + i + this; }; show("replaced", () => [code("ab", 0), code("ab", 1)]);
Object.defineProperty(S, "charCodeAt", { value: charCodeAt }); show("put back", () => [code("ab", 0), code("ab", 1)]);
show("borrowed", () => { const o = { charCodeAt, toString: () => "from object" }; return [code(o, 0), code("a", 0), code(o, 1), code(new String("q"), 0)]; });

// charCodeAt with every kind of index, and of string
const units = x => [-1, -0, 0, 1, x.length - 1, x.length, 2 ** 31, 2 ** 32, 0.9, 1.5, NaN, Infinity, "1", "x", null, undefined, true, { valueOf: () => 1 }].map(i => code(x, i));
const joined = (a, b) => { let r = a; for (let i = 0; i < 40; i++) r += b; return r; };
show("units", () => ["", "ab", "\xff\u0100", "\u{1f49c}", joined("\xe9", "xyz"), joined("a", "\u0100")].map(units).map(String));
show("other calls", () => ["ab".charCodeAt(1, 1), "ab".charCodeAt(), "ab".charCodeAt(1, 0), "ab".charCodeAt(...[1]), "ab".charCodeAt(...[]), "ab".charCodeAt.call("cd", 1), charCodeAt.bind("cd")(1), charCodeAt.call(12, 1)]);
show("symbol index", () => code("ab", Symbol()));
show("bigint index", () => { try { return code("ab", 1n); } catch (e) { return e.name; } });
show("no receiver", () => charCodeAt(0));
show("index that throws", () => code("ab", { valueOf() { throw "thrown"; } }));

// length never comes from the prototype, and long joins have it before they are flattened
const own = Object.getOwnPropertyDescriptor(S, "length");
Object.defineProperty(S, "length", { value: 99, configurable: true }); show("length", () => [each(size), size(S), size(Object.create(S))]);
Object.defineProperty(S, "length", own);
let rope = ""; for (let i = 0; i < 2000; i++) { rope += "abcdefghij"; if (rope.length !== (i + 1) * 10) throw new Error("length"); }
show("joined", () => [rope.length, code(rope, 19999), (rope + rope).length, ("é" + rope + "\u{1f49c}").length]);
O.NaN = "object"; const nan = x => [x.NaN, x.NaN][1];
show("numeric name", () => [nan("a"), nan("b")]);
Object.setPrototypeOf(S, { __proto__: O, NaN: "own" }); show("numeric name again", () => [nan("a"), nan("b")]);
Object.setPrototypeOf(S, O); delete O.NaN;
const first = x => { const { 0: head, length } = x; return [head, length]; };
Object.defineProperty(S, "0", { value: "inherited", configurable: true, writable: true });
show("destructured", () => [first("ab"), first("cd"), first(""), first(""), first(["e"]), first("fg")]);
delete S[0];
show("spread", () => { const r = [[..."ab"], [..."ab"]]; S[Symbol.iterator] = function* () { yield this.length; }; return [...r, [..."abc"]]; });
