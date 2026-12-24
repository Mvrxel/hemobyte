let p = Function.prototype;
print(typeof p, p(), p.name === "", p.length, p.constructor === Function, Function.length);
print(p.call.length, p.apply.length, p.toString.length);
print(p.toString.call(p.apply));
try { p.toString.call({}); } catch (e) { print(e.name); }
