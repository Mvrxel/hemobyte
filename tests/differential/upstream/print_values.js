// qjs prints values that are not strings with its inspector, quickjs-ng with ToString.
print(-0); print(1n); print([1, "a"], { a: 1 }); print(Symbol("s"));
print("text after a NUL is lost in quickjs-ng:\0shown by qjs");
const wide = -0x10000000000000001n, box = Object(wide);
print(0n, 9007199254740993n, wide, box);
box.x = wide;
box.self = box;
console.log([box, [wide, box]], { wide });
