var log = "", k = { toString() { log += "K"; return "x"; } };
function check(f) { try { print(f()); } catch (e) { print(e.name, log); } }
var names = ["defineProperty", "deleteProperty", "get", "getOwnPropertyDescriptor", "getPrototypeOf",
    "has", "isExtensible", "ownKeys", "preventExtensions", "set", "setPrototypeOf"];
var errors = 0;
for (var i = 0; i < names.length; i++) {
    try { Reflect[names[i]](1, k, {}); } catch (e) { if (e.name === "TypeError") errors++; }
}
print(errors, log);
check(() => Reflect.setPrototypeOf({}, 3));
check(() => Reflect.defineProperty({}, k, null));
check(() => Reflect.defineProperty({}, k, { get: 1 }));
check(() => Reflect.defineProperty({}, k, { set: undefined, writable: false }));
var list = { get length() { log += "L"; return 0; } };
check(() => Reflect.apply(0, null, list));
check(() => Reflect.apply(check, null, null));
check(() => Reflect.construct(check, list, undefined));
check(() => Reflect.construct(() => {}, list));
check(() => Reflect.apply(check, null, { length: 65534.9, get 0() { log += "0"; throw { name: "first" }; } }));
check(() => Reflect.apply(check, null, { length: 65536, get 0() { log += "!"; } }));
