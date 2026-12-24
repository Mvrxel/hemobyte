const original = Promise.resolve;
Promise.resolve = x => {
  if (x === 2) throw "resolve failed";
  return { then(yes) { yes(x); yes(77); } };
};
function source(failStep) {
  let i = 0;
  return {
    [Symbol.iterator]() { return this; },
    next() {
      if (failStep) throw "next failed";
      return { value: ++i, done: i > 2 };
    },
    return() { print("close", i); throw "secondary"; }
  };
}
Promise.all(source(false)).catch(reason => print(reason));
Promise.all(source(true)).catch(reason => print(reason));
Promise.resolve = original;
print("end");
