// The original `string + object` case: toString throws after the 4 KB string is rooted.
const o = { toString() { throw 1 } };
let n = 0;
for (let i = 0; i < 20000; i++) {
    try { ("x".repeat(4096) + i) + o }
    catch (e) {
        if (e !== 1) throw e;
        n++;
    }
}
print(n);
