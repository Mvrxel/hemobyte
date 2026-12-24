function Box(executor) {
  print("construct", executor.length);
  executor(value => print("resolve", value), reason => print("reject", reason));
  this.boxed = true;
}
Box.any = Promise.any;
Box.resolve = function (x) { print("input", this === Box, x); return Promise.resolve(x); };
Box[Symbol.species] = null;
print("static receiver", Box.any([11, 22]).boxed);
const p = Promise.resolve(3);
p.constructor = { get [Symbol.species]() { print("species"); return Box; } };
print("child", p.then(value => value + 2).boxed);
p.then(() => { throw "handler"; });
p.constructor = { [Symbol.species]: 1 };
try { p.then(); } catch (e) { print(e.name); }
p.constructor = { [Symbol.species]: null };
p.then(value => print("fallback", value));
function Child(executor) {
  print("wrapper");
  return new Promise(executor);
}
p.constructor = { [Symbol.species]: Child };
p.finally(() => { print("cleanup"); return 6; }).then(value => print("restored", value));
print("end");
