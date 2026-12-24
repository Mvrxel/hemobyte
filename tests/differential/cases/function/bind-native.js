function pair(a, b) { return this.x + a * 10 + b; }
let call = Function.prototype.call.bind(pair, { x: 100 }, 2);
let apply = Function.prototype.apply.bind(pair, { x: 200 });
print(call(7), apply([3, 4]), call.apply(null, [8]), call.call(null, 9));
print(call.toString());
try { new call(1); } catch (e) { print(e.name); }
try { Function.prototype.bind.call(0); } catch (e) { print(e.name); }
