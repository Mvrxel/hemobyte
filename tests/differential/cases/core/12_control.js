var s = "";
outer: for (var i = 0; i < 4; i++) {
  for (var j = 0; j < 4; j++) {
    if (j === 2) continue outer;
    if (i === 3) break outer;
    s += i + "" + j + " ";
  }
}
print(s + i + " " + j);
function pick(x) {
  var out = "";
  switch (x) { case 1: out += "one "; case 2: out += "two "; break; default: out += "default "; case 3: out += "three "; }
  return out;
}
print(pick(1) + "|" + pick(2) + "|" + pick(3) + "|" + pick("1") + "|" + pick(0 / 0));
function finish(mode) {
  for (var k = 0; k < 2; k++) {
    try { if (mode === 0) return "try"; if (mode === 1) throw "thrown"; if (mode === 2) continue; s = "end"; }
    catch (e) { return "catch " + e; }
    finally { s = "finally" + k; if (mode === 3) return "override"; }
  }
  return "loop";
}
print(finish(0) + s + " " + finish(1) + s + " " + finish(2) + s + " " + finish(3) + s);
do { s = "once"; } while (false);
print(s);
for (var n = 5, t = ""; n--;) t += n;
print(t + n);
block: { s = "in"; break block; }
print(s);
if (s) ; else print("no");
