const promise = Promise.resolve(7);
print("same", Promise.try(() => promise) === promise);
function Box(executor) {
  print("construct");
  executor(value => print("resolve", value), reason => print("reject", reason));
}
Promise.try.call(Box, () => { print("callback"); throw "failed"; });
