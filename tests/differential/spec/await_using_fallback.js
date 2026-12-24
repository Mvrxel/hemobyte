// ECMA-262 §7.5.3: call,return,caught. Both QuickJS pins: call,caught,return.
const trace = [];
(async () => {
  try { await using r = {[Symbol.dispose]() { trace.push("call"); throw 1; }}; }
  catch (e) { trace.push("caught"); }
})();
trace.push("return");
Promise.resolve().then(() => print(trace.join()));
