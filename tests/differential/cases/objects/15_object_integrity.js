var sum = 0, base = {}, child = Object.create(base, { n: { value: 6, writable: true } });
function read() { return this.n; }
base.__defineGetter__("x", read);
base.__defineSetter__("x", function (n) { sum += n; });
print((child.__lookupGetter__("x") === read) + " " + child.x + " " + (child.__proto__ === base));
Object.seal(child);
print(Object.isSealed(child) + " " + Object.isFrozen(child) + " " + Object.isExtensible(child));
Object.freeze(base); child.x = 4; child.n = 7;
var d = Object.getOwnPropertyDescriptors(base).x;
print(sum + " " + child.x + " " + (d.set === child.__lookupSetter__("x")) + " " + d.configurable);
Object.freeze(child);
print(Object.isFrozen(child) + " " + (Object.setPrototypeOf(child, base) === child));
try { Object.assign(child, { n: 8 }); } catch (e) { print(e.name + " " + child.n); }
var a = [1, 2, 3], calls = 0;
Object.defineProperty(a, "length", { value: { valueOf() { calls++; return 2; } }, writable: false });
print(calls + " " + a.length + " " + Object.getOwnPropertyDescriptor(a, "length").writable);
