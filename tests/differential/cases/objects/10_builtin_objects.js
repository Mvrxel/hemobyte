// Own properties of functions, classes, strings, arguments and symbols. Needs: Reflect.ownKeys, classes, arguments, Symbol.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + f(); } catch (e) { return e.name; } }
const keys = o => Reflect.ownKeys(o).map(String).join();
const flags = (o, k) => { const d = Object.getOwnPropertyDescriptor(o, k); return (d.writable ? "w" : "-") + (d.enumerable ? "e" : "-") + (d.configurable ? "c" : "-"); };
const s1 = Symbol("s1"), s2 = Symbol("s2");
is("symbols last", keys({ [s2]: 1, b: 1, [s1]: 1, 1: 1, a: 1 }), "1,b,a,Symbol(s2),Symbol(s1)");
is("assign order", (() => { const l = []; Object.assign({}, { [s1]: 1, get b() { l.push("b"); }, get 2() { l.push(2); }, get a() { l.push("a"); } }); return l; })(), "2,b,a");
is("class", keys(class { static z() {} static 1() {} static a = 1; static [s1] = 2; }), "1,length,name,prototype,z,a,Symbol(s1)");
is("arrow and method", [keys(() => 1), keys({ m() {} }.m)], "length,name,length,name");
is("function flags", ["length", "name", "prototype"].map(k => flags(function f() {}, k)), "--c,--c,w--");
is("class prototype flags", [flags(class {}, "prototype"), flags(class { m() {} }.prototype, "m"), flags(class {}.prototype, "constructor")], "---,w-c,w-c");
is("delete name", (f => (delete f.name, f.name + "|" + keys(f)))(() => 1), "|length");
const str = Object("ab"); str[5] = 1; str.x = 1; str[2] = 1;
is("string object", [keys(str), flags(str, 0), flags(str, "length")], "0,1,2,5,length,x,-e-,---");

function mapped(a, b) { arguments[0] = "w"; b = "v"; return [a, arguments[1], arguments.length, keys(arguments)].join(); }
is("mapped arguments", mapped(1, 2, 3), "w,v,3,0,1,2,length,callee,Symbol(Symbol.iterator)");
function unmap(a) { delete arguments[0]; arguments[0] = "x"; return a; }
is("delete breaks the link", unmap(1), "1");
function lock(a) { Object.defineProperty(arguments, 0, { writable: false }); a = 2; return arguments[0]; }
is("read-only breaks the link", lock(1), "1");
function extra(a) { arguments[0] = 5; return a; }
is("missing argument is not linked", String(extra()), "undefined");
function plain(a) { "use strict"; arguments[0] = 9; return a; }
is("strict is not linked", plain(1), "1");

is("__proto__ in a literal", [Object.keys({ __proto__: null }).length, Object.keys({ ["__proto__"]: 1 }), Object.getPrototypeOf({ "__proto__": Array.prototype }) === Array.prototype], "0,__proto__,true");
is("cycle refused", err(() => { const x = {}, y = Object.create(x); Object.setPrototypeOf(x, y); }), "TypeError");
is("fixed prototype", [err(() => Object.setPrototypeOf(Object.preventExtensions({}), null)), Reflect.setPrototypeOf(Object.prototype, null), Reflect.setPrototypeOf(Object.prototype, {})], "TypeError,true,false");
