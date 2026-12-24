// Uses no BigInt literal or operator, so an engine can run it with only the builtins in place.
var trace = "";
function attempt(name, f) {
  trace = "";
  var r;
  try { var v = f(); r = typeof v === "bigint" ? "bigint " + v.toString() : typeof v + " " + v; } catch (e) { r = e.name; }
  print(name + ": " + r + trace);
}
function probe(name, value) {
  return { valueOf: function () { trace = trace + " " + name; return value; }, toString: function () { trace = trace + " " + name + ".toString"; return "8"; } };
}
var two64 = BigInt("18446744073709551616"), low = BigInt("-9223372036854775808"), minus = BigInt(-1), seven = BigInt(7);

print(typeof BigInt, BigInt.name, BigInt.length, BigInt.asIntN.name, BigInt.asIntN.length, BigInt.asUintN.name, BigInt.asUintN.length);
print(BigInt.prototype.constructor === BigInt, BigInt.prototype.toString.length, BigInt.prototype.valueOf.length, typeof two64);

attempt("true", function () { return BigInt(true); });
attempt("negative zero", function () { return BigInt(-0); });
attempt("2^53", function () { return BigInt(9007199254740992); });
attempt("-1e21", function () { return BigInt(-1e21); });
attempt("hex", function () { return BigInt(" \n0x1Fffffffffffffffff "); });
attempt("empty", function () { return BigInt(""); });
attempt("object", function () { return BigInt(probe("value", "12")); });
attempt("falls back to toString", function () { return BigInt(probe("value", {})); });
attempt("missing", function () { return BigInt(); });
attempt("null", function () { return BigInt(null); });
attempt("fraction", function () { return BigInt(1.5); });
attempt("infinity", function () { return BigInt(1 / 0); });
attempt("suffix", function () { return BigInt("1n"); });
attempt("new", function () { return new BigInt(1); });

attempt("bits then value", function () { return BigInt.asIntN(probe("bits", 3), probe("value", seven)); });
attempt("bad bits stop first", function () { return BigInt.asUintN(probe("bits", -1), probe("value", seven)); });
attempt("Number is refused", function () { return BigInt.asIntN(probe("bits", 0), probe("value", 1)); });
attempt("string value", function () { return BigInt.asIntN("8", "200"); });
attempt("true value", function () { return BigInt.asUintN(8.9, true); });
attempt("NaN bits", function () { return BigInt.asIntN(undefined, seven); });
attempt("BigInt bits", function () { return BigInt.asIntN(seven, seven); });
attempt("2^53 bits", function () { return BigInt.asIntN(9007199254740992, seven); });
attempt("2^53-1 bits", function () { return BigInt.asIntN(9007199254740991, minus); });
attempt("too large", function () { return BigInt.asUintN(1048577, minus); });
attempt("asIntN is not a constructor", function () { return new BigInt.asIntN(1, seven); });

var widths = [1, 63, 64, 65, 127, 128], values = [two64, low, minus, seven, BigInt("36893488147419103237"), BigInt("-0"), BigInt("170141183460469231731687303715884105728")];
for (var i = 0; i < 6; i++) for (var j = 0; j < 7; j++)
  print(widths[i], values[j].toString(), BigInt.asIntN(widths[i], values[j]).toString(), BigInt.asUintN(widths[i], values[j]).toString());

attempt("radix undefined", function () { return two64.toString(undefined); });
attempt("radix 16", function () { return low.toString("16"); });
attempt("radix 36.9", function () { return two64.toString(probe("radix", 36.9)); });
attempt("radix 1", function () { return seven.toString(1); });
attempt("radix 37", function () { return seven.toString(37); });
attempt("radix null", function () { return seven.toString(null); });
attempt("receiver before radix", function () { var o = { text: BigInt.prototype.toString }; return o.text(probe("radix", 16)); });
attempt("prototype", function () { return BigInt.prototype.valueOf(); });
attempt("valueOf", function () { return seven.valueOf(); });
