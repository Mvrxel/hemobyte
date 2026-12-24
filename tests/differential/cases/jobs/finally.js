let finish;
const cleanup = new Promise(resolve => { finish = resolve; });
Promise.resolve(4).finally(function () {
  print("cleanup", arguments.length);
  return cleanup;
}).then(value => print("restored", value));
Promise.reject("original").finally(() => 99).catch(reason => print("propagated", reason));
Promise.resolve(5).finally(() => Promise.reject("replacement"))
  .catch(reason => print("overridden", reason));
Promise.resolve().then(() => { print("release"); finish(17); })
  .then(() => print("peer"));
print("end");
