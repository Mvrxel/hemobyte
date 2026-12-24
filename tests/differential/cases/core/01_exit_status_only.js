// Needs no builtins at all. A wrong result throws, which changes the exit status.
var a = 6 * 7;
if (a !== 42) throw 1;
var n = 0, i = 0;
while (i < 10) { i = i + 1; if (i % 2) continue; n = n + i; }
if (n !== 30) throw 2;
function fib(k) { return k < 2 ? k : fib(k - 1) + fib(k - 2); }
if (fib(15) !== 610) throw 3;
if (1 / -0 !== -1 / 0) throw 4;
if (0 / 0 === 0 / 0) throw 5;
