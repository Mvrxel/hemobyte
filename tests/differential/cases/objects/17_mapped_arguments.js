// Which elements of a sloppy function's arguments still share a parameter's variable. Needs: Object.defineProperty, freeze and seal.
function show(name, ...v) { let s = ""; for (let i = 0; i < v.length; i++) s += (i ? "," : "") + v[i]; print(name + ": " + s); }
function flags(o, k) { const d = Object.getOwnPropertyDescriptor(o, k); return d ? ("value" in d ? d.value + (d.writable ? "w" : "-") : "accessor ") + (d.enumerable ? "e" : "-") + (d.configurable ? "c" : "-") : "none"; }

(function (a, b, c) {
  Object.defineProperty(arguments, 0, { writable: false });
  a = 10; b = 20; arguments[2] = 30;
  show("one read-only element", arguments[0], arguments[1], c, flags(arguments, 0), flags(arguments, 1));
  arguments[0] = 99; arguments[1] = 21;
  show("later writes", a, arguments[0], b);
})(1, 2, 3);
(function (a, b) {
  Object.defineProperty(arguments, 0, { value: 5, writable: false });
  show("a value reaches the variable before the link is cut", a, arguments[0]);
  a = 6; show("then not", a, arguments[0]);
  Object.defineProperty(arguments, 0, { value: 7 }); show("redefined", a, arguments[0]);
  Object.defineProperty(arguments, 0, { writable: true }); a = 8; arguments[0] = 9; show("writable again, still separate", a, arguments[0]);
  b = 3; show("neighbour", arguments[1]);
})(1, 2);
(function (a, b) {
  Object.defineProperty(arguments, 0, { enumerable: false });
  a = 10; show("hidden but shared", arguments[0], flags(arguments, 0));
  arguments[0] = 11; show("written through", a);
  Object.defineProperty(arguments, 0, { value: 12 }); show("defined through", a, flags(arguments, 0));
  Object.defineProperty(arguments, 0, { configurable: false }); a = 13; arguments[1] = 14; show("fixed but shared", arguments[0], b, flags(arguments, 0));
  let threw = "no"; try { Object.defineProperty(arguments, 0, { enumerable: true }); } catch (e) { threw = e.name; }
  a = 15; show("a refused change keeps the link", threw, arguments[0]);
  Object.defineProperty(arguments, 0, { writable: false }); a = 16; show("then read-only", arguments[0], flags(arguments, 0));
})(1, 2);
(function (a, b) {
  let got = "";
  Object.defineProperty(arguments, 0, { get() { return "g"; }, set(v) { got += v; }, configurable: true });
  a = 10; arguments[0] = 5; b = 20; show("accessor", a, arguments[0], got, arguments[1]);
  Object.defineProperty(arguments, 0, { value: 6, writable: true }); a = 11; show("data again", a, arguments[0]);
})(1, 2);
(function (a, b) {
  Object.freeze(arguments); a = 10; b = 20; arguments[0] = 5;
  show("frozen", a, arguments[0], arguments[1], flags(arguments, 0), Object.isFrozen(arguments));
})(1, 2);
(function (a, b) {
  Object.seal(arguments); a = 10; arguments[1] = 20;
  show("sealed", arguments[0], b, flags(arguments, 0), delete arguments[0], Object.isSealed(arguments), Object.isFrozen(arguments));
})(1, 2);
(function (a, b) {
  Object.preventExtensions(arguments); a = 10; arguments[1] = 20; delete arguments[0]; arguments[0] = 5;
  show("not extensible", a, arguments[0], b, 0 in arguments);
})(1, 2);
(function (a, b, c) {
  Object.defineProperty(arguments, 1, { enumerable: false });
  delete arguments[0]; a = 10; show("deleted", arguments[0], 0 in arguments);
  arguments[0] = 5; show("added again", a, arguments[0]);
  b = 20; c = 30; arguments.x = 1; let keys = ""; const names = Object.getOwnPropertyNames(arguments); for (let i = 0; i < names.length; i++) keys += names[i] + ";"; show("the rest", arguments[1], arguments[2], keys);
})(1, 2, 3);
(function (a, b) {
  const kept = () => a, args = arguments;
  Object.defineProperty(args, "0", { enumerable: false });
  args[0] = 10; show("closure", kept()); a = 11; show("closure and element", kept(), args[0]);
  Object.defineProperty(args, 0, { writable: false }); a = 12; show("closure after", kept(), args[0]);
  const child = Object.create(args); child[1] = 9; show("inherited", b, args[1], child[1]); b = 21; show("read through the child", Object.create(args)[1]);
})(1, 2);
(function (a) {
  Object.defineProperty(arguments, 0, { enumerable: false });
  a = 10; show("no parameter for the rest", arguments[0], arguments[1], arguments.length);
  arguments[1] = 5; Object.defineProperty(arguments, 1, { writable: false }); show("extra", arguments[1], flags(arguments, 1));
})(1, 2);
(function (a, b) { Object.defineProperty(arguments, 0, { enumerable: false }); b = 5; show("a missing argument never shares", arguments[1], arguments.length); arguments[1] = 6; show("nor when added", b); })(1);
(function (a, a) { Object.defineProperty(arguments, 0, { enumerable: false }); a = 9; show("a repeated name shares the last", arguments[0], arguments[1]); })(1, 2);
(function (a) { "use strict"; Object.defineProperty(arguments, 0, { enumerable: false }); a = 9; show("strict", arguments[0]); })(1);
(function (a, b = 0) { Object.defineProperty(arguments, 0, { enumerable: false }); a = 9; show("defaults", arguments[0]); })(1);
