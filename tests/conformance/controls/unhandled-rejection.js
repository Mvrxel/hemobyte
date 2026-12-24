/*---
description: test262 does not treat an unhandled rejection as a failure.
---*/
Promise.reject(new Error("unhandled"));
