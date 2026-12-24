/*---
description: A SyntaxError from eval is not an early error.
negative:
  phase: parse
  type: SyntaxError
---*/
eval("var var");
