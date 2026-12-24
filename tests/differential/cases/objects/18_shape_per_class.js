// A shape does not say what class of object has it. Needs: Object.create, Object.setPrototypeOf, arrays, functions.
function setLength(o) { o.length = 2; return o; }
setLength(Object.create(Array.prototype)); setLength(Object.create(Array.prototype));
const list = setLength([1, 2, 3, 4]); print("array length after a plain object", list.length, list[3], Object.getOwnPropertyNames(list).join());
function name(o) { return o.name; }
name(Object.create(Function.prototype)); name(Object.create(Function.prototype));
print("closure name after a plain object", name(function foo() {}));
function length(o) { return o["length"]; }
length(Object.create(Function.prototype)); print("closure length", length(function (a, b) {}));
const proto = { name: "inherited", prototype: "p" };
function both(o) { return o.name + "," + typeof o.prototype; }
both(Object.create(proto)); both(Object.create(proto));
print("closure with another prototype", both(Object.setPrototypeOf(function bar() {}, proto)));
function setName(o) { try { "use strict"; o.name = "x"; } catch (e) { return e.name; } return o.name; }
const plain = {}; setName(Object.create(plain)); setName(Object.create(plain));
print("closure keeps its read-only name", setName(Object.setPrototypeOf(function baz() {}, plain)));
