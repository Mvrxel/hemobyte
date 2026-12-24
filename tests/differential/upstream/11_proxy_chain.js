// A proxy as prototype, target or receiver shows every internal step. Needs: Proxy, Reflect.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + f(); } catch (e) { return e.name; } }
let log = [];
const spy = (t, tag) => new Proxy(t, new Proxy({}, { get(_, trap) { return (...a) => { log.push(tag + trap + (typeof a[1] === "string" ? " " + a[1] : "")); return Reflect[trap](...a); }; } }));
const run = f => { log = []; f(); return log.join(); };
const p = spy({ x: 1, get g() { return this.tag; } }, "");
const kid = Object.create(p); kid.tag = "kid";
is("inherited get", [run(() => kid.x), kid.g], "get x,kid");
is("inherited set", [run(() => { kid.y = 1; }), Object.hasOwn(kid, "y")], "set y,true");
is("own hit", run(() => { kid.y; kid.y = 2; }), "");
is("in and for-in", run(() => { "q" in kid; }), "has q");
is("proxy set", run(() => { p.x = 2; }), "set x,getOwnPropertyDescriptor x,defineProperty x");
is("receiver proxy", run(() => Reflect.set({}, "n", 1, p)), "getOwnPropertyDescriptor n,defineProperty n");
const under = Object.setPrototypeOf([], spy([], ""));
is("array over a proxy", [run(() => { under[0] = "a"; }), run(() => under[1]), run(() => under.length), under.length], "set 0,get 1,,1");
is("keys", run(() => Object.keys(spy({ b: 1, a: 1 }, ""))), "ownKeys,getOwnPropertyDescriptor b,getOwnPropertyDescriptor a");
is("spread", run(() => ({ ...spy({ b: 1 }, "") })), "ownKeys,getOwnPropertyDescriptor b,get b");
is("push", run(() => Array.prototype.push.call(spy([], ""), "v")), "get length,set 0,getOwnPropertyDescriptor 0,defineProperty 0,set length,getOwnPropertyDescriptor length,defineProperty length");
is("holes ask first", run(() => Array.prototype.forEach.call(spy([, 1], ""), () => 0)), "get length,has 0,has 1,get 1");
is("reverse", run(() => Array.prototype.reverse.call(spy([1, ,], ""))), "get length,has 0,get 0,has 1,deleteProperty 0,set 1,getOwnPropertyDescriptor 1,defineProperty 1");
is("freeze", run(() => Object.freeze(spy({ a: 1 }, ""))), "preventExtensions,ownKeys,getOwnPropertyDescriptor a,defineProperty a");
