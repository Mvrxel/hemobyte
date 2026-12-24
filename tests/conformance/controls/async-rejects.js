/*---
description: The test reports a failure.
flags: [async]
---*/
Promise.reject(new TypeError("late")).then($DONE, $DONE);
