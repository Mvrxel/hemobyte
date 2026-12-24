// A failed module evaluation is a runtime error, not an unhandled rejection.
print("module start");
Promise.resolve().then(() => print("peer"));
await Promise.reject(new RangeError("module stopped"));
print("unreachable");
