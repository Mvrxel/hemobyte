// Fails silently in the body, after linking.
import "./module_dependency_silent.mjs";
await null;
throw new RangeError("runtime");
