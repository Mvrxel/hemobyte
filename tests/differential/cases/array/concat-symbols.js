let log = "";
const a = [1, 2];
a[Symbol.isConcatSpreadable] = false;
const b = {
  get [Symbol.isConcatSpreadable]() { log += "S"; return "yes"; },
  get length() { log += "L"; return 3; },
  get 1() { log += "G"; return 8; }
};
const r = a.concat(b, [, 7], "xy");
print(log + " " + r.length + " " + (r[0] === a) + " " + (1 in r) + " " + r[2] + " " + (4 in r) + " " + r[5] + " " + r[6]);
try { [].concat(b, { get [Symbol.isConcatSpreadable]() { throw "stop"; } }, b); }
catch (e) { print(log + " " + e); }
const p = Array.prototype;
const u = Object.getOwnPropertyDescriptor(p, Symbol.unscopables);
const keys = Object.getOwnPropertySymbols(p);
print((keys[0] === Symbol.iterator) + " " + (keys[1] === Symbol.unscopables));
print(u.configurable + " " + u.enumerable + " " + u.writable + " " + (Object.getPrototypeOf(u.value) === null));
print(Object.keys(u.value).join() + " " + Object.values(u.value).every(x => x === true));
