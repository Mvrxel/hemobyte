for (var freeze of [false, true]) {
    var log = "", t = Object.defineProperty({ a: 1, get b() { return 2; } }, "c", { value: 3 });
    var p = new Proxy(t, {
        preventExtensions(t) { log += "P"; return Reflect.preventExtensions(t); },
        isExtensible(t) { log += "E"; return Reflect.isExtensible(t); },
        ownKeys(t) { log += "O"; return Reflect.ownKeys(t); },
        getOwnPropertyDescriptor(t, k) { log += "D" + k; return Reflect.getOwnPropertyDescriptor(t, k); },
        defineProperty(t, k, d) { log += k + ":" + Object.keys(d).join() + ";"; return Reflect.defineProperty(t, k, d); }
    });
    print((freeze ? Object.freeze : Object.seal)(p) === p, log);
    log = ""; print(Object.isSealed(p), Object.isFrozen(p), Object.isFrozen(t), log);
}
