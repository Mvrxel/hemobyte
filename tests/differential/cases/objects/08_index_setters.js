// Appending must notice inherited index properties. Needs: accessors on Array.prototype and Object.prototype.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + f(); } catch (e) { return e.name; } }
const def = Object.defineProperty;
let log = "", last = "", count = 0; // strings, because an array log would hit the setters under test
function note(s) { log += (log && ",") + s; last = s; count++; }
function append(a, v) { a[a.length] = v; return a; }
const warm = [];
for (let i = 0; i < 20; i++) append(warm, i);
is("warm", warm.length, "20");

def(Array.prototype, 2, { get() { return "G"; }, set(v) { note("set " + v + " " + this.length); }, configurable: true });
is("assignment calls the setter", [append([0, 1], "a").length, log], "2,set a 2");
is("push calls it, then sets length", [(x => (x.push("b"), x.length + " " + Object.hasOwn(x, 2) + " " + x[2]))([0, 1]), log], "3 false G,set a 2,set b 2");
is("literal, spread, map and concat define", [[0, 1, 2], [...[0, 1, 2]], [0, 1, 2].map(x => x), [0, 1].concat(2)].map(x => x[2]), "2,2,2,2");
is("existing element is written", (x => (x[2] = 5, x[2]))([0, 1, 2]), "5");
is("unshift goes through it", [(x => (x.unshift("n"), x.length + " " + Object.hasOwn(x, 2)))([0, 1]), count], "3 false,3");
is("a hole goes through it", [(x => (x[2] = 5, Object.hasOwn(x, 2)))([0, 1, , 3]), count], "false,4");
delete Array.prototype[2];
is("fast again", append([0, 1], "c")[2], "c");

def(Array.prototype, 0, { value: "ro", configurable: true });
is("inherited read-only element", [append([], 1).length, err(() => { "use strict"; append([], 1); [][0] = 1; }), err(() => [].push(1))], "0,TypeError,TypeError");
delete Array.prototype[0];

def(Object.prototype, 1, { set(v) { note("root " + v); }, configurable: true });
is("setter on Object.prototype", [append([0], "d").length, last], "1,root d");
is("objects too", [(x => (x[1] = 1, Object.keys(x).length))({}), last], "0,root 1");
delete Object.prototype[1];
is("gone", append([0], "e").length, "2");

const odd = Object.setPrototypeOf([0], def([], 1, { set(v) { note("own chain " + v); } }));
is("replaced prototype", [append(odd, "f").length, last], "1,own chain f");
class List extends Array { set 0(v) { note("list " + v); } }
const l = new List(); l[0] = 1;
is("subclass", [l.length, last], "0,list 1");
const bare = Object.setPrototypeOf([], null);
bare[0] = 1; bare[1] = 2;
is("no prototype", [bare.length, bare[2]], "2,");
