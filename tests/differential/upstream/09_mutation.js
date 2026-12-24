// Code called by an operation changes the object under it. Needs: callbacks, valueOf, accessors, for-in, for-of.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + f(); } catch (e) { return e.name; } }
const cut = (a, n, r) => ({ valueOf() { a.length = n; return r; } });
let a, log;
a = [1, 2, 3, 4]; is("indexOf start argument truncates", a.indexOf(4, cut(a, 1, 0)), "-1");
a = [1, 2, 3, 4]; is("includes sees undefined past the cut", a.includes(undefined, cut(a, 1, 0)), "true");
a = [1, 2, 3, 4]; is("slice after a cut", (r => r.length + " " + (1 in r))(a.slice(0, cut(a, 1, 4))), "4 false");
a = [1, 2, 3, 4]; is("fill after a cut", (a.fill(0, 0, cut(a, 1, 4)), a), "0,0,0,0");
a = [1, 2, 3, 4]; is("splice after a cut", [(r => r.length + " " + (1 in r))(a.splice(0, cut(a, 1, 2))), a.length], "2 false,2");
a = [1, 2, 3]; is("join element truncates", (a[0] = { toString() { a.length = 1; return "x"; } }, a.join()), "x,,");
a = [1, 2, 3]; is("key conversion then read", a[{ toString() { a = ["new"]; return "0"; } }], "1");

a = [1, 2, 3]; log = [];
a.forEach((v, i) => { log.push(v); if (i === 0) { a.push(9); a[1] = "changed"; delete a[2]; } });
is("forEach: old length, current values", log, "1,changed");
a = [1, 2, 3]; is("map after truncation", (r => r.length + " " + (2 in r))(a.map(v => { a.length = 1; return v; })), "3 false");
a = [1, 2, 3]; log = []; for (const v of a) { log.push(v); if (a.length < 6) a.push(v * 10); }
is("for-of sees growth", log, "1,2,3,10,20,30");
a = [1, 2, 3]; log = []; for (const v of a) { log.push(v); a.shift(); }
is("for-of after shift", log, "1,3");
a = [3, 2, 1]; is("sort callback truncates", (a.sort((x, y) => { a.length = 0; return x - y; }), a), "1,2,3");
a = [1, 2, 3]; is("reduceRight", a.reduceRight((s, v, i) => { if (i === 1) a[0] = 100; return s + v; }), "105");

a = [0, 1, 2, 3];
Object.defineProperty(a, 1, { get() { a.length = 2; return "g"; }, configurable: true });
is("getter truncates concat", (r => r.length + " " + (2 in r) + " " + r[1])([].concat(a)), "4 false g");
a = [1, 2]; const it = a[Symbol.iterator](); it.next(); it.next(); it.next(); a.push(3);
is("finished iterator stays finished", it.next().done, "true");

const o = { a: 1, b: 2, c: 3 }; log = [];
for (const k in o) { log.push(k); delete o.b; o.z = 1; }
is("for-in skips deleted keys", log.filter(k => k !== "z"), "a,c");
const up = { p: 1, q: 2 }, down = Object.create(up); down.own = 1; log = [];
for (const k in down) { log.push(k); delete up.p; }
is("for-in, deleted in the prototype", log, "own,q");
const m = { get x() { delete this.x; this.x = "data"; return "once"; } };
is("getter replaces itself", [m.x, m.x], "once,data");
const w = { set x(v) { Object.defineProperty(this, "x", { value: v * 2, writable: true }); } };
w.x = 2; w.x = 5;
is("setter replaces itself", w.x, "5");

log = [];
const host = { get o() { log.push("o"); return this; }, set v(x) { log.push("v" + x); } };
const key = { toString() { log.push("k"); return "v"; } };
host.o[key] = (log.push("rhs"), 1);
host.o[key] += (log.push("rhs2"), 1);
is("order of effects", log, "o,rhs,k,v1,o,k,rhs2,vNaN");
let base; is("base checked before the key", (log = [], err(() => base[key]) + log.length), "TypeError0");
