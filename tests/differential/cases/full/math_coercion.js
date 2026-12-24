let trace = "";
function arg(name, x) {
  return { valueOf() { trace += name; return x; } };
}
const stop = { valueOf() { trace += "!"; throw "stop"; } };
const methods = [Math.abs, Math.clz32, Math.pow, Math.atan2, Math.imul, Math.min, Math.max, Math.hypot];
for (let i = 0; i < methods.length; i++) {
  const f = methods[i];
  trace = "";
  try { print(f.name, f.length, f(arg("a", "3"), arg("b", 2), stop), trace); }
  catch (e) { print(f.name, f.length, e, trace); }
  trace = "";
  try { print(f(arg("a", NaN), stop, arg("c", 0)), trace); }
  catch (e) { print(e, trace); }
}
try { Math.hypot(Infinity, stop); } catch (e) { print(e); }
try { Math.min(NaN, Symbol()); } catch (e) { print(e.name); }
try { Math.imul(Symbol(), stop); } catch (e) { print(e.name); }
print(Math.max(false, null, "0x10"), Math.min(true, "-2"), Math.abs(undefined));
