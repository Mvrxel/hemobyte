function source(mode) {
  let i = 0;
  return {
    [Symbol.iterator]() { return this; },
    next() {
      if (mode === "next") throw "step";
      return { value: ++i, done: i > 2 };
    },
    return() { print("close", mode, i); throw "secondary"; }
  };
}
const original = Promise.resolve;
Promise.resolve = () => { throw "resolve"; };
Promise.race(source("race")).catch(print);
Promise.any(source("any")).catch(print);
Promise.allSettled(source("next")).catch(print);
Promise.resolve = () => ({ get then() { throw "lookup"; } });
Promise.allSettled(source("settled")).catch(print);
Promise.resolve = original;
print("end");
