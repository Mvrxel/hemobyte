async function count(n, step = 1) {
  if (n === 0) return 0;
  await 0;
  return step + await count(n - 1, step);
}
const owner = {
  base: 10,
  async read(x) {
    const add = async y => this.base + arguments[0] + await y;
    await 0;
    return add(3);
  }
};
const named = async function self(x) {
  await 0;
  print("callee", self === named, arguments.callee === named);
  return x;
};
const proto = Object.getPrototypeOf(count);
print(count.name, count.length, count.prototype, proto.constructor.name);
print(Object.getPrototypeOf(proto) === Function.prototype, Object.prototype.toString.call(owner.read));
try { new count(2); } catch (error) { print(error.name); }
const answer = count(3, 2);
print(answer instanceof Promise);
Promise.all([answer, owner.read.bind(owner)(7), named(19)]).then(values => print(values.join(",")));
print("end");
