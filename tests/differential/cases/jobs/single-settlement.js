const p = new Promise((resolve, reject) => {
  print("executor", resolve.length, reject.length);
  resolve({ then(next) { print("adopt"); next(42); next(43); } });
  reject("too late");
  throw "also too late";
});
print("identity", Promise.resolve(p) === p);
Promise.reject(p).catch(reason => print("reason", reason === p));
p.then(value => print("accepted", value));
new Promise(() => { throw "early"; }).catch(reason => print("caught", reason));
print("end");
