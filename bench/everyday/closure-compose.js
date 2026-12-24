// Functions that make functions: composition, currying, partial application, memoizing and once.
const compose = (...steps) => value => steps.reduce((result, step) => step(result), value);
const curry = f => function next(...args) {
    return args.length >= f.length ? f(...args) : (...more) => next(...args, ...more);
};
const memoize = f => {
    const cache = new Map();
    return n => {
        if (!cache.has(n)) cache.set(n, f(n));
        return cache.get(n);
    };
};
const partial = (f, ...bound) => (...rest) => f(...bound, ...rest);
const once = f => { let done = false, value; return () => done ? value : (done = true, value = f()); };
const clamp = curry((low, high, x) => x < low ? low : x > high ? high : x);
const steps = memoize(n => n < 2 ? 0 : 1 + steps(n % 2 ? 3 * n + 1 : n / 2));
let opened = 0;
const open = once(() => ++opened);
let total = 0;
for (let i = 0; i < 20000; i++) {
    const pipeline = compose(x => x + i, clamp(10)(5000), partial((a, b) => a * b, 3), x => x % 1000);
    total += pipeline(i % 700) + steps(i % 900 + 1) + open();
}
const counters = Array.from({ length: 300 }, (_, i) => {
    let count = i;
    return { up: by => count += by, down: () => --count, read: () => count };
});
for (let i = 0; i < 150000; i++) {
    const counter = counters[i % 300];
    if (i % 3) counter.up(i & 3);
    else counter.down();
}
print(total + " " + opened + " " + counters.reduce((sum, counter) => sum + counter.read(), 0));
