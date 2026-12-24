// Assignment looks at the prototype chain but writes to the receiver. Needs: accessors, Reflect, classes.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + f(); } catch (e) { return e.name; } }
function sloppy(o, k, v) { o[k] = v; return Object.keys(o).join(); }
function strict(o, k, v) { "use strict"; o[k] = v; return Object.keys(o).join(); }

const base = { plain: 1, get only() { return this.tag; }, set both(v) { this.kept = v; }, get both() { return this.kept; } };
Object.defineProperty(base, "fixed", { value: 1 });
const kid = Object.create(base);
kid.tag = "kid";
is("getter receiver", kid.only, "kid");
is("inherited data is shadowed", [sloppy(kid, "plain", 2), base.plain], "tag,plain,1");
is("inherited setter", [sloppy(kid, "both", 3), base.kept, kid.both], "tag,plain,kept,,3");
is("inherited read-only, sloppy", [sloppy(kid, "fixed", 3), kid.fixed], "tag,plain,kept,1");
is("inherited read-only, strict", err(() => strict(kid, "fixed", 3)), "TypeError");
is("no setter, strict", err(() => strict(kid, "only", 3)), "TypeError");
Object.defineProperty(kid, "fixed", { value: 4, enumerable: true });
is("define ignores the chain", kid.fixed, "4");
is("frozen, strict add", err(() => strict(Object.freeze({}), "a", 1)), "TypeError");
is("fixed, strict delete", err(() => { "use strict"; delete base.fixed; }), "TypeError");
is("fixed, sloppy delete", delete base.fixed, "false");
is("null and undefined", [err(() => null.x), err(() => { undefined.x = 1; })], "TypeError,TypeError");

Object.defineProperty(Number.prototype, "who", { get() { "use strict"; return typeof this; }, set(v) { "use strict"; print("set on " + typeof this + " " + v); }, configurable: true });
Object.defineProperty(Number.prototype, "loose", { get() { return typeof this; }, configurable: true });
(5).who = 6;
is("primitive receiver", [(5).who, (5).loose], "number,object");
is("primitive add", [err(() => { (5).nope = 1; return 0; }), err(() => { "use strict"; (5).nope = 1; })], "no error 0,TypeError");
is("string elements", [err(() => { "ab"[0] = "z"; return "ab"[0]; }), err(() => { "use strict"; "ab"[0] = "z"; }), err(() => { "use strict"; "ab".length = 1; })], "no error a,TypeError,TypeError");
delete Number.prototype.who; delete Number.prototype.loose;

const r = {};
is("Reflect.set writes to the receiver", [Reflect.set({ x: 1 }, "x", 2, r), r.x, Object.getOwnPropertyDescriptor(r, "x").enumerable], "true,2,true");
const hid = Object.defineProperty({}, "x", { value: 1, writable: true });
is("existing receiver flags stay", [Reflect.set({ x: 1 }, "x", 2, hid), hid.x, Object.keys(hid).length], "true,2,0");
is("receiver accessor refuses", Reflect.set({ x: 1 }, "x", 2, { set x(v) { print("not called"); } }), "false");
is("receiver read-only refuses", Reflect.set({}, "x", 2, Object.freeze({ x: 1 })), "false");
is("receiver primitive refuses", Reflect.set({}, "x", 2, 1), "false");
is("Reflect.get receiver", Reflect.get(base, "only", { tag: "other" }), "other");
const list = [];
is("array receiver", [Reflect.set({}, 2, "c", list), list.length, 0 in list, Reflect.set({}, "length", 1, list), list.length, 2 in list], "true,3,false,true,1,false");
is("array target, object receiver", [Reflect.set([1, 2], "length", 0, r), r.length], "true,0");

class A { get v() { return "A" + this.n; } set v(x) { this.n = x; } }
class B extends A { get v() { return super.v + "!"; } set v(x) { super.v = x + 1; super.own = x; } }
const inst = new B(); inst.v = 1;
is("super uses this", [inst.v, Object.keys(inst), Object.hasOwn(A.prototype, "own")], "A2!,n,own,false");
