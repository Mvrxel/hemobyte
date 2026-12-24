import relay, { count } from "./generator-export.mjs";

const a = count(3), b = relay(8);
print(a.next().value, b.next().value, a.next().value, b.next().value);
print(a.next().done, b.next().done);
async function read(it) { print(await it.next().value, it.next().value); }
read(relay(100));
