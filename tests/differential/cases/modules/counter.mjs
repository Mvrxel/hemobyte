import { read } from "./reader.mjs";

print("counter evaluated");
export let count = 0;
export { read };
export default function () { return ++count; }
