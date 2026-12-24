/*---
description: Linking fails because the export does not exist.
negative:
  phase: resolution
  type: SyntaxError
flags: [module]
---*/
$DONOTEVALUATE();
import { missing } from "./value_FIXTURE.js";
