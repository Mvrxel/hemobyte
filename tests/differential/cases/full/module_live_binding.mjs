import Widget, { count, increment } from "./module_dependency.mjs";
import * as namespace from "./module_dependency.mjs";
print("body", typeof this, count, increment(), count, namespace.count, Widget.name);
print(Reflect.ownKeys(namespace).map(String).join(), Object.isFrozen(namespace), namespace[Symbol.toStringTag]);
try { namespace.count = 5; } catch (e) { print(e.name); }
const value = await Promise.resolve("top level await"); print(value);
const again = await import("./module_dependency.mjs"); print(again === namespace, again.count);
await import("./module_does_not_exist.mjs").catch(e => print("import failed", e.name));
