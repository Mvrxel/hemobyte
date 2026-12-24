const attempt = f => { try { return String(f()); } catch (e) { return e.name + ": " + e.message; } };
print(Object.getOwnPropertyNames(BigInt.prototype).join());
print(attempt(() => (-255n).toLocaleString(16)), attempt(() => BigInt.prototype.toLocaleString.call("5")));
for (const f of [
  () => BigInt(), () => BigInt("1n"), () => BigInt(1.5), () => BigInt(NaN), () => new BigInt(1),
  () => BigInt.asIntN(8, 1), () => BigInt.asIntN(-1, 1n), () => BigInt.asIntN(1n, 1n), () => BigInt.asUintN(1048577, -1n),
  () => 1n.toString(1), () => BigInt.prototype.valueOf.call(1),
  () => "ab".charCodeAt(1n),
]) print(attempt(f));
