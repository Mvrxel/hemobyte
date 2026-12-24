// Parse one large API response: long arrays of records, nested objects, escapes and every number form.
const parts = [];
for (let i = 0; i < 4000; i++) {
    parts.push(`{"id":${i},"sku":"A-${i * 7919 % 100000}","price":${(i * 37 % 9973) / 100},"stock":${i % 13 ? i % 400 : null},` +
        `"active":${i % 4 !== 0},"title":"Item \\"${i}\\" caf\\u00e9 \\ud83d\\ude80\\n","tags":["t${i % 17}","t${i % 29}"],` +
        `"size":{"w":${i % 90},"h":${-i % 70},"scale":${i % 9}.5e-${i % 5}},"related":[${i + 1},${i + 2},${i * 3}]}`);
}
const text = `{\n  "page": 1,\n  "items": [\n    ${parts.join(",\n    ")}\n  ],\n  "next": null\n}`;
let sum = 0, characters = 0;
for (let round = 0; round < 8; round++) {
    const { items, next } = JSON.parse(text);
    if (next !== null) throw new Error("next");
    for (const item of items) {
        sum += item.price + item.size.h * item.size.scale + item.related[2] + (item.stock ?? -1);
        characters += item.title.length + item.tags[1].length + (item.active ? 1 : 0);
    }
}
print(text.length + " " + sum.toFixed(3) + " " + characters);
