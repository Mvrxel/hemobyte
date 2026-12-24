/*---
description: An assertion fails in a module.
flags: [module]
---*/
import { value } from "./value_FIXTURE.js";
assert.sameValue(value, 41);
