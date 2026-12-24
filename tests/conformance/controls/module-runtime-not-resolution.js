/*---
description: A SyntaxError during evaluation is not a linking error.
negative:
  phase: resolution
  type: SyntaxError
flags: [module]
---*/
eval("var var");
