// SHA-256 on byte arrays: 32-bit rotations, shifts and wrapping sums.
const primes = [];
for (let n = 2; primes.length < 64; n++) if (primes.every(p => n % p)) primes.push(n);
const fraction = x => (x - Math.floor(x)) * 4294967296 | 0;
const K = Int32Array.from(primes, p => fraction(Math.cbrt(p))), initial = Int32Array.from(primes.slice(0, 8), p => fraction(Math.sqrt(p)));
function sha256(bytes) {
    const padded = new Uint8Array(bytes.length + 72 >> 6 << 6), view = new DataView(padded.buffer);
    padded.set(bytes);
    padded[bytes.length] = 128;
    view.setUint32(padded.length - 4, bytes.length * 8);
    const state = Int32Array.from(initial), w = new Int32Array(64);
    for (let at = 0; at < padded.length; at += 64) {
        for (let i = 0; i < 16; i++) w[i] = view.getInt32(at + i * 4);
        for (let i = 16; i < 64; i++) {
            const x = w[i - 15], y = w[i - 2];
            w[i] = w[i - 16] + w[i - 7] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10);
        }
        let [a, b, c, d, e, f, g, h] = state;
        for (let i = 0; i < 64; i++) {
            const t = h + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + K[i] + w[i] | 0;
            const u = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c) | 0;
            h = g; g = f; f = e; e = d + t | 0; d = c; c = b; b = a; a = t + u | 0;
        }
        [a, b, c, d, e, f, g, h].forEach((x, i) => { state[i] += x; });
    }
    return state;
}
const hex = state => Array.from(state, x => (x >>> 0).toString(16).padStart(8, "0")).join("");
print(hex(sha256(new Uint8Array(0))));
const data = new Uint8Array(70000);
for (let i = 0; i < data.length; i++) data[i] = i * 31 + (i >> 8);
let digest = sha256(data);
for (let i = 0; i < 400; i++) digest = sha256(new Uint8Array(digest.buffer));
print(hex(digest));
