function f() { 'use strict'; return this === undefined ? 'free' : this.value; }
const outer = {value: 'outer', f}, inner = Object.create({f});
inner.value = 'inner';
with (outer) with (inner) {
  print(f(), (f)(), (0, f)());
  inner[Symbol.unscopables] = {f: true};
  print(f(), delete f, f());
}
with ('abc') print(length, toUpperCase());
var values = 'outer';
with ([1, 2]) print(values, join('-'));
with ({eval: f, value: 'object'}) print(eval(1));
function mapped(x, obj) {
  with (obj) { var x = 7; print(x, arguments[0]); }
}
mapped(2, {});
mapped(2, {x: 3});
