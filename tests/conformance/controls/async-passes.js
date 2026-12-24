/*---
description: Completion arrives in a later job.
flags: [async]
---*/
Promise.resolve().then(function () { $DONE(); });
