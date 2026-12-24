print("sync");
Promise.reject(new TypeError("nobody listens"));
Promise.resolve().then(() => print("other jobs still run"));
