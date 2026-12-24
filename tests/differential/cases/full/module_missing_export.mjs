// Linking fails before the dependency or this body run.
import { missing } from "./module_dependency.mjs";
print("must not run", missing);
