/*---
description: An uncaught exception follows completion.
flags: [async]
---*/
$DONE();
throw new Error("after");
