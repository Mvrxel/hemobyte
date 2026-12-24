function digits(a, b, c) { return this.x * 1000 + a * 100 + b * 10 + c; }
let first = { x: 1 };
let second = { x: 9 };
let one = digits.bind(first, 2);
let two = one.bind(second, 3);
first.x = 5;
print(one(7, 8), two(4), two(9));
print(digits.bind.length, one.name, one.length, two.name, two.length, two.prototype);
function receiver() { "use strict"; return this; }
print(receiver.bind()() === undefined, receiver.bind(null)() === null, receiver.bind(false)() === false);
