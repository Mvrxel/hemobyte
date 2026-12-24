// Indexes of a typed array on an immutable ArrayBuffer. quickjs-ng differs on most lines. Needs: transferToImmutable, Reflect.
const mk = (...v) => { const u = new Uint8Array(8); for (let i = 0; i < v.length; i++) u[i] = v[i]; return new Uint8Array(u.buffer.transferToImmutable()); };
let log; const spy = v => ({ valueOf() { log = "converted"; return v; } });
function t(name, f) { let r; log = ""; try { r = f(); } catch (e) { r = e.name + ": " + e.message; } print(name + " => " + String(r), log); }
const flags = (o, k) => { const d = Object.getOwnPropertyDescriptor(o, k); return d ? d.value + " " + d.writable + d.enumerable + d.configurable : "none"; };
const u = mk(3, 1, 2);
t("strict write", () => { "use strict"; u[0] = spy(9); });
t("strict write out of range", () => { "use strict"; u[99] = spy(9); });
t("strict write to -0", () => { "use strict"; u["-0"] = spy(9); });
t("strict compound", () => { "use strict"; u[0]++; });
t("sloppy write", () => { u[0] = spy(9); return u[0]; });
t("ordinary names still work", () => { "use strict"; u.x = 1; u["01"] = 2; return u.x + u["01"]; });
t("inherited, strict", () => { "use strict"; Object.create(u)[0] = 5; });
t("inherited out of range, strict", () => { "use strict"; Object.create(u)[99] = 5; });
t("inherited, sloppy", () => { const o = Object.create(u); o[0] = 5; return Object.keys(o).length + "," + o[0]; });
t("Reflect.set", () => [Reflect.set(u, 0, spy(9)), Reflect.set(u, 99, spy(9)), Reflect.set(u, 0, spy(9), {}), Reflect.set({}, 0, spy(9), u), Reflect.set({}, 0, 3, u), Reflect.set({}, 99, spy(9), u)].join());
t("descriptor", () => flags(u, 0) + ", " + flags(u, 8));
t("define the same", () => Object.defineProperty(u, 0, { value: 3 })[0] + "," + Object.defineProperty(u, 0, {})[0] + "," + Object.defineProperty(u, 0, { value: 3, writable: false, enumerable: true, configurable: false })[0]);
t("define another value", () => Object.defineProperty(u, 0, { value: 9 }));
t("define an object that converts to the same", () => Object.defineProperty(u, 0, { value: spy(3) }));
t("define writable", () => Object.defineProperty(u, 0, { writable: true }));
t("define an accessor", () => Object.defineProperty(u, 0, { get() {} }));
t("define out of range", () => Object.defineProperty(u, 8, { value: 0 }));
t("Reflect.defineProperty", () => [Reflect.defineProperty(u, 0, { value: 9 }), Reflect.defineProperty(u, 0, { value: 3 }), Reflect.defineProperty(u, 0, { configurable: true })].join());
t("delete", () => Reflect.deleteProperty(u, 0) + "," + Reflect.deleteProperty(u, 8));
t("freeze", () => Object.isFrozen(Object.freeze(mk(1))) + "," + Object.isFrozen(Object.preventExtensions(mk(1))) + "," + Object.isSealed(Object.seal(mk(1))));
t("nothing changed", () => Array.prototype.join.call(u));
t("kinds", () => { const b = new BigInt64Array(mk(5).buffer); return b[0] + " " + Reflect.defineProperty(b, 0, { value: 5n }) + Reflect.defineProperty(b, 0, { value: 6n }) + Reflect.defineProperty(b, 0, { value: 5 }); });
