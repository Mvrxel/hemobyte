const show = v => Object.is(v, -0) ? "-0" : String(v);
const row = (name, values) => print(name + ": " + values.map(show).join(" "));
const edges = [0, -0, 0.5, -0.5, 1.5, 2.5, -2.5, 0.49999999999999994, 4503599627370495.5, 2 ** 31, -(2 ** 31), 2 ** 32, 2 ** 53, 5e-324, 1.7976931348623157e308, NaN, Infinity, -Infinity];
for (const f of ["round", "floor", "ceil", "trunc", "sign", "abs", "fround", "clz32", "sqrt", "cbrt"]) row(f, edges.map(v => Math[f](v)));
row("max", [Math.max(), Math.min(), Math.max(-0, 0), Math.min(0, -0), Math.max(NaN, 1), Math.hypot(), Math.hypot(3, 4), Math.hypot(NaN, Infinity)]);
row("pow", [NaN ** 0, 1 ** Infinity, (-8) ** (1 / 3), (-0) ** -1, (-0) ** 3, 2 ** 0.5, 0 ** 0, Math.pow(2, 1023) * 2]);
const text = v => [v.toString(2), v.toString(36), v.toFixed(2), v.toExponential(3), v.toPrecision(4)].join(" ");
for (const v of [0.1, 255, -1.005, 1e21, 123.456, 1 / 3, 0.000001]) print(text(v));
print((25).toString(36), (0.5).toString(16), (-255).toString(16), (1e21).toString(7), (2 ** 53).toString(2));
print((1.45).toFixed(1), (8.345).toFixed(2), (1.005).toFixed(2), (1e21).toFixed(2), (0).toFixed(20), (123.456).toFixed(0), (0.000001).toFixed(7));
print((0).toExponential(), (12345).toExponential(), (NaN).toFixed(1), (-1.5e-9).toPrecision(2), (1e21).toPrecision(21));
row("parseInt", [parseInt("0x1f"), parseInt("12px"), parseInt(""), parseInt("-0"), parseInt("z", 36), parseInt("9007199254740993"), parseInt(1e21), parseInt("101", 2), parseInt("8", 8), parseInt(null, 36)]);
row("parseFloat", [parseFloat(".5."), parseFloat("-.0"), parseFloat("1e1000"), parseFloat("1e"), parseFloat("  3.14abc"), parseFloat("Infinityx"), parseFloat("0x10")]);
row("Number", [Number("0b11"), Number("0o17"), Number("1n"), Number([]), Number([5]), Number({}), Number("  7 ﻿"), Number(null), Number(10n ** 30n)]);
row("literals", [0.1 + 0.7, 1.1 * 3, 4.35, 2.2250738585072011e-308, 1.7976931348623158e308, 1.7976931348623159e308, 123456789.123456789, 100000000000000000000000]);
for (const bad of [() => (1).toFixed(101), () => (1).toString(1), () => (1).toPrecision(0), () => (1).toExponential(-1), () => 1n + 1, () => +1n, () => 1n / 0n, () => BigInt(1.5), () => 2n ** -1n])
  try { print(bad()); } catch (e) { print(e.name); }
const big = [0n, -1n, 2n ** 64n, -(2n ** 63n), 123456789012345678901234567890n];
for (const a of big) row("bigint", [a, a.toString(16), a >> 3n, a << 5n, ~a, a & 255n, a ^ -1n, a % 7n, a / 10n, BigInt.asIntN(64, a), BigInt.asUintN(8, a), a == Number(a), a < 1.5]);
const bits = new DataView(new ArrayBuffer(8));
for (const v of [0.1, -0, 5e-324, 1 / 3, -Infinity]) { bits.setFloat64(0, v); print(bits.getBigUint64(0).toString(16).padStart(16, "0")); }
print(...[new Int8Array([127, 128, 255.9, -129, NaN]), new Uint8ClampedArray([0.5, 1.5, 2.5, -1, 300, NaN]), new Uint32Array([-1, 2 ** 32 + 5]), new Float32Array([0.1, 1e40, 16777217])].map(a => a.join()));
