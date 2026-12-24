/*---
description: Together with isolation-1, shows that each run gets a new realm.
---*/
assert.sameValue(Object.prototype.leaked, undefined);
Object.prototype.leaked = 1;
