import * as ns from "./namespace-uninitialized.mjs";
export {later as alias};

function inspect() {
    print("later" in ns, Reflect.has(ns, "alias"), Object.hasOwn(ns, "missing"),
          Object.getOwnPropertyNames(ns).join(","), Reflect.ownKeys(ns).length);
    for (const read of [
        () => Object.hasOwn(ns, "later"),
        () => Object.prototype.hasOwnProperty.call(ns, "alias"),
        () => Object.prototype.propertyIsEnumerable.call(ns, "later"),
        () => Object.getOwnPropertyDescriptor(ns, "alias").value,
        () => Object.keys(ns).join(","),
        () => { for (const key in ns) return key; }
    ]) {
        try { print(read()); } catch (e) { print(e.name); }
    }
}

inspect();
export let later = 42;
inspect();
