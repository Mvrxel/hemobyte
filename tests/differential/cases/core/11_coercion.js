function show(v) { return typeof v + ":" + (v === 0 && 1 / v < 0 ? "-0" : v); }
var values = 0;
function pair(name, a, b) {
  print(name + " " + show(a + b) + " " + show(a - b) + " " + show(a * b) + " " + (a == b) + " " + (a === b) + " " + (a < b) + " " + (a <= b) + " " + (a > b) + " " + (a >= b));
}
pair("null-undefined", null, undefined);
pair("null-zero", null, 0);
pair("nan-nan", 0 / 0, 0 / 0);
pair("string-number", "10", 9);
pair("string-string", "10", "9");
pair("space-zero", " \n\t", 0);
pair("true-one", true, 1);
pair("hex", "0x10", 16);
pair("bad-hex", "-0x10", -16);
pair("infinity", "Infinity", 1 / 0);
pair("exponent", "1e3", 1000);
pair("minus-zero", "-0", 0);
print(show(+"") + show(+" 12 ") + show(+"1_0") + show(+".5") + show(+"5.") + show(+".") + show(+"0b11") + show(+"12px"));
print(show(!0) + show(!"0") + show(!"") + show(!!(0 / 0)) + show(void 1) + show(typeof missing) + show(typeof null));
print(show(0 || "x") + show("" && 1) + show(null ?? 2) + show(0 ?? 2) + show(1 && 2 && 3) + show(0 || null));
