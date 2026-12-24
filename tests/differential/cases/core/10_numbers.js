function show(v) { return v === 0 && 1 / v < 0 ? "-0" : "" + v; }
print(show(0) + " " + show(-0) + " " + show(0 * -1) + " " + show(-5 % 5) + " " + show(-0 + 0) + " " + show(-0 - 0));
print(show(0 / 0) + " " + show(1 / 0) + " " + show(-1 / 0) + " " + show(1 / 0 - 1 / 0) + " " + show(1 % 0) + " " + show(5 % (1 / 0)));
print(show(0.1 + 0.2) + " " + show(5e-324) + " " + show(5e-324 / 2) + " " + show(1.7976931348623157e308) + " " + show(1.7976931348623157e308 * 2));
print(show(1e20) + " " + show(1e21) + " " + show(123456789012345680000) + " " + show(1e-6) + " " + show(1e-7) + " " + show(1.5e-9));
print(show(9007199254740991 + 1) + " " + show(9007199254740991 + 2) + " " + show(9007199254740993) + " " + show(4.35 * 100) + " " + show(1.005 * 1000));
print(show(2147483647 + 1) + " " + show(-2147483648 - 1) + " " + show(65536 * 65536) + " " + show(46341 * 46341) + " " + show(-(-2147483648)));
print(show(1 << 31) + " " + show(1 << 32) + " " + show(-1 >>> 0) + " " + show(-1 >>> 31) + " " + show(-9 >> 1) + " " + show(4294967297 | 0) + " " + show(~2147483648));
print(show(1e10 | 0) + " " + show(-1e10 | 0) + " " + show((0 / 0) | 0) + " " + show((1 / 0) >>> 0) + " " + show(-0 | 0) + " " + show(2.9 ^ 0) + " " + show(-2.9 ^ 0));
print(show(5.5 % 2) + " " + show(-5.5 % 2) + " " + show(5.5 % -2) + " " + show(1e308 % 3) + " " + show(2 ** 53) + " " + show((-2) ** 3) + " " + show(2 ** -1074));
print(show(0xff) + " " + show(0b101) + " " + show(0o17) + " " + show(1_000_000) + " " + show(.5) + " " + show(5.) + " " + show(0.000001234));
var i = 2147483646; i++; i++; print(show(i)); i = -2147483647; i--; i--; print(show(i)); i = -1; i++; print(show(i)); i = 0; print(show(-i));
