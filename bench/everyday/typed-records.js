// A binary format: write and read records through a DataView, with byte copies, subarrays and strings.
const encodeText = text => Uint8Array.from(text, c => c.charCodeAt(0));
function write(records) {
    const bytes = new Uint8Array(records.length * 48), view = new DataView(bytes.buffer);
    let at = 0;
    for (const { id, price, flags, name } of records) {
        const text = encodeText(name);
        view.setUint32(at, id);
        view.setFloat64(at + 4, price, true);
        view.setInt16(at + 12, flags, true);
        view.setUint8(at + 14, text.length);
        bytes.set(text, at + 15);
        at += 15 + text.length;
    }
    return bytes.slice(0, at);
}
function read(bytes) {
    const view = new DataView(bytes.buffer), out = [];
    for (let at = 0; at < bytes.length;) {
        const length = view.getUint8(at + 14);
        out.push({
            id: view.getUint32(at), price: view.getFloat64(at + 4, true), flags: view.getInt16(at + 12, true),
            name: String.fromCharCode(...bytes.subarray(at + 15, at + 15 + length))
        });
        at += 15 + length;
    }
    return out;
}
let records = Array.from({ length: 1500 }, (_, i) => ({ id: i * 65537, price: i / 7, flags: i % 2 ? -i : i, name: "record-" + i }));
let checksum = 0, size = 0;
for (let round = 0; round < 12; round++) {
    const bytes = write(records);
    size += bytes.length;
    for (let i = 0; i < bytes.length; i++) checksum = (checksum + bytes[i] * (i & 15)) % 65521;
    records = read(bytes);
    records[round].name += "!";
}
print(size + " " + checksum + " " + JSON.stringify(records.slice(9, 12)));
