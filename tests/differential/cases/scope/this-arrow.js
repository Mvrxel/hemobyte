function make() { return () => this.x; }
let a = { x: 1, make: make };
let b = { x: 2, read: a.make() };
a.x = 3;
print(b.read());
