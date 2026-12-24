/*---
description: A SyntaxError from eval is a runtime error.
negative:
  phase: runtime
  type: SyntaxError
---*/
eval("var var");
