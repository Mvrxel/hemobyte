/*---
description: A module imports a relative module and itself.
flags: [module]
---*/
import { value } from "./value_FIXTURE.js";
import * as self from "./module-passes.js";
export const here = this;
assert.sameValue(value, 42);
assert.sameValue(self.here, undefined);
