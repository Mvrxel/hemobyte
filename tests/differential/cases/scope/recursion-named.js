let factorial = function again(n) {
    if (n === 0) return 1;
    return n * again(n - 1);
};
let saved = factorial;
factorial = null;
print(saved(5), typeof again);
