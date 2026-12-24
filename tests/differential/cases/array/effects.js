const p = Array.prototype;
let log = "";
const a = {
  get length() { log += "L"; return 2; }, set length(n) { log += "l" + n; },
  get 0() { log += "A"; return { toString() { log += "T"; return "x"; } }; },
  get 1() { log += "B"; return "y"; }, set 2(v) { log += "s" + v; }
};
print(p.join.call(a, { toString() { log += "S"; return "文"; } }) + " " + log);
log = "";
print(p.push.call(a, 7) + " " + log);
print(p.pop.call(a) + " " + log + " " + (1 in a));
log = "";
try { p.map.call(a, null); } catch (e) { print(e.name + " " + log); }
const b = [1, , 3];
p[1] = 2;
const c = b.slice({ valueOf() { log += "s"; return 0; } }, { valueOf() { log += "e"; return 2; } });
delete p[1];
print(log + " " + c.join() + " " + (1 in c));
const partial = { length: 1, set 2(v) { throw v; } };
try { p.push.call(partial, "ok", "stop"); } catch (e) { print(e + " " + partial[1] + " " + partial.length); }
const x = [1];
x.join = function () { return this === x ? 42 : 0; };
print(x.toString());
x.join = 0;
print(x.toString());
