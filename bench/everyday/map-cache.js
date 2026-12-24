// A Map as a least-recently-used cache and as a counter, with string, number and object keys.
class Cache {
    constructor(limit) { this.limit = limit; this.map = new Map(); this.hits = 0; }
    get(key, load) {
        if (this.map.has(key)) {
            const value = this.map.get(key);
            this.map.delete(key);
            this.map.set(key, value);
            this.hits++;
            return value;
        }
        const value = load(key);
        this.map.set(key, value);
        if (this.map.size > this.limit) this.map.delete(this.map.keys().next().value);
        return value;
    }
}
let seed = 5;
function random(limit) {
    seed = seed * 16807 % 2147483647;
    return seed % limit;
}
const names = new Cache(300), numbers = new Cache(1000), owners = Array.from({ length: 200 }, (_, i) => ({ i })), counts = new Map();
let total = 0;
for (let i = 0; i < 45000; i++) {
    total += names.get("key" + random(random(900) + 1), key => key.length);
    total += numbers.get(random(3000), key => key % 7);
    const owner = owners[random(200)];
    counts.set(owner, (counts.get(owner) ?? 0) + 1);
}
let most = [null, 0];
for (const entry of counts) if (entry[1] > most[1]) most = entry;
print(total + " " + names.hits + " " + numbers.hits + " " + most[0].i + ":" + most[1] + " " + [...names.map.keys()].slice(0, 5));
