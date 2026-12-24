print(Number(0n), Number(-2n), new Number(3n).valueOf());
print(Number(9007199254740993n), Number(9007199254740995n));
print(Number(1n << 1024n), Number(-(1n << 1024n)));
const box = { [Symbol.toPrimitive](hint) { print(hint); return 42n; } };
print(Number(box), Number(Object(17n)));
try { print(+box); } catch (e) { print(e.name); }
try { print(isFinite(1n)); } catch (e) { print(e.name); }
