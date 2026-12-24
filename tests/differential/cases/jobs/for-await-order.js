const trace = [];
const record = x => trace.push(x);
const source = {
  i: 0,
  [Symbol.iterator]() { throw "wrong method"; },
  [Symbol.asyncIterator]() { record("open"); return this; },
  get next() {
    record("cache");
    return function () {
      const n = ++this.i;
      record("next" + n + ":" + arguments.length);
      return { then(resolve) { record("step" + n); resolve({ done: n > 2, value: Promise.resolve(n) }); } };
    };
  },
  return() { throw "unexpected close"; }
};
async function run() {
  const reads = [];
  for await (const p of source) {
    record(p instanceof Promise);
    const x = await p;
    reads.push(() => x);
    if (x === 1) continue;
    record("body" + x);
  }
  record(reads.map(f => f()).join(":"));
  for await (const [x] of [Promise.resolve([3]), { then(f) { f([4]); } }]) record(x);
  for await (const c of "a𝄞") record(c);
  print(trace.join(","));
}
run();
record("end");
Promise.resolve().then(() => record("peer")).then(() => record("child"));
