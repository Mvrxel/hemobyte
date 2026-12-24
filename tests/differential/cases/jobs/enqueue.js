let release;
const gate = new Promise(resolve => {
  print("executor");
  release = resolve;
});
gate.then(() => {
  print("first");
  gate.then(() => print("nested"));
}).then(() => print("chained"));
gate.then(() => print("second"));
Promise.resolve().then(() => print("already queued"));
release();
gate.then(() => print("late"));
print("script end");
