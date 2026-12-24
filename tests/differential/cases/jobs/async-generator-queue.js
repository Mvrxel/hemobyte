let stream;
function show(label, promise) {
  promise.then(r => print(label, r.value, r.done), e => print(label, "error", e));
}
async function* produce(x = (print("default"), 3)) {
  print("begin", x);
  try {
    const y = yield { then(yes) { print("then"); yes(x); } };
    print("sent", y);
    await 0;
    try { yield y + 1; } catch (e) { print("caught", e); }
    yield 10;
  } finally {
    print("cleanup", await 11);
    yield 12;
  }
}
stream = produce();
print("called");
show("a", stream.next(99));
show("b", stream.next(5));
show("c", stream.throw("injected"));
show("d", stream.return(Promise.resolve(80)));
show("e", stream.next());
show("f", stream.next());
Promise.resolve().then(() => print("peer"));
print("end");
