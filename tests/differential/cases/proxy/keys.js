var s = Symbol("s"), log = "", t = { a: 1, b: 2, 3: 4, [s]: 9 };
var p = new Proxy(t, {
    ownKeys() { log += "O"; return { 0: "b", 1: s, 2: "3", 3: "a", 4: "v", length: 5 }; },
    getOwnPropertyDescriptor(t, k) {
        log += "D" + String(k);
        return k === "v" ? { value: 5, configurable: true, enumerable: true } : Reflect.getOwnPropertyDescriptor(t, k);
    },
    get(t, k) { log += "G" + String(k); return k === "v" ? 6 : t[k]; }
});
function show(x) { print(x, log); log = ""; }
show(Reflect.ownKeys(p).map(String).join()); show(Object.getOwnPropertyNames(p).join());
show(Object.getOwnPropertySymbols(p)[0] === s); show(Object.keys(p).join());
show(Object.entries(p).join("/")); show(Object.values(p).join()); show(Object.getOwnPropertyDescriptors(p).v.value);
show(Object.assign({}, p)[s]); show(({ ...p }).v);
var { b, ...rest } = p; show(b + rest.v); show(JSON.stringify(p));
