print(hoisted() + " " + typeof later + " " + later);
function hoisted() { return "hoisted"; }
var later = 1;
function counter() { var n = 0; return function () { n = n + 1; return n; }; }
var one = counter(), two = counter();
one(); one(); two();
print(one() + " " + two());
var log = "";
function mark(name, value) { log += name; return value; }
function order(a, b, c) { return a + b * c; }
print(order(mark("a", 1), mark("b", 2), mark("c", 3)) + log);
log = ""; mark("l", 1) + mark("m", 2) * mark("r", 3) || mark("skipped", 0); print(log);
function defaults(a, b = a + 1, c = mark("d", b)) { return a + "," + b + "," + c; }
log = ""; print(defaults(1) + " " + defaults(1, undefined, null) + " " + defaults(1, 5, 6) + log);
function missing(a, b) { return typeof a + typeof b; }
print(missing(1) + missing(1, 2, 3));
let shadow = "outer"; { let shadow = "inner"; print(shadow); } print(shadow);
let result = "";
try { early; let early = 1; } catch (e) { result = "tdz"; }
print(result);
let f0, f1;
for (let i = 0; i < 2; i++) { if (i) f1 = () => i; else f0 = () => i; }
print(f0() + "" + f1());
var named = function self(n) { return n ? n * self(n - 1) : 1; };
print(named(10) + " " + named(20) + " " + named(25));
print((x => x * 2)(21) + " " + ((a, b) => { return a - b; })(1, 2));
function noReturn() {} print(noReturn());
