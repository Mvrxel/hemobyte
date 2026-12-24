// One access site sees many shapes. Needs: functions, literals, delete, Object.create.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + f(); } catch (e) { return e.name; } }
function get(o) { return o.x; }
function set(o, v) { o.x = v; }

const a = { x: 1, y: 2 }, b = { y: 3, x: 4 };
is("slot order", [get(a), get(b), get(a), get(b)], "1,4,1,4");

const proto = { x: "p" }, mid = Object.create(proto), leaf = Object.create(mid);
is("inherited", [get(leaf), get(leaf)], "p,p");
proto.x = "q";
is("prototype value changed", get(leaf), "q");
mid.x = "m";
is("shadow added between", get(leaf), "m");
delete mid.x;
is("shadow removed", get(leaf), "q");
delete proto.x;
is("holder lost it", get(leaf), "undefined");
Object.prototype.x = "root";
is("miss becomes hit", get(leaf), "root");
delete Object.prototype.x;
is("hit becomes miss", get(leaf), "undefined");
proto.x = "again";
leaf.x = undefined;
is("own undefined shadows", get(leaf), "undefined");
delete leaf.x;
is("own removed", get(leaf), "again");

const s1 = { x: 0 }, s2 = { x: 0 };
set(s1, 1); set(s2, 2);
Object.defineProperty(s1, "x", { writable: false });
set(s1, 9); set(s2, 9);
is("flags are per object", [s1.x, s2.x], "1,9");
const g1 = { x: 0 }, g2 = { x: 0 };
set(g1, 1); set(g2, 1);
let calls = 0;
Object.defineProperty(g1, "x", { get() { return "got" + calls; }, set(v) { calls += v; } });
set(g1, 5); set(g2, 5);
is("data to accessor", [get(g1), get(g2), calls], "got5,5,5");

const n1 = {}, n2 = {}, n3 = Object.preventExtensions({});
set(n1, 1); set(n2, 2); set(n3, 3);
is("add transition", [n1.x, n2.x, n3.x], "1,2,");
const add = Object.create({});
set(Object.create(Object.getPrototypeOf(add)), 1);
Object.defineProperty(Object.getPrototypeOf(add), "x", { set(v) { this.seen = v; }, configurable: true });
set(add, 7);
is("setter appears after a cached add", [Object.keys(add), add.seen], "seen,7");

const p1 = { x: "one" }, p2 = { x: "two" }, child = Object.create(p1);
get(child); get(child);
Object.setPrototypeOf(child, p2);
is("prototype swapped", get(child), "two");
const top1 = Object.create(null), top2 = { x: "deep" }, low = Object.create(top1);
get(low);
Object.setPrototypeOf(top1, top2);
is("grandparent swapped", get(low), "deep");

// An array and an ordinary object that inherits from Array.prototype may start from the same shape.
function len(o) { return o.length; }
function cut(o) { o.length = 1; return Object.keys(o).length + ":" + o.length; }
const like = () => Object.create(Array.prototype);
is("array length after array-likes", [len(like()), len(like()), len([1, 2, 3])], "0,0,3");
is("setting it after array-likes", [cut(like()), cut(like()), cut([1, 2, 3])], "1:1,1:1,1:1");

const many = [];
for (let i = 0; i < 40; i++) { const o = {}; o["k" + i] = i; o.x = i; many.push(o); }
let sum = 0;
for (let r = 0; r < 3; r++) for (const o of many) sum += get(o);
is("forty shapes", sum, "2340");

// Built-ins as receivers of an inherited read that is cached by then.
Object.prototype.x = "root";
const builtIns = [Math, JSON, Reflect, globalThis, Array.prototype, String.prototype, Map.prototype, Object, Uint8Array];
is("inherited through built-ins", [...builtIns, ...builtIns].map(get).every((v) => v === "root"), "true");
is("built-ins shadow it", builtIns.map((o) => { get(o); o.x = "own"; const own = get(o); delete o.x; return own + get(o); }).every((v) => v === "ownroot"), "true");
delete Object.prototype.x;
