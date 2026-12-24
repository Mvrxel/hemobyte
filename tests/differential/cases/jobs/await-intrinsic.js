const ready = Promise.resolve(3);
Object.defineProperty(ready, "then", { get() { throw "unexpected public then"; } });
const later = {
  get then() {
    print("getter");
    return function (yes, no) {
      print("called", this === later);
      yes({ then(resolve) { resolve(4); } });
      no(99);
    };
  }
};
const original = Promise;
Promise = null;
(async () => {
  const first = await later;
  print("ready", first);
  return (await ready) + first;
})().then(print);
original.resolve().then(() => print("peer")).then(() => print("peer child"));
print("end");
