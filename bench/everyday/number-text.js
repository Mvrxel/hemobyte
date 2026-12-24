// Numbers to text and back: parseInt, parseFloat, Number, toFixed, radixes, rounding and Math.
let sum = 0, length = 0, bad = 0;
const group = text => { let out = ""; for (let i = text.length; i > 0; i -= 3) out = text.slice(Math.max(0, i - 3), i) + (out && "," + out); return out; };
for (let i = 1; i < 28000; i++) {
    const x = i * 1.37 + 1 / i, text = String(x);
    if (Number(text) !== x || parseFloat(text + "px") !== x) bad++;
    length += text.length + x.toFixed(2).length + group(String(i * 7919)).length;
    sum += parseInt(i.toString(16), 16) + parseInt(i.toString(36), 36) + Number("0x" + i.toString(16));
    sum += Math.round(x) + Math.trunc(Math.sqrt(x) * 100) + Math.hypot(i, 1) - Math.abs(Math.sin(i)) + Math.log2(i);
    if (!Number.isInteger(x) && Number.isSafeInteger(i)) sum += +(x % 1).toFixed(3);
}
print(sum.toFixed(6) + " " + length + " " + bad + " " + group("1234567") + " " + (0.1 + 0.2) + " " + 1e21 + " " + 5e-324);
