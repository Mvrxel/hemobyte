function inspect(a, b, c) { "use strict"; print(this, arguments.length, a, b, c); return 42; }
inspect.apply();
inspect.apply(null, null);
inspect.apply(0, undefined);
print(inspect.apply(false, [1, , 3], 99));
inspect.apply("x", { 0: 8, 1: 9, length: "1.7" });
function forward() { inspect.apply(4, arguments); }
forward(7, 8);
try { inspect.apply(5, "ab"); } catch (e) { print(e.name); }
