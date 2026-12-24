// qjs prints values that are not strings with its inspector, quickjs-ng with ToString.
print(-0); print(1n); print([1, "a"], { a: 1 }); print(Symbol("s"));
print("text after a NUL is lost in quickjs-ng:\0shown by qjs");
