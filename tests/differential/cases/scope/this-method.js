function receiver() { "use strict"; return this; }
let a = { get: receiver };
let b = { get: a.get };
let detached = b.get;
print(a.get() === a, b.get() === b, detached() === undefined);
