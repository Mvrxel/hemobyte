/*---
description: Bellard QuickJS prints this error without its constructor.
negative:
  phase: runtime
  type: Test262Error
---*/
throw new Test262Error("expected");
