// Symbols convert to booleans and property keys only. Needs: operators, Object(), Number, String, templates, BigInt.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + String(f()); } catch (e) { return e.name; } }
const s = Symbol("c"), w = Object(s);
is("to boolean", [!s, !!s, s ? 1 : 2, s && 3, Boolean(s)], "false,true,1,3,true");
is("to string", [() => s + "", () => "" + s, () => `${s}`, () => [s].join(), () => "a".concat(s), () => new String(s), () => "abc".indexOf(s), () => parseInt(s)].map(err), "TypeError,TypeError,TypeError,TypeError,TypeError,TypeError,TypeError,TypeError");
is("to number", [() => +s, () => -s, () => ~s, () => s * 1, () => s | 0, () => s < 1, () => s >= s, () => Number(s), () => Math.abs(s), () => isNaN(s), () => { let x = s; x++; }, () => s * 1n, () => BigInt(s)].map(err), "TypeError,TypeError,TypeError,TypeError,TypeError,TypeError,TypeError,TypeError,TypeError,TypeError,TypeError,TypeError,TypeError");
is("plus", [() => s + 1, () => s + s, () => w + "", () => 1 + w].map(err), "TypeError,TypeError,TypeError,TypeError");
is("equality never converts", [s == "Symbol(c)", s == NaN, s == true, s == null, s != undefined, "c" == s], "false,false,false,false,true,false");
is("wrapper", [w == s, s == w, w === s, w == w, w == Object(s), typeof w, w instanceof Symbol, s instanceof Symbol, Object(w) === w], "true,true,false,true,false,object,true,false,true");
is("Object.is, includes, indexOf", [Object.is(s, w), [s].includes(s), [s].indexOf(s), [w].indexOf(s)], "false,true,0,-1");
is("switch", (() => { switch (s) { case Symbol("c"): return 1; case w: return 2; case s: return 3; } })(), "3");
is("map keys", (m => [m.get(s), m.get(Symbol("c")), m.has(w)])(new Map([[s, 1]])), "1,,false");
is("not iterable", [err(() => [...s]), err(() => new Symbol.iterator())], "TypeError,TypeError");
is("sort needs strings", err(() => [s, s].sort()), "TypeError");
is("prototype methods", [Object.prototype.toString.call(s), s.constructor === Symbol, s.hasOwnProperty("description"), err(() => s.toLocaleString())], "[object Symbol],true,false,no error Symbol(c)");
