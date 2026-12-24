// An RGBA image in a clamped array: gradient, grayscale, blur, threshold, histogram and run lengths.
const width = 320, height = 220, image = new Uint8ClampedArray(width * height * 4);
for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
        const at = (y * width + x) * 4;
        image[at] = x * 2;
        image[at + 1] = y * 3 - x;
        image[at + 2] = (x ^ y) * 1.5;
        image[at + 3] = 255;
    }
const gray = new Uint8Array(width * height);
for (let i = 0; i < gray.length; i++) gray[i] = image[i * 4] * 0.299 + image[i * 4 + 1] * 0.587 + image[i * 4 + 2] * 0.114;
let from = gray, to = new Uint8Array(gray.length);
for (let round = 0; round < 3; round++) {
    for (let y = 1; y < height - 1; y++)
        for (let x = 1; x < width - 1; x++) {
            const at = y * width + x;
            to[at] = (from[at - width - 1] + from[at - width] + from[at - width + 1] + from[at - 1] + from[at] + from[at + 1] +
                from[at + width - 1] + from[at + width] + from[at + width + 1]) / 9;
        }
    [from, to] = [to, from];
}
const histogram = new Uint32Array(256);
for (const value of from) histogram[value]++;
let seen = 0, median = 0;
while (seen < from.length / 2) seen += histogram[median++];
let runs = 0, last = -1, hash = 0;
for (let i = 0; i < from.length; i++) {
    const bit = from[i] > median ? 1 : 0;
    if (bit !== last) runs++;
    last = bit;
    hash = Math.imul(hash, 31) + from[i] | 0;
}
print(median + " " + runs + " " + hash + " " + image.subarray(8000, 8012).join());
