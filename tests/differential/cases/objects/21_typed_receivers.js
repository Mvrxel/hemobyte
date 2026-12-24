// Reflect on typed array indexes, with the target and the receiver apart. Needs: Reflect, typed arrays, resizable ArrayBuffer.
function show(name, ...v) { print(name + ": " + v.map(String).join()); }
let log = ""; const value = n => ({ valueOf() { log += n + ";"; return n; } });
const t = new Uint8Array([1, 2]), o = {};
show("target only", Reflect.set(t, 0, value(5), o), t[0], typeof o[0], Reflect.set(t, 9, value(6), o), 9 in o, log);
log = ""; show("receiver only", Reflect.set({}, 0, value(5), t), t[0], Reflect.set({}, 9, value(6), t), Reflect.set({}, "-0", value(7), t), log);
show("other typed array", Reflect.set(t, 1, 300, new Uint8Array(1)), Reflect.set(t, 0, 300, new Uint16Array(1)), Reflect.set(new Uint8Array(3), 2, 1, t), t);
show("primitive receiver", Reflect.set(t, 0, 1, 5), Reflect.set(t, 9, 1, 5), t[0]);
show("get", Reflect.get(t, 0, o), Reflect.get(t, 9, o), Reflect.has(t, 1), Reflect.has(t, "1.5"));
show("define", Reflect.defineProperty(t, 0, { value: 8 }), Reflect.defineProperty(t, 2, { value: 8 }), Reflect.defineProperty(t, 0, { value: 9, enumerable: false }), Reflect.defineProperty(t, "-0", { value: 8 }), t);
show("delete and keys", Reflect.deleteProperty(t, 0), Reflect.deleteProperty(t, 9), Reflect.ownKeys(t));
show("prevent", Reflect.preventExtensions(new Uint8Array(new ArrayBuffer(1, { maxByteLength: 2 }))), Reflect.preventExtensions(new Uint8Array(new ArrayBuffer(1, { maxByteLength: 2 }), 0, 1)), Reflect.preventExtensions(t));
