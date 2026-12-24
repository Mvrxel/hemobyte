function receiver() { "use strict"; return this; }
function pair(a, b) { return this.x + a * 10 + b; }
let obj = { x: 100 };
print(receiver.call() === undefined, receiver.call(null) === null, receiver.call(0) === 0);
print(receiver.call(obj) === obj, Function.prototype.call.call(pair, obj, 2, 7));
function sloppy() { return this; }
print(sloppy.call(null) === sloppy(), typeof sloppy.call(0));
try { Function.prototype.call.call(1); } catch (e) { print(e.name); }
