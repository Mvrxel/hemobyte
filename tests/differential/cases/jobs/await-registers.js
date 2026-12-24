const sequence = {
  i: 0,
  [Symbol.iterator]() { return this; },
  next() { return { value: ++this.i, done: this.i > 3 }; },
  return() { print("close", this.i); return {}; }
};
async function collect() {
  const steps = [];
  const obj = { base: 10, sum(a, b, c) { return this.base + a + b + c; } };
  for (const i of sequence) {
    const f = () => i;
    try {
      steps.push(obj.sum(i * 2, await i, await f()));
      if (i === 1) continue;
      return steps;
    } finally {
      print("cleanup", await i);
    }
  }
}
collect().then(steps => print(steps.join(",")));
print("end");
