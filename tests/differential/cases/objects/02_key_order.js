// Own key order. Needs: Object.keys, Object.getOwnPropertyNames, delete, for-in, computed keys.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + f(); } catch (e) { return e.name; } }
const o = {};
for (const k of ["b", "4294967295", "4294967294", "2147483648", "2147483647", "10", "9", "01", "-0", "-1", "1.5", "0", "a", ""]) o[k] = 1;
is("index keys first", Object.keys(o).join("|"), "0|9|10|2147483647|2147483648|4294967294|b|4294967295|01|-0|-1|1.5|a|");
is("numeric spellings", Object.keys({ [1e3]: 0, [-0]: 0, [1e21]: 0, 0x10: 0, [4294967296]: 0 }).join("|"), "0|16|1000|1e+21|4294967296");

const d = { a: 1, b: 2, c: 3 };
delete d.a; d.a = 4;
is("delete and add goes last", Object.keys(d), "b,c,a");
d.b = 9;
Object.defineProperty(d, "b", { get() { return 1; }, enumerable: true });
is("redefinition keeps its place", Object.keys(d), "b,c,a");

const fn = x => x;
fn.note = 1;
Object.defineProperty(fn, "name", { enumerable: true });
Object.defineProperty(fn, "length", { enumerable: true });
is("function keys predate assignment", Object.keys(fn), "length,name,note");
is("function entries", Object.entries(fn).map(e => e[0]), "length,name,note");
function Receiver() {}
Reflect.set({}, "note", 2, Receiver);
is("function receiver", Reflect.ownKeys(Receiver), "length,name,prototype,note");
delete Receiver.name;
Object.defineProperty(Receiver, "name", { value: "again" });
is("recreated function name", Reflect.ownKeys(Receiver), "length,prototype,note,name");

const big = {};
for (let i = 0; i < 40; i++) big["k" + i] = i;
for (let i = 0; i < 40; i++) if (i % 4) delete big["k" + i];
big.k1 = "new"; big[5] = "five";
is("many deletes", Object.keys(big), "5,k0,k4,k8,k12,k16,k20,k24,k28,k32,k36,k1");
is("many deletes, values", Object.keys(big).map(k => big[k]), "five,0,4,8,12,16,20,24,28,32,36,new");

const arr = ["x", , "z"];
arr.name = 1; arr[5] = "w"; arr["01"] = 2;
is("array names", Object.getOwnPropertyNames(arr), "0,2,5,length,name,01");
const dense = [7, 8]; dense.tag = 1;
is("dense array names", Object.getOwnPropertyNames(dense), "0,1,length,tag");
Object.defineProperty(dense, 0, { enumerable: false });
is("after one element slows down", [Object.getOwnPropertyNames(dense), Object.keys(dense)], "0,1,length,tag,1,tag");

const base = { z: 1, 3: 1, shared: 1, hidden: 1 };
const derived = Object.create(base);
derived.y = 1; derived[7] = 1; derived[2] = 1; derived.shared = 2;
Object.defineProperty(derived, "hidden", { value: 1, enumerable: false });
const seen = [];
for (const k in derived) seen.push(k);
is("for-in order and shadowing", seen, "2,7,y,shared,3,z");
is("JSON order", JSON.stringify({ b: 1, 2: 1, a: 1, 1: 1 }), '{"1":1,"2":1,"b":1,"a":1}');
