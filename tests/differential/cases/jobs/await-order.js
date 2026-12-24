async function run() {
  print("start");
  const first = await 2;
  print("first " + first);
  const ready = Promise.resolve(3);
  ready.then = () => print("unexpected public then");
  const second = await ready;
  print("second " + second);
  try {
    await Promise.reject("failure");
  } catch (reason) {
    print("caught " + reason);
    return first + second;
  } finally {
    print("finally");
  }
}
run().then(value => print("result " + value));
Promise.resolve().then(() => print("peer")).then(() => print("peer child"));
print("script end");
