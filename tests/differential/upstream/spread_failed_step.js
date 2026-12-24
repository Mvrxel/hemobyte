// A failing step ends the iterator, so spread must not call its return method. quickjs-ng calls it.
let log = [];
const say = (x) => { log.push(x); return x; };
const iter = (step) => ({ [Symbol.iterator]() { return { next: step, return() { say("return"); return {}; } }; } });
const tries = (label, f) => { try { f(); } catch (e) { print(label, "throws", e, log.join()); } log = []; };
tries("next, in an array", () => [...iter(() => { say("next"); throw "boom"; })]);
tries("value, in an array", () => [...iter(() => ({ done: false, get value() { throw "value"; } }))]);
tries("done, in an array", () => [...iter(() => ({ get done() { throw "done"; } }))]);
tries("next, in a call", () => Math.max(...iter(() => { say("next"); throw "boom"; })));
