// What the core and built-ins look up under well-known symbols. Needs: classes, arrays, Map, instanceof, iterators, with.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + String(f()); } catch (e) { return e.name; } }
const log = [];
const conv = { [Symbol.toPrimitive](hint) { log.push(hint); return hint === "number" ? 7 : "p"; }, toString() { return "no"; }, valueOf() { return "no"; } };
is("toPrimitive", [+conv, `${conv}`, conv + 1, conv * 2, conv == "p", conv < 8, { p: "key" }[conv], new Date(conv) > 0, log.splice(0)], "7,p,p1,14,true,true,key,false,number,string,default,number,default,number,string,default");
is("toPrimitive refusals", [err(() => +{ [Symbol.toPrimitive]: 1 }), err(() => +{ [Symbol.toPrimitive]() { return {}; } }), +{ [Symbol.toPrimitive]: null, valueOf: () => 3 }, +{ [Symbol.toPrimitive]: undefined, valueOf: () => 4 }], "TypeError,TypeError,3,4");
is("Date toPrimitive", [typeof (new Date(0) + 1), typeof (new Date(0) - 1), err(() => Date.prototype[Symbol.toPrimitive].call(new Date(0), "any"))], "string,number,TypeError");

const tag = o => Object.prototype.toString.call(o);
is("toStringTag", [tag({ [Symbol.toStringTag]: "T" }), tag({ [Symbol.toStringTag]: 1 }), tag(Object.assign([], { [Symbol.toStringTag]: "L" })), tag(Object.assign([], { [Symbol.toStringTag]: null })), tag(new (class { get [Symbol.toStringTag]() { return "G"; } })()), tag(new Map()), tag(Math), tag(JSON), tag(function* () {}())], "[object T],[object Object],[object L],[object Array],[object G],[object Map],[object Math],[object JSON],[object Generator]");

class Even { static [Symbol.hasInstance](v) { return v % 2 === 0 ? "yes" : 0; } }
is("hasInstance", [2 instanceof Even, 3 instanceof Even, err(() => 1 instanceof { [Symbol.hasInstance]: 1 }), 1 instanceof { [Symbol.hasInstance]: () => true }, err(() => 1 instanceof {})], "true,false,TypeError,true,TypeError");
function F() {}
is("Function.prototype[Symbol.hasInstance]", [F[Symbol.hasInstance](new F()), F[Symbol.hasInstance](1), Function.prototype[Symbol.hasInstance].call({}, {}), new F() instanceof F.bind(null)], "true,false,false,true");

const like = { length: 2, 0: "a", 1: "b" };
is("isConcatSpreadable", [[].concat(like).length, [].concat({ ...like, [Symbol.isConcatSpreadable]: true }).join(), [].concat(Object.assign([1, 2], { [Symbol.isConcatSpreadable]: false })).length, [].concat(Object.assign([1, 2], { [Symbol.isConcatSpreadable]: undefined })).length], "1,a,b,1,2");

class List extends Array {}
class Plain extends Array { static get [Symbol.species]() { return Array; } }
const kind = o => o.constructor.name;
is("species", [Array, Map, Set, Promise, RegExp].map(C => C[Symbol.species] === C && Object.getOwnPropertyDescriptor(C, Symbol.species).get.name).join(), "get [Symbol.species],get [Symbol.species],get [Symbol.species],get [Symbol.species],get [Symbol.species]");
is("species use", [kind(new List(1, 2).map(x => x)), kind(new Plain(1, 2).map(x => x)), kind(new Plain(1, 2).filter(x => x)), kind(new List(1, 2).slice(1)), (a => (a.constructor = { [Symbol.species]: null }, a.map(x => x).constructor === Array))([1]), (a => (a.constructor = undefined, a.map(x => x).constructor === Array))([1]), err(() => { const a = [1]; a.constructor = 1; a.map(x => x); })], "List,Array,Array,List,true,true,TypeError");

const count = { *[Symbol.iterator]() { yield 1; yield 2; } };
is("iterator", [[...count], Math.max(...count), Array.from(count).length, (([x, y]) => x + y)(count), new Set(count).size, err(() => [...{ [Symbol.iterator]: 1 }]), err(() => [...{ [Symbol.iterator]: () => 1 }])], "1,2,2,2,3,2,TypeError,TypeError");
is("shared iterator functions", [Array.prototype[Symbol.iterator] === Array.prototype.values, Map.prototype[Symbol.iterator] === Map.prototype.entries, Set.prototype[Symbol.iterator] === Set.prototype.values, Set.prototype.keys === Set.prototype.values, String.prototype[Symbol.iterator].name, [][Symbol.iterator]()[Symbol.iterator]().next().done], "true,true,true,true,[Symbol.iterator],true");

const scope = { x: "in", y: "in", [Symbol.unscopables]: { x: true, y: false } };
is("unscopables", new Function("scope", "let x = 'out', y = 'out'; with (scope) { return x + ',' + y; }")(scope), "out,in");
is("Array.prototype[Symbol.unscopables]", [Object.getPrototypeOf(Array.prototype[Symbol.unscopables]), ["values", "keys", "flat", "map"].map(k => Array.prototype[Symbol.unscopables][k])], ",true,true,true,");
