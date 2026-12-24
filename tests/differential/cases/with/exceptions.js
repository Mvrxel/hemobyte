var x = 1, log = [];
const o = {x: 2, get [Symbol.unscopables]() {
  log.push('mask');
  return {get x() { log.push('x'); throw 42; }};
}};
try { with (o) { print(typeof absent); x = log.push('rhs'); } }
catch (e) { print(e, x, o.x, log.join()); }
for (const value of [null, undefined]) {
  try { with (value) { print('entered'); } } catch (e) { print(e.name); }
}
out: with ({x: 3}) { try { break out; } finally { print(x); } }
print(x);
