const o = { toString() { return "y" } };
let n = 0;
for (let i = 0; i < 20000; i++) { try { ("x".repeat(4096) + i) + o } catch (e) { n++ } }
print(n);
