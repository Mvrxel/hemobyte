// Captured variables, function values and calls through a parameter.
function counter(step) {
    var total = 0;
    return function (i) {
        total = (total + step * i) % 1000003;
        return total;
    };
}
function repeat(n, f) {
    var i, last;
    for (i = 0; i < n; i++)
        last = f(i);
    return last;
}
var a = counter(3), b = counter(7);
print(repeat(700000, a));
print(repeat(700000, b));
print(a(0) - b(0));
