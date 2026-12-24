// Needs only Math and print. Reciprocals make both zero signs visible.
print(Math.E, Math.LN10, Math.LN2, Math.LOG2E, Math.LOG10E, Math.PI, Math.SQRT1_2, Math.SQRT2);
print(Math.min(), Math.max(), 1 / Math.hypot(), Math.abs(-2147483648));
print(1 / Math.min(0, -0), 1 / Math.max(-0, 0), Math.max(1, NaN, Infinity));
print(1 / Math.sign(-0), 1 / Math.round(-0.5), Math.round(-2.5), Math.round(0.49999999999999994));
print(Math.pow(2, 3), Math.pow(3, 2), Math.pow(NaN, 0), Math.pow(-1, Infinity), Math.pow(-0, -3));
print(Math.atan2(1, 0), Math.atan2(-0, -1), 1 / Math.atan2(-1, Infinity), Math.atan2(Infinity, -Infinity));
print(Math.hypot(-3, 4, 12), Math.hypot(NaN, -Infinity), Math.hypot(Infinity, NaN), Math.hypot(NaN, 2));
print(Math.f16round(1.0004882812500002), Math.f16round(65520), Math.fround(16777217));
print(Math.imul(-3.75, 5), Math.imul(4294967295, 7), Math.imul(2147483647, 2147483647));
print(Math.clz32(), Math.clz32(4294967304.5), Math.clz32(-1), Math.imul(9), Math.pow(3));
print(Math.acosh(0.5), Math.acosh(Infinity), 1 / Math.asinh(-0), Math.atanh(-1), Math.atanh(2));
