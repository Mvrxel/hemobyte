// Identity, registry and descriptions. Needs: Symbol, accessors, try, arrays.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + String(f()); } catch (e) { return e.name; } }
const a = Symbol("x"), b = Symbol("x");
is("identity", [a === a, a === b, a == b, typeof a, Object.is(a, a)], "true,false,false,symbol,true");
is("descriptions", [a.description, Symbol("").description === "", Symbol().description === undefined, Symbol(undefined).description === undefined, Symbol(null).description, Symbol(1.50).description], "x,true,true,true,null,1.5");
is("text", [a.toString(), String(a), Symbol().toString(), Symbol("").toString(), Symbol("é中").toString()], "Symbol(x),Symbol(x),Symbol(),Symbol(),Symbol(é中)");
is("description converts objects once", (() => { let n = 0; const s = Symbol({ toString() { n++; return "o"; } }); return [s.description, s.description, n]; })(), "o,o,1");

is("registry", [Symbol.for("x") === Symbol.for("x"), Symbol.for("x") === a, Symbol.for("a" + "b") === Symbol.for("ab"), Symbol.for(5) === Symbol.for("5")], "true,false,true,true");
is("registry names", [Symbol.keyFor(Symbol.for("x")), Symbol.for("x").description, Symbol.keyFor(a), Symbol.keyFor(Symbol()), Symbol.keyFor(Symbol.for("")) === "", Symbol.keyFor(Symbol.for())], "x,x,,,true,undefined");
is("same text, not registered", Symbol.keyFor(Symbol(Symbol.for("y").description)), "undefined");
is("well-known symbols are not registered", [Symbol.for("Symbol.iterator") === Symbol.iterator, Symbol.keyFor(Symbol.iterator), Symbol.iterator.description], "false,,Symbol.iterator");
is("keyFor wants a symbol", [err(() => Symbol.keyFor("x")), err(() => Symbol.keyFor()), err(() => Symbol.keyFor(Object(Symbol.for("x"))))], "TypeError,TypeError,TypeError");
is("no string conversion", [err(() => Symbol(a)), err(() => Symbol.for(a))], "TypeError,TypeError");
is("not a constructor", [err(() => new Symbol()), err(() => new (class extends Symbol {})()), err(() => Reflect.construct(Symbol, []))], "TypeError,TypeError,TypeError");
is("a description runs before nothing is registered", err(() => Symbol.for({ toString() { throw new RangeError(); } })), "RangeError");

const many = [];
for (let i = 0; i < 500; i++) many.push(Symbol("s" + i));
is("many stay distinct", [new Set(many).size, many[0].description, many[499].description], "500,s0,s499");
let lost = 0;
for (let i = 0; i < 500; i++) if (Symbol.for("r" + i) !== Symbol.for("r" + i) || Symbol.for("r" + i).description !== "r" + i) lost++;
is("a large registry", lost, "0");
