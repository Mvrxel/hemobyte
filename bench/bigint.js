// Digits of pi from Gibbons's unbounded spigot, on integers of growing size.
function digits(count) {
    let q = 1n, r = 0n, t = 1n, k = 1n, n = 3n, l = 3n, out = "";
    while (out.length < count) {
        if (4n * q + r - t < n * t) {
            out += n;
            const next = 10n * (r - n * t);
            n = 10n * (3n * q + r) / t - 10n * n;
            q *= 10n;
            r = next;
        } else {
            const next = (2n * q + r) * l;
            n = (q * (7n * k) + 2n + r * l) / (t * l);
            q *= k;
            t *= l;
            l += 2n;
            k += 1n;
            r = next;
        }
    }
    return out;
}
print(digits(700));
