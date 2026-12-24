// Changes to one element of arguments leave the others sharing their parameters. Needs no built-ins.
function show(name, ...v) { let s = ""; for (let i = 0; i < v.length; i++) s += (i ? "," : "") + v[i]; print(name + ": " + s); }
(function (a, b, c) {
  delete arguments[1]; a = 10; b = 20; c = 30;
  show("deleted", arguments[0], arguments[1], arguments[2]);
  arguments[1] = 5; arguments[0] = 11; show("added again", a, b, arguments[1]);
})(1, 2, 3);
(function (a, b) {
  arguments[100000] = 7; a = 10; arguments[1] = 20;
  show("far element", arguments[0], b, arguments[100000], arguments.length);
  delete arguments[0]; a = 11; b = 21; show("then deleted", arguments[0], arguments[1]);
  arguments[0] = 5; show("then added", a, arguments[0]);
})(1, 2);
(function (a, b) {
  arguments[4294967294] = 7; arguments.x = 1; a += 9; b++; arguments[0]++; --arguments[1];
  show("last index", a, arguments[0], b, arguments[1], arguments[4294967294]);
})(1, 2);
(function (a) {
  arguments[100000] = 7; const inner = v => { a = v; return arguments[0]; };
  show("through a closure", inner(5), inner({ toString: () => "o" }), typeof a);
  let junk; for (let i = 0; i < 200000; i++) junk = { i }; show("after collections", arguments[0], junk.i);
})(1);
