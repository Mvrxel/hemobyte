function Target(x) { this.arg = x; this.target = new.target; }
function Other() {}
let Bound = Target.bind(null, 3);
let o = Reflect.construct(Bound, [5], Other);
print(o.arg, o.target === Other, o instanceof Other, o instanceof Target);
let Arrow = (() => 10).bind(null);
try { new Arrow(); } catch (e) { print(e.name); }
