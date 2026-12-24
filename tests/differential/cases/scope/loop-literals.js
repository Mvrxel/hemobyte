// Literals as loop operands: every loop kind, jump, handler and nested function.
var out = []; function log(v) { out[out.length] = v }
function flush(name) { print(name, out.join()); out = [] }
function kinds(n) { var i = 0, s = 1
    while (i < 5) { s = s * 3 % 1009; i++ } log(s)
    do { s = (s ^ 85) & 1023; i = i - 1 } while (i > 0); log(s)
    for (var k in { a: 1, b: 2 }) { s += k === "a" ? 7 * n : 11 * n } log(s)
    for (var v of [4, 5, 6]) { if (v === 5) continue; s = s * 2 | 0 } log(s); return s }
kinds(2); flush("kinds")
function flow() { outer: for (var i = 0; i < 6; i++) { for (var j = 0; j < 6; j++) { if (j === 4) continue outer; if (i === 3) break outer; if ((i * 10 + j) % 7 === 0) log(i * 10 + j) } } }
flow(); flush("flow")
function handlers() { for (var i = 0; i < 8; i++) { try { if (i % 3 === 1) throw i * 100; if (i === 5) return "ret" + i; log(i) } catch (e) { log(e / 4); if (e === 400) continue } finally { log("f" + i * 2) } log("end" + i) } }
log(handlers()); flush("handlers")
function outside() { try { for (var i = 0; ; i++) { if (i * 3 > 10) throw { at: i } } } catch (e) { return e.at * 3 + 1000 } } log(outside()); flush("outside")
function pick(x) { for (var i = 0; i < 2; i++) switch (x) { case 1: log("one"); break; case "1": log("str"); break; case 1.5: log("half"); case 2: log("fall"); break; default: log("none"); case -0: log("zero") } }
pick(1); pick("1"); pick(1.5); pick(0); pick("x"); flush("switch")
function nested() { var fs = []; for (let i = 0; i < 3; i++) { fs[i] = function (x) { for (var k = 0; k < 2; k++) x = x * 17 + i * 1000; return x } } return fs[0](1) + "," + fs[1](1) + "," + fs[2](2) } log(nested()); flush("closures")
function mutate() { var x = 5, a = [1, 2, 3], o = { p: 2, 7: "seven" }; for (var i = 0; i < 3; i++) { x *= 5; a[1] *= 5; a[2] = 5; o.p **= 2; o[7] += 5; o.q = 5; o.q++; x = x - 5; 5 * x; a[0] = 5 - a[0] } return [x, a, o.p, o[7], o.q, 5].join() } log(mutate()); flush("mutate")
function types(x) { var n = 0; for (var i = 0; i < 4; i++) { if (typeof x === "string") n += 1.5 * i; else if (typeof x === "number" && x == "7") n -= 0.25 / (i + 1); n = "" + n + "!" ; n = parseFloat(n) } return n } log(types("s")); log(types(7)); flush("types")
function objs() { for (var i = 0; i < 3; i++) { var b = 10n * BigInt(i) ** 2n; log(b); log({ valueOf() { return i * 6 } } * 7); log([1, 2, 3][2 * i % 3]); log("abc"[i * 1]) } } objs(); flush("objects")
function many(x) { for (var i = 0; i < 2; i++) { x = x*1000%1001+x*1002%1003+x*1004%1005+x*1006%1007+x*1008%1009+x*1010%1011+x*1012%1013+x*1014%1015+x*1016%1017+x*1018%1019; for (var j = 0; j < 2; j++) x = x*2000%2001+x*2002%2003+x*2004%2005+x*1010%1011 } return x } log(many(3)); flush("many")
function recur(n) { var s = 0; for (var i = 0; i < 2; i++) { if (n > 0) s += recur(n - 1) * 3 % 101; s = s * 2 + 1 } return s } log(recur(6)); flush("recursion")
var top = 0; for (var i = 0; i < 4; i++) { top = top * 9 + 5 } print(top)
