// Word counts in a Map, set operations and an object used as a dictionary.
var words = [], seed = 7;
for (var i = 0; i < 60000; i++) {
    seed = seed * 16807 % 2147483647;
    words.push("w" + (seed % 5000) * (seed % 3 + 1));
}
var line = words.join(" "), counts = new Map(), index = {};
for (var word of line.split(" "))
    counts.set(word, (counts.get(word) ?? 0) + 1);
for (word of words)
    index[word] = (index[word] || 0) + word.length;
var even = new Set(), popular = new Set();
for (var [key, count] of counts) {
    if (count % 2 === 0) even.add(key);
    if (count > 8) popular.add(key);
}
var both = [...even].filter(key => popular.has(key));
for (key of both) {
    counts.delete(key);
    delete index[key];
}
var top10 = [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 10);
print(counts.size + " " + even.size + " " + popular.size + " " + both.length);
print(Object.keys(index).length + " " + Object.values(index).reduce((a, b) => a + b, 0));
print(top10.map(([key, count]) => `${key}:${count}`).join(" "));
