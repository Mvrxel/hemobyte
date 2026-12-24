/*---
description: Together with isolation-2, shows that each run gets a new realm.
---*/
assert.sameValue(Object.prototype.leaked, undefined);
Object.prototype.leaked = 1;
