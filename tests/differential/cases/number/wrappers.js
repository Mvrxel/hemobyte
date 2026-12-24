var n = new Number("-0"), b = new Boolean(0);
print(typeof n, typeof b, 1 / n.valueOf(), b.valueOf(), Boolean(b), Number(b));
print(n.toString(), b.toString(), (true).toString(), (false).valueOf());
print(Number.prototype.valueOf(), Boolean.prototype.valueOf());
print(Number.prototype.constructor === Number, Boolean.prototype.constructor === Boolean);
print(Number.isFinite(n), isFinite(n), Number.isInteger(n), Number.isSafeInteger(n));
print(new Number("42").toString(16), new Number(2.5).toFixed(), new Boolean("0").valueOf());
