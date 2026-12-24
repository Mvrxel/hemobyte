// Symbols with the language core only. Needs: Symbol, computed keys, spread, accessors, instanceof, try. No other built-ins.
function is(name, got, want) { print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + f(); } catch (e) { return e.name + ": " + e.message; } }
const a = Symbol("k"), b = Symbol("k"), c = Symbol.for("k"), none = Symbol();
is("identity", "" + (a === a) + (a === b) + (a == b) + (Symbol.for("k") === c) + typeof a, "truefalsefalsetruesymbol");
is("text", a.toString() + none.toString() + a.description + none.description + Symbol.keyFor(c) + Symbol.keyFor(a), "Symbol(k)Symbol()kundefinedkundefined");

// A symbol key must never reach the slot of a string, whatever strings exist.
const names = {}; for (let i = 0; i < 200; i++) names["n" + i] = i;
const o = { [a]: 1, k: 2, [b]: 3, 5: 4 }; o[c] = 5; o["Symbol(k)"] = 6;
is("separate slots", "" + o[a] + o.k + o[b] + o[5] + o[c] + o["Symbol(k)"] + o[none] + names[a] + names[Symbol.iterator], "123456undefinedundefinedundefined");
let hits = 0; for (let i = 0; i < 200; i++) { const s = Symbol("n" + i); if (names[s] !== undefined || s in names) hits++; names[s] = -i; if (names["n" + i] !== i || names[s] !== -i) hits++; }
is("200 symbols beside 200 names", hits, 0);
const copy = { ...o };
is("spread copies symbols", "" + copy[a] + copy[b] + copy[c], "135");
is("in and delete", "" + (a in o) + delete o[a] + (a in o) + o.k + o[b], "truetruefalse23");
is("accessors", (() => { let kept; const x = { tag: "t", get [a]() { return this.tag; }, set [b](v) { kept = v; } }; x[b] = 9; return x[a] + kept; })(), "t9");
is("a wrapper key is converted", { [a]: "w" }[{ [Symbol.toPrimitive]: () => a }], "w");

let log = "";
const conv = { [Symbol.toPrimitive](hint) { log += hint + ";"; return hint === "number" ? 7 : "p"; }, toString() { return "no"; }, valueOf() { return "no"; } };
is("toPrimitive", "" + +conv + `${conv}` + (conv + 1) + conv * 2 + (conv == "p") + (conv < 8) + { p: "key" }[conv], "7pp114truetruekey");
is("hints", log, "number;string;default;number;default;number;string;");
is("null and undefined hooks fall back", +{ [Symbol.toPrimitive]: null, valueOf: () => 3 } + +{ [Symbol.toPrimitive]: undefined, valueOf: () => 4 }, 7);
is("hook receiver", (() => { const x = { [Symbol.toPrimitive]() { return this === x ? 1 : 0; } }; return +x; })(), 1);
is("not callable", err(() => +{ [Symbol.toPrimitive]: 1 }), "TypeError: not a function");
is("returns an object", (() => { try { return +{ [Symbol.toPrimitive]() { return {}; } }; } catch (e) { return e.name; } })(), "TypeError");

is("hasInstance", "" + (2 instanceof { [Symbol.hasInstance]: v => v % 2 === 0 ? "yes" : 0 }) + (3 instanceof { [Symbol.hasInstance]: v => v % 2 === 0 ? "yes" : 0 }), "truefalse");
is("hasInstance not callable", err(() => 1 instanceof { [Symbol.hasInstance]: 1 }), "TypeError: not a function");
is("plain right operand", err(() => 1 instanceof {}), "TypeError: invalid 'instanceof' right operand");
function F() {} is("functions without a hook", "" + (new F() instanceof F) + ({} instanceof F) + (1 instanceof F), "truefalsefalse");
F.prototype = 1; is("a primitive never reads prototype", "" + (1 instanceof F), "false");

is("no conversion", [err(() => a + ""), err(() => `${a}`), err(() => +a), err(() => a < 1), err(() => Symbol(a))][0], "TypeError: cannot convert symbol to string");
is("number", err(() => +a), "TypeError: cannot convert symbol to number");
is("not a constructor", err(() => new Symbol())[0], "T");
is("messages", err(() => { "use strict"; ({ get [a]() { return 1; } })[a] = 2; }), "TypeError: no setter for property");
is("set on undefined", err(() => { let u; u[a] = 1; }), "TypeError: cannot set property 'k' of undefined");
is("read on undefined", err(() => { let u; u[a]; })[0], "T");
is("on a primitive", "" + a.nope + (() => { a.nope = 1; return a.nope; })() + a[Symbol.toStringTag], "undefinedundefinedSymbol");
