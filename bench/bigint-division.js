// A million-bit dividend and a short divisor. Exercise both outputs as the divisor changes.
const a = BigInt("0x" + "b4d3".repeat(64000));
let b = BigInt("0x" + "9e37".repeat(256)), sum = 0n;
for (let i = 0; i < 12; i++) {
    sum += (a / b) & 0xffffffffn;
    sum += (a % b) & 0xffffffffn;
    b += 2n;
}
print(String(sum));
