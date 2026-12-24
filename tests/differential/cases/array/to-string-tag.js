const stringify = Array.prototype.toString;
Object.prototype.toString = function () { throw "replaced"; };
let log = "";
const o = {
  get join() { log += "J"; return null; },
  get [Symbol.toStringTag]() { log += "T"; return "custom"; }
};
print(stringify.call(o), log, stringify.call(new Map()));
const a = [];
a.join = 0;
a[Symbol.toStringTag] = {};
print(a.toString(), stringify.call({ [Symbol.toStringTag]: "\ud800" }).charCodeAt(8));
const throwing = { get [Symbol.toStringTag]() { throw "tag"; } };
try { stringify.call(throwing); } catch (e) { print(e); }
throwing.join = function () { return this === throwing; };
print(stringify.call(throwing));
