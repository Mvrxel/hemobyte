const U = Uint8Array, a = U.fromHex("00FBfF0120ff").subarray(1, 5);
const url = {alphabet: "base64url", omitPadding: true};
print(a.toHex(), a.toBase64(), a.toBase64(url), U.fromBase64(a.toBase64(url), url).join());
print(U.fromHex.call(Array, "aF").constructor.name, U.fromBase64(" \tY Q =\n=").toHex());
const modes = ["loose", "strict", "stop-before-partial"];
const inputs = ["", "AB==", "AA=", "Zg", "YWJj Z", "YWJjZg==", "YWJj ?", "YWJj  "];
for (let i = 0; i < modes.length; ++i) {
  for (let j = 0; j < inputs.length; ++j) {
    const v = new U(4).fill(255);
    try {
      const r = v.setFromBase64(inputs[j], {lastChunkHandling: modes[i]});
      print(i, j, r.read, r.written, v.toHex());
    } catch (e) { print(i, j, e.name, v.toHex()); }
  }
}
function test(f) { try { print(JSON.stringify(f())); } catch (e) { print(e.name); } }
test(() => a.setFromHex("AA000102zz")); test(() => a.setFromHex("bbccGG")); print(a.toHex());
test(() => a.setFromHex("123")); test(() => a.subarray(0, 1).setFromBase64("AAAB"));
test(() => U.fromBase64("/w", url)); test(() => U.fromBase64("AB==", {lastChunkHandling: "strict"}));
test(() => U.fromHex(23)); test(() => a.toBase64(null)); test(() => a.toHex.call(new Int8Array()));
const b = new ArrayBuffer(8, {maxByteLength: 12}), view = new U(b, 2);
test(() => view.setFromBase64("AQIDBAUG", {get alphabet() { b.resize(5); return "base64"; }}));
print(view.toHex()); test(() => view.toBase64({get omitPadding() { b.transfer(); return true; }}));
test(() => new U(a.buffer.sliceToImmutable()).setFromHex("ff"));
