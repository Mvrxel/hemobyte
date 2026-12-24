// Typed array reads: a table-driven CRC-32.
function run(n) {
    var table = new Int32Array(256), data = new Uint8Array(n), crc = -1, i, j, c;
    for (i = 0; i < 256; i++) {
        c = i;
        for (j = 0; j < 8; j++)
            c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
        table[i] = c;
    }
    for (i = 0; i < n; i++)
        data[i] = i * 31 + (i >> 8);
    for (i = 0; i < n; i++)
        crc = (crc >>> 8) ^ table[(crc ^ data[i]) & 255];
    return (crc ^ -1) >>> 0;
}
print(run(2000000));
