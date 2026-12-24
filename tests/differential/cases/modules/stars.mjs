import * as mixed from "./ambiguous.mjs";
import * as self from "./stars.mjs";
export * from "./ambiguous.mjs";
export * from "./barrel.mjs";
export {count} from "./snapshot.mjs";

print("count" in mixed, "default" in mixed, mixed.live, self.count);
print(self.increment(), self.read(), self["current value"], self.count);
