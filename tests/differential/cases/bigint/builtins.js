const log = [];
const attempt = f => {
  log.length = 0;
  let r;
  try { const v = f(); r = typeof v + " " + String(v); } catch (e) { r = e.name; }
  return [r, ...log].join(" ");
};
const row = (name, thunks) => print(name + ": " + thunks.map(attempt).join(", "));
const probe = (name, value) => ({ valueOf() { log.push(name); return value; }, toString() { log.push(name + ".toString"); return "8"; } });
const boxed = Object(-300n);

print(Object.getOwnPropertyNames(BigInt.prototype).filter(k => k !== "toLocaleString").join(), Object.getOwnPropertySymbols(BigInt.prototype).map(String).join());
for (const [o, k] of [[globalThis, "BigInt"], [BigInt, "prototype"], [BigInt, "asIntN"], [BigInt, "asUintN"], [BigInt.prototype, "constructor"], [BigInt.prototype, "toString"], [BigInt.prototype, "valueOf"], [BigInt.prototype, Symbol.toStringTag]]) {
  const d = Object.getOwnPropertyDescriptor(o, k);
  print(String(k), d.writable, d.enumerable, d.configurable, typeof d.value === "function" ? d.value.name + "/" + d.value.length : typeof d.value);
}
print(typeof boxed, Object.prototype.toString.call(boxed), Object.prototype.toString.call(1n), Object.getPrototypeOf(boxed) === BigInt.prototype, boxed == -300n, String(boxed + 1n));

row("BigInt", [() => BigInt(true), () => BigInt(-0), () => BigInt(2 ** 53), () => BigInt(-1e21), () => BigInt(" \n0x1F "), () => BigInt(""), () => BigInt("-0"), () => BigInt(boxed), () => BigInt([7])]);
row("BigInt fails", [() => BigInt(), () => BigInt(null), () => BigInt(Symbol()), () => BigInt(1.5), () => BigInt(NaN), () => BigInt("1n"), () => BigInt("-0x1"), () => BigInt("1_0"), () => BigInt({}), () => new BigInt(1), () => new (class extends BigInt {})(1)]);
row("ToPrimitive", [() => BigInt(probe("a", "12")), () => BigInt(probe("b", {})), () => BigInt({ [Symbol.toPrimitive](hint) { log.push(hint); return 3; } }), () => BigInt.asIntN(4, { [Symbol.toPrimitive](hint) { log.push(hint); return 3; } })]);

row("ToBigInt", [() => BigInt.asIntN(8, "200"), () => BigInt.asUintN(8, true), () => BigInt.asIntN(8, boxed), () => BigInt.asIntN(8, 1), () => BigInt.asIntN(8, null), () => BigInt.asIntN(8), () => BigInt.asIntN(8, "z"), () => BigInt.asIntN(8, Symbol())]);
row("ToIndex", [() => BigInt.asIntN("0x3", 7n), () => BigInt.asIntN(3.9, 7n), () => BigInt.asIntN(-0.9, 7n), () => BigInt.asIntN(undefined, 7n), () => BigInt.asIntN(-1, 7n), () => BigInt.asIntN(2 ** 53, 7n), () => BigInt.asIntN(2 ** 53 - 1, -7n), () => BigInt.asIntN(3n, 7n), () => BigInt.asIntN(Infinity, 7n)]);
row("order", [() => BigInt.asIntN(probe("bits", 3), probe("value", 7n)), () => BigInt.asUintN(probe("bits", -1), probe("value", 7n)), () => BigInt.asIntN(probe("bits", 0), probe("value", 1.5))]);
for (const bits of [1, 31, 32, 63, 64, 65, 127, 128, 129, 192]) {
  const n = BigInt(bits);
  row("wrap " + bits, [-(1n << n), -(1n << n - 1n), -1n, (1n << n - 1n) - 1n, 1n << n - 1n, (1n << n) + 5n].flatMap(v => [() => BigInt.asIntN(bits, v), () => BigInt.asUintN(bits, v)]));
}
const top = 1n << 1048575n;
row("limit", [() => BigInt.asUintN(1048576, -1n) >> 1048512n, () => BigInt.asUintN(1048577, -1n), () => BigInt.asIntN(1048576, top) === -1n << 1048575n, () => BigInt.asIntN(1048577, top), () => BigInt.asIntN(1048640, top) >> 1048570n]);

const text = BigInt.prototype.toString, value = BigInt.prototype.valueOf;
row("toString", [() => 255n.toString(), () => 255n.toString(undefined), () => 255n.toString("16"), () => 255n.toString(36.9), () => (-255n).toString(2), () => text.call(boxed, probe("radix", 16)), () => (1n << 64n).toString(7)]);
row("toString fails", [() => 1n.toString(1), () => 1n.toString(37), () => 1n.toString(null), () => 1n.toString(2 ** 32 + 2), () => 1n.toString(2n), () => text.call(1, probe("radix", 16)), () => text.call({}), () => BigInt.prototype.toString()]);
row("valueOf", [() => value.call(boxed), () => value.call(5n), () => value.call("5"), () => value.call(Object(5)), () => value.call(Object.create(BigInt.prototype))]);
row("not constructors", [() => new BigInt.asIntN(1, 1n), () => new text(), () => BigInt.asIntN.hasOwnProperty("prototype")]);
// Last, so that a difference in order alone does not hide another one.
print(Object.getOwnPropertyNames(BigInt).join());
