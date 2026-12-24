/*---
description: The error has the wrong constructor.
negative:
  phase: runtime
  type: TypeError
---*/
throw new RangeError("wrong");
