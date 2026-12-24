// Deterministic numbers through every conversion, with emphasis on short decimals, halves and neighbors of powers of two.
// Powers of two themselves are left out: the pins print more digits for some, noted in docs/differential.md.
const COUNT = 240; let s = 7n; const M = (1n << 64n) - 1n;
const bits = () => { s = (s + 0x9e3779b97f4a7c15n) & M; let z = s; z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & M; z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & M; return z ^ (z >> 31n); };
const dv = new DataView(new ArrayBuffer(8)); const dbl = b => { dv.setBigUint64(0, b); return dv.getFloat64(0); };
const hex = x => { if (x !== x) return "NaN"; dv.setFloat64(0, x); return dv.getBigUint64(0).toString(16); };
const r = n => Number(bits() % BigInt(n));
const gen = [() => dbl(bits()), () => r(2 ** 31) / dbl(BigInt(1023 + r(40)) << 52n), () => r(1e6) / Number("1e" + r(8)), () => dbl((BigInt(r(2047)) << 52n) + BigInt(r(3)) - 1n & M), () => r(2 ** 53) * dbl(BigInt(1023 + r(20)) << 52n), () => dbl(BigInt(r(2 ** 40))),
  () => r(1000) + .5, () => (r(20000) - 10000) / 8, () => Number("1e" + (r(620) - 320)), () => Number(r(1e9) + "e" + (r(40) - 20)), () => Math.fround(r(1e9) / 997), () => r(2 ** 53) + 2 ** 53 * r(8), () => 1 / (r(5000) + 1), () => (r(100000) + .5) / 1000];
const L = (k, ...v) => print(k, ...v);
for (let i = 0; i < COUNT; i++) {
  let x = gen[i % gen.length](); if (r(4) === 0) x = -x; if (dv.setFloat64(0, x), (dv.getBigUint64(0) & 0xfffffffffffffn) === 0n) continue; const h = hex(x);
  const rad = 2 + r(35), f = r(101), p = 1 + r(100), f2 = r(22), p2 = 1 + r(21);
  L("str", h, String(x)); L("rad", h, rad, x.toString(rad));
  L("fix", h, f2, x.toFixed(f2)); L("fix", h, f, x.toFixed(f)); L("exp", h, x.toExponential()); L("expd", h, f2, x.toExponential(f2)); L("expd", h, f, x.toExponential(f)); L("pre", h, p2, x.toPrecision(p2)); L("pre", h, p, x.toPrecision(p));
  const t = x.toString(rad); L("int", rad, t, hex(parseInt(t, rad)));
  const u = x.toFixed(f2) + ["", "e" + (r(60) - 30), "e-" + r(330), "0001", "E+" + r(310)][r(5)]; L("num", u, hex(Number(u)), hex(parseFloat(u + "x")));
  const w = Array.from({ length: 1 + r(80) }, () => r(rad).toString(rad)).join(""); L("int", rad, w, hex(parseInt(w, rad)));
  const q = [2, 8, 16][r(3)], v = Array.from({ length: 1 + r(70) }, () => r(q).toString(q)).join(""), pre = { 2: "0b", 8: "0o", 16: "0x" }[q]; L("num", pre + v, hex(Number(pre + v)));
  const dl = Array.from({ length: 1 + r(40) }, () => r(10)).join("") + "." + Array.from({ length: r(40) }, () => r(10)).join("") + "e" + (r(700) - 350); L("num", dl, hex(Number(dl)), hex(parseFloat(dl)));
}
