var t = {}, h = { preventExtensions() { return 0; }, isExtensible() { return false; } };
var p = new Proxy(t, h);
print(Reflect.preventExtensions(p), Object.isExtensible(t));
try { Object.preventExtensions(p); } catch (e) { print(e.name); }
try { Reflect.isExtensible(p); } catch (e) { print(e.name); }
h.preventExtensions = () => ({});
try { Reflect.preventExtensions(p); } catch (e) { print(e.name); }
h.preventExtensions = Reflect.preventExtensions;
print(Object.preventExtensions(p) === p, Object.isExtensible(p), Reflect.set(p, "x", 1));
var f = new Proxy({}, {});
print(Reflect.isExtensible(f), Reflect.preventExtensions(f), Reflect.isExtensible(f));
