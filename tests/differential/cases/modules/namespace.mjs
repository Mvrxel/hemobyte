import initial, * as ns from "./snapshot.mjs";
import {live, advance} from "./snapshot.mjs";

function read() { return ns.count; }
print(initial, live, read(), Object.keys(ns).join(","));
print(Object.getPrototypeOf(ns), Object.isExtensible(ns), Object.prototype.toString.call(ns));
advance();
const desc = Object.getOwnPropertyDescriptor(ns, "count");
print(initial, live, read(), desc.value, desc.writable, desc.enumerable, desc.configurable);
try { ns.count = 9; } catch (e) { print(e.name); }
try { delete ns.live; } catch (e) { print(e.name); }
try { Object.defineProperty(ns, "count", {value: 1}); } catch (e) { print(e.name); }
Object.defineProperty(ns, "count", {value: live});
advance();
print(initial, live, read(), ns[2]);
