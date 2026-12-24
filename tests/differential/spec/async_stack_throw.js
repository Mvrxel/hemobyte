// ECMA-262 §7.5.4: throw,earlier,return. Both QuickJS pins: throw,return,earlier.
const trace = [], s = new AsyncDisposableStack();
s.defer(() => { trace.push("earlier"); });
s.defer(() => { trace.push("throw"); throw 1; });
const disposal = s.disposeAsync();
trace.push("return");
disposal.catch(() => print(trace.join()));
