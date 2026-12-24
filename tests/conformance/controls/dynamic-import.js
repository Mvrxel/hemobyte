/*---
description: A script imports a relative module.
flags: [async]
---*/
import("./value_FIXTURE.js").then(function (ns) { assert.sameValue(ns.value, 42); }).then($DONE, $DONE);
