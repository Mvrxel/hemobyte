// Symbols as property keys. Needs: computed keys, Object.*, Reflect.ownKeys, for-in, JSON, spread, delete.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + String(f()); } catch (e) { return e.name; } }
const a = Symbol("k"), b = Symbol("k"), c = Symbol.for("k");
const o = { [a]: 1, z: 2, [b]: 3, 5: 4, k: 5, "Symbol(k)": 6 };
o[c] = 7;
is("separate slots", [o[a], o[b], o[c], o.k, o["Symbol(k)"], o[Symbol("k")]], "1,3,7,5,6,");
is("order", Reflect.ownKeys(o).map(k => typeof k === "symbol" ? [a, b, c].indexOf(k) : k), "5,z,k,Symbol(k),0,1,2");
const seen = []; for (const k in o) seen.push(k);
is("hidden from string listings", [Object.keys(o).length, Object.getOwnPropertyNames(o).length, seen.length, Object.entries(o).length, JSON.stringify(o)], '4,4,4,4,{"5":4,"z":2,"k":5,"Symbol(k)":6}');
is("getOwnPropertySymbols", Object.getOwnPropertySymbols(o).map(k => [a, b, c].indexOf(k)), "0,1,2");
is("copies", [{ ...o }[b], Object.assign({}, o)[c], (({ z, ...rest }) => rest[a])(o)], "3,7,1");
Object.defineProperty(o, a, { enumerable: false });
is("only enumerable symbols are copied", [Object.getOwnPropertySymbols({ ...o }).length, Object.getOwnPropertySymbols(Object.assign({}, o)).length], "2,2");
is("in, own, delete, add again", [a in o, Object.hasOwn(o, a), delete o[a], a in o, (o[a] = 8, Object.getOwnPropertySymbols(o).map(k => [a, b, c].indexOf(k)))], "true,true,true,false,1,2,0");
is("wrapper as key", [o[Object(b)], Object(b) in o, { [Object(b)]: 1 }[b]], "3,true,1");
is("array keeps its length", (x => (x[a] = 1, [x.length, Object.getOwnPropertySymbols(x).length, x.join()]))([1, 2]), "2,1,1,2");
const base = { get [a]() { return this.tag; }, set [b](v) { this.kept = v; } }, kid = Object.create(base);
kid.tag = "kid"; kid[b] = 9;
is("inherited accessors", [kid[a], kid.kept, Object.getOwnPropertySymbols(kid).length], "kid,9,0");
is("frozen", [err(() => { "use strict"; Object.freeze({ [a]: 1 })[a] = 2; }), err(() => { "use strict"; delete Object.freeze({ [a]: 1 })[a]; })], "TypeError,TypeError");
is("on a primitive", [a.nope, err(() => { a.nope = 1; return a.nope; }), err(() => { "use strict"; a.nope = 1; }), a[Symbol.toStringTag]], ",no error undefined,TypeError,Symbol");
const hidden = Symbol(); class Box { [hidden] = 1; static [hidden] = 2; [Symbol("m")]() {} }
is("class members", [new Box()[hidden], Box[hidden], Object.getOwnPropertySymbols(Box.prototype).length], "1,2,1");
is("JSON drops symbol values", JSON.stringify([{ x: a, y: 1 }, a, Object(a)]), '[{"y":1},null,{}]');
