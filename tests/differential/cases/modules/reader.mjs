// This cycle is legal: the function captures the cell without reading it during linking.
import { count } from "./counter.mjs";
export function read() { return count; }
