// qjs reads the iterator method once, before construction, and does not close on next failure.
let log = "";
function Result() { log += "new "; }
const input = {
  get [Symbol.iterator]() { log += "get "; return function () { return this; }; },
  next() { log += "next "; throw "stop"; },
  return() { log += "close "; return {}; }
};
try { Array.from.call(Result, input); } catch (e) { print(log + e); }
