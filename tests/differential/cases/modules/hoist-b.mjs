import getVar, * as ns from "./hoist-a.mjs";
import {after, get} from "./hoist-a.mjs";
export function read() { return after; }
print("hoisted", getVar(), "after" in ns);
try { print(get()); } catch (e) { print(e.name); }
try { print(after); } catch (e) { print(e.name); }
try { print(ns.after); } catch (e) { print(e.name); }
