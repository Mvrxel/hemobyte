import {read} from "./hoist-b.mjs";
export var before = 2;
export let after = 3;
export default function () { return before; }
export function get() { return after; }
print("finished", read(), get());
