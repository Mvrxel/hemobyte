// The specification converts a computed key before evaluating its value, as qjs does.
const log = [];
({ [{ toString() { log.push("key"); return "k"; } }]: log.push("value") });
print(log.join());
