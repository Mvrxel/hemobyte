let log = "";
const original = {};
const options = Object.create({ get cause() { log += "c"; return original; } });
const message = { toString() { log += "m"; return "bad"; } };
const e = Error(message, options);
print(log, e.message, e.cause === original, Object.keys(e).length);
print("cause" in Error(undefined, {}), "cause" in Error("", null), "cause" in Error(0, false));
try { new TypeError({ toString() { throw 42; } }, options); } catch (x) { print(x, log); }
try { Error(message, { get cause() { throw 43; } }); } catch (x) { print(x, log); }
