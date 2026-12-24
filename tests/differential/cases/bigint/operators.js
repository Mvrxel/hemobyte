// BigInt() makes a new value each time, so equal operands here are different heap entries.
function attempt(name, f) {
  var r;
  try { var v = f(); r = typeof v === "bigint" ? v.toString() + "n" : typeof v + " " + v; } catch (e) { r = e.name; }
  print(name + " -> " + r);
}
var zero = BigInt(0), one = BigInt(1), uno = BigInt(1), two = BigInt(2), big = BigInt("9007199254740993");
attempt("!0n", function () { return !zero; });
attempt("0n ? 1 : 2", function () { return zero ? 1 : 2; });
attempt("0n || 5", function () { return zero || 5; });
attempt("1n === 1n", function () { return one === uno; });
attempt("1n !== 1n", function () { return one !== uno; });
attempt("switch", function () { switch (one) { case uno: return "hit"; default: return "miss"; } });
attempt("1n == 1", function () { return one == 1; });
attempt("1n == '1'", function () { return one == "1"; });
attempt("1n == true", function () { return one == true; });
attempt("big == 2^53", function () { return big == 9007199254740992; });
attempt("1n < 2n", function () { return one < two; });
attempt("1n < 1.5", function () { return one < 1.5; });
attempt("big > 2^53", function () { return big > 9007199254740992; });
attempt("1n < '2'", function () { return one < "2"; });
attempt("1n + 2n", function () { return one + two; });
attempt("1n + 2", function () { return one + 2; });
attempt("1n + ''", function () { return one + ""; });
attempt("2n * 2n", function () { return two * two; });
attempt("2n * 2", function () { return two * 2; });
attempt("2n ** 2n", function () { return two ** two; });
attempt("2n >> 1n", function () { return two >> one; });
attempt("2n >>> 1n", function () { return two >>> one; });
attempt("-2n", function () { return -two; });
attempt("~2n", function () { return ~two; });
attempt("+2n", function () { return +two; });
attempt("x++", function () { var x = two; x++; return x; });
attempt("x++ value", function () { var x = two; return x++; });
attempt("key", function () { var o = {}; o[two] = "k"; return o["2"]; });
attempt("array index", function () { var a = [1, 2, 3]; return a[two]; });
attempt("typeof", function () { return typeof two; });
attempt("splitmix64", function () {
  var s = BigInt(42), r;
  for (var i = 0; i < 1000; i++) {
    s = BigInt.asUintN(64, s + 0x9e3779b97f4a7c15n);
    r = BigInt.asUintN(64, (s ^ s >> 30n) * 0xbf58476d1ce4e5b9n);
    r = BigInt.asUintN(64, (r ^ r >> 27n) * 0x94d049bb133111ebn);
    r = r ^ r >> 31n;
  }
  return r;
});
