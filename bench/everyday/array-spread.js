// Destructuring, defaults, rest parameters and spread calls on short arrays and objects.
const add = (x, y = 1, ...rest) => rest.length ? add(x + y, ...rest) : x + y;
const swap = ([a, b]) => [b, a];
const area = ({ size: { w, h } = { w: 1, h: 1 }, scale = 2 }) => w * h * scale;
const range = (...bounds) => [Math.min(...bounds), Math.max(...bounds)];
let total = 0, pair = [1, 2], a = 1, b = 2, c = 3;
for (let i = 0; i < 26000; i++) {
    pair = swap(pair);
    [a, b, c] = [b, c, a + i & 1023];
    total += add(a, b, c) + add(i & 7);
    total += area({ size: { w: i & 3, h: 2 } }) + area({ scale: i & 1 });
    const [low, high] = range(a, b, c, pair[0]);
    const { x, ...others } = { x: low, y: high, z: i & 15 };
    const [first, , third = 9, ...tail] = [x, others.y, i & 1 ? undefined : 4, ...pair];
    total += first + third + tail.length + others.z;
}
print(total + " " + pair + " " + [a, b, c]);
