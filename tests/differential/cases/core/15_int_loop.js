// Integer overflow, xorshift and a sieve-like loop with no arrays.
var x = 1, sum = 0, i;
for (i = 0; i < 100000; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; sum = (sum + x) | 0; }
print(x + " " + sum);
var primes = 0;
for (i = 2; i < 2000; i++) { var prime = true; for (var d = 2; d * d <= i; d++) if (i % d === 0) { prime = false; break; } if (prime) primes++; }
print(primes + "");
var h = 0; for (i = 0; i < 50000; i++) h = h * 31 + i; print(h + "");
