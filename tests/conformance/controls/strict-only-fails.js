/*---
description: Strict code gets undefined as this, so only the sloppy run passes.
---*/
assert.sameValue((function () { return typeof this; })(), "object");
