// Serialize, parse and edit nested records.
var records = [];
for (var i = 0; i < 1500; i++)
    records.push({
        id: i, name: "user-" + i, active: i % 3 === 0, score: i * 1.25 - 40.5, ratio: i / 7,
        tags: ["t" + i % 7, "quote \" and \\ slash", "zażółć\n"],
        address: { city: "C" + i % 50, zip: String(10000 + i), geo: [i / 8, -i / 16, null] }
    });
for (var round = 0; round < 15; round++) {
    var text = JSON.stringify(records);
    records = JSON.parse(text);
    for (var record of records) {
        record.score += 0.5;
        record.address.geo[2] = round;
        record.tags.reverse();
    }
}
text = JSON.stringify(records, null, 1);
var hash = 0;
for (i = 0; i < text.length; i += 7)
    hash = Math.imul(hash, 31) + text.charCodeAt(i) | 0;
print(text.length + " " + hash);
