class Sub extends Promise {}
const pair = Sub.withResolvers();
print(Object.keys(pair).join(","), pair.promise instanceof Sub);
pair.promise.then(v => print("received", v));
pair.resolve({ then(resolve) { print("adopt"); resolve(4); } });
pair.reject("too late");
Promise.try(function (a, b) {
  "use strict";
  print("call", this === undefined, arguments.length);
  return a + b;
}, 20, 22).then(n => print("sum", n));
Promise.try(() => { throw "failed"; }).catch(e => print("caught", e));
Promise.try(1).catch(e => print(e.name));
print("sync end");
