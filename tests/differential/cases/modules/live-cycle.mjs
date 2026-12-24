import "./counter.mjs";
import step, * as original from "././counter.mjs";
import { increment, read, "current value" as value, counter } from "./barrel.mjs";
import * as barrel from "./barrel.mjs";

print("same instance", step === increment, counter === original, "default" in barrel);
print("live", value, increment(), read(), step(), value, original.count);
try { value = 7; } catch (e) { print(e.name, read()); }
