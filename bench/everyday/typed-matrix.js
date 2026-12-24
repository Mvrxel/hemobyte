// Doubles and floats in typed arrays: a matrix product, a convolution and running statistics.
function multiply(a, b, out, n) {
    for (let i = 0; i < n; i++)
        for (let k = 0; k < n; k++) {
            const x = a[i * n + k];
            for (let j = 0; j < n; j++) out[i * n + j] += x * b[k * n + j];
        }
}
const n = 64, a = new Float64Array(n * n), b = new Float64Array(n * n);
for (let i = 0; i < n * n; i++) { a[i] = i % 17 / 16; b[i] = i % 23 / 32 - 0.25; }
const product = new Float64Array(n * n);
for (let round = 0; round < 3; round++) multiply(a, b, product, n);
const signal = new Float32Array(20000), kernel = Float32Array.of(0.0625, 0.25, 0.375, 0.25, 0.0625), smooth = new Float32Array(signal.length);
for (let i = 0; i < signal.length; i++) signal[i] = (i * 7919 % 1000) / 8;
for (let round = 0; round < 3; round++) {
    for (let i = 2; i < signal.length - 2; i++) {
        let sum = 0;
        for (let k = 0; k < 5; k++) sum += signal[i + k - 2] * kernel[k];
        smooth[i] = sum;
    }
    signal.set(smooth);
}
let mean = 0, spread = 0;
for (let i = 0; i < smooth.length; i++) {
    const delta = smooth[i] - mean;
    mean += delta / (i + 1);
    spread += delta * (smooth[i] - mean);
}
print(product.reduce((sum, x) => sum + x, 0) + " " + product[1234] + " " + mean + " " + spread / smooth.length);
