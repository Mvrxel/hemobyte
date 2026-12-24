// The CLI reports the unhandled rejection only after the queue drains.
Promise.resolve().then(() => { throw new RangeError("unhandled"); });
Promise.resolve().then(() => print("peer")).then(() => print("peer child"));
