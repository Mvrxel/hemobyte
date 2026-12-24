var trace = "";
var input = { toString: function () { trace += "s"; return "ff"; } };
var radix = { valueOf: function () { trace += "r"; return 16; } };
print(parseInt(input, radix), trace);
print(Boolean(radix), Number.isFinite(radix), Number.isNaN(radix), trace);
print(isFinite(radix), Number(radix), trace);
print((Infinity).toExponential(radix), (NaN).toPrecision(radix), (3).toLocaleString(radix), trace);
try { Number.prototype.toFixed.call(false, radix); } catch (e) { print(e.name, trace); }
try { Boolean.prototype.valueOf.call(new Number(0)); } catch (e) { print(e.name); }
try { parseInt({ toString: function () { throw "stop"; } }, radix); } catch (e) { print(e, trace); }
