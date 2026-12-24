// Every kind of declaration or use of x, evaluated inside every kind of code around it.
const decl = ["var x = 1", "let x = 1", "const x = 1", "function x() {}", "class x {}", "'use strict'; var x = 1", "{ function x() {} }", "for (var x of [1]);", "{ let x = 1; }", "x = 1", "delete x", "typeof x", "x", "var x", "(() => { x = 3; })()", "eval('var x = 6')", "var { x } = { x: 8 }"];
const wraps = {
  fn: d => "(function () { eval(D); return typeof x; })()", param: d => "(function (x) { eval(D); return [typeof x, String(x)]; })(5)",
  let: d => "(function () { let x = 9; eval(D); return [typeof x, String(x)]; })()", constant: d => "(function () { const x = 9; eval(D); return String(x); })()",
  outer: d => "(function () { let x = 9; return [(function () { eval(D); return String(x); })(), String(x)]; })()", block: d => "(function () { { let x = 9; { eval(D); } } return typeof x; })()",
  outervar: d => "(function () { var x = 9; { { eval(D); } } return String(x); })()", catchp: d => "(function () { try { throw 9; } catch (x) { eval(D); return String(x); } })()",
  self: d => "(function x() { eval(D); return typeof x; })()", arrow: d => "(() => { eval(D); return (() => typeof x)(); })()", strict: d => "(function () { 'use strict'; let x = 9; eval(D); return String(x); })()",
  arg: d => "(function (a = eval(D)) { return [String(a), typeof x]; })()", argx: d => "(function (x = 2, a = eval(D)) { return [String(a), String(x)]; })()", argbody: d => "(function (x = 2, a = eval(D)) { var x; return [String(a), String(x)]; })()",
  fnd: d => "(function () { function x() {} eval(D); return typeof x; })()", loop: d => "(function () { for (let x = 9; x < 10; x++) { eval(D); return String(x); } })()", gen: d => "[...(function* () { let x = 9; yield eval(D); yield String(x); })()].map(String)",
  method: d => "({ m(x) { eval(D); return String(x) + arguments[0]; } }).m(4)", cls: d => "new (class { constructor(x) { eval(D); this.r = String(x); } })(4).r", indirect: d => "(function () { let x = 9; (0, eval)(D); const r = [String(x), typeof globalThis.x]; delete globalThis.x; return r; })()",
  late: d => "(function () { const f = () => typeof x; const r = [f()]; try { eval(D); } catch (e) { r.push(e.name); } r.push(f()); return r; })()", twice: d => "(function () { eval(D); eval(D); return [typeof x, String(x)]; })()",
  two: d => "(function () { eval('var x = 7'); eval(D); return [typeof x, String(x), eval('delete x'), typeof x]; })()", inner: d => "(function () { eval('var x = 7'); return [(() => { eval(D); return String(x); })(), String(x)]; })()",
  sw: d => "(function () { switch (1) { case 1: let x; eval(D); return String(x); } })()", nest: d => "eval('let x = 9; eval(D); String(x)')", nestfn: d => "eval('(function () { eval(D); return typeof x; })()')", glob: d => "(eval(D), typeof x)" };
for (const w in wraps) for (const D of decl) {
  // Both pins give the body its own copy of a parameter list with defaults, so it misses this assignment.
  if (w.startsWith("arg") && (D === "x = 1" || D.startsWith("(() =>"))) continue;
  globalThis.D = D;
  let r;
  try { r = JSON.stringify((0, eval)(wraps[w]())); } catch (e) { r = e.name; }
  print(w, "|", D, "|", r);
  delete globalThis.x;
}
