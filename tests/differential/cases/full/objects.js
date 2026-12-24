const flags = (o, k) => { const d = Object.getOwnPropertyDescriptor(o, k); return d ? `${String(k)}:${"value" in d ? "value" : "accessor"}${d.writable ? "w" : ""}${d.enumerable ? "e" : ""}${d.configurable ? "c" : ""}` : "none"; };
const all = o => Reflect.ownKeys(o).map(k => flags(o, k)).join(" ");
const attempt = f => { try { return String(f()); } catch (e) { return e.name; } };
print(Reflect.ownKeys({ b: 1, 2: 1, a: 1, 1: 1, [Symbol("s")]: 1, "-1": 1, "01": 1, 4294967295: 1, 4294967294: 1 }).map(String).join());
print(all(function f(a, b) {})); print(all((a) => a)); print(all(class A { static x = 1; static m() {} })); print(all([1, , 3])); print(all("ab".split(""))); print(all(/x/g)); print(all(new Error("m")).replace(/ ?stack:\w+/, ""));
print(flags(globalThis, "undefined"), flags(globalThis, "Array"), flags(Math, "PI"), flags(Array.prototype, "map"), flags(Map.prototype, "size"));
const frozen = Object.freeze({ a: 1, nested: { b: 1 } });
print(attempt(() => { "use strict"; frozen.a = 2; }), attempt(() => { frozen.a = 2; return frozen.a; }), attempt(() => { "use strict"; delete frozen.a; }), (frozen.nested.b = 2, frozen.nested.b));
class Base { #secret = 1; static count = 0; constructor() { Base.count++; this.kind = new.target.name; } get secret() { return this.#secret; } set secret(v) { this.#secret = v; } static has(o) { return #secret in o; } toString() { return `Base(${this.#secret})`; } }
class Derived extends Base { field = this.kind + "!"; constructor(...args) { super(); this.args = args; } toString() { return "Derived<" + super.toString() + ">"; } static { this.ready = true; } }
const d = new Derived(1, 2); d.secret = 9;
print(`${d}`, d.field, String(d.args), Base.count, Base.has(d), Base.has({}), Derived.ready, Object.keys(d).join(), Derived.name, Derived.length);
print(attempt(() => Base()), attempt(() => new (class extends Base { constructor() {} })()), attempt(() => Object.create(Base.prototype).secret), attempt(() => null.x), attempt(() => undefined()), attempt(() => new (() => {})()));
const { a: { b = 5, ...others } = {}, ...more } = { a: { c: 1, d: 2 }, e: 3, f: 4 };
print(b, JSON.stringify(others), JSON.stringify(more));
var order = []; for (const k in Object.create({ inherited: 1, own: 1 }, { own: { value: 1, enumerable: false }, 5: { value: 1, enumerable: true } })) order.push(k); print(order.join());
const arr = [1, 2, 3]; arr.length = 1; arr[3] = 4; print(arr.length, 1 in arr, JSON.stringify(arr), attempt(() => { arr.length = -1; }));
print([10, 9, 1, , undefined, "b", "a"].sort().join("|"), [3, 1, 2].toSorted().join(), [1, [2, [3, [4]]]].flat(Infinity).join(), Array.from({ length: 3 }, (_, i) => i * i).join());
const people = Array.from({ length: 40 }, (_, i) => ({ i, key: i % 3 })); print(people.sort((x, y) => x.key - y.key).map(p => p.i).join());
print(JSON.stringify({ u: undefined, f() {}, n: NaN, z: -0, d: new Date(0), nested: [undefined, () => 1, Symbol()], s: "\u2028\ud800\n", toJSON: undefined }, null, 1));
print(JSON.stringify(JSON.parse('{"a":[1,2,{"b":null}],"__proto__":1,"a2":-0}', (k, v) => typeof v === "number" ? v + 1 : v)), attempt(() => JSON.parse("{'a':1}")), attempt(() => { const o = {}; o.o = o; JSON.stringify(o); }));
print([typeof Symbol.iterator, Symbol("d").toString(), Symbol.for("x") === Symbol.for("x"), Object(1n) == 1n, Object.is(NaN, NaN), [NaN].indexOf(NaN), [NaN].includes(NaN)].join());
label: { print([..."a😀b"].length, "a😀b".length, "ß".toUpperCase(), "İ".toLowerCase().length, "\u0041̊".normalize("NFC").length, "abc".at(-1), "a-b-c".split("-", 2).join(), "x".codePointAt(5)); }
print("2020-01-02".replace(/(?<y>\d+)-(?<m>\d+)-(?<d>\d+)/, "$<d>/$<m>/$<y>"), "aBc".replace(/b/i, "[$&$`$']"), [..."a1b22".matchAll(/[a-z](\d+)/g)].map(m => m.index + m[1]).join(), /(?<=\$)\d+/.exec("cost $42")[0], /\u{1f600}/u.test("😀"), "aaa".lastIndexOf("a", 1));
const re = /a/y; re.lastIndex = 1; print(re.test("ba"), re.lastIndex, re.test("ba"), re.lastIndex);
print(new Date(0).toISOString(), new Date(2020, 1, 30).getTime(), new Date("2020-02-30T00:00:00Z").getTime(), Date.UTC(99, 0), new Date(NaN).getTime(), attempt(() => new Date(NaN).toISOString()), new Date(8.64e15 + 1).getTime());
