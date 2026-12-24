let start;
const slow = new Promise(resolve => { start = resolve; });
Promise.all([slow, 3, { then(resolve) { resolve(8); resolve(99); } }])
  .then(values => print("ordered", values.length, values[0], values[1], values[2]));
Promise.all([]).then(values => print("empty", values.length));
Promise.all([slow, Promise.reject("first"), Promise.reject("second")])
  .catch(reason => print("failure", reason));
Promise.resolve().then(() => { print("release"); start(9); });
print("end");
