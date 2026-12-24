// The first conversion is ToUint32, the second ToNumber. Both are observable.
const a = [1, 2, 3];
let hints = [];
a.length = { [Symbol.toPrimitive](hint) { hints.push(hint); return hints.length === 1 ? 4294967297 : 1; } };
print(hints.join(), a.length, 1 in a);
let count = 0;
try { a.length = { valueOf() { return ++count; } }; }
catch (e) { print(e.name, count, a.length); }
count = 0;
try { a.length = { valueOf() { if (++count === 2) throw "second"; return 0; } }; }
catch (e) { print(e, count, a.length, a[0]); }
