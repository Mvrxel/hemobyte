// Dropped keys must not leave entries that a new object could find, and live keys must keep theirs.
const m = new WeakMap(), s = new WeakSet(), keys = [];
let wrong = 0;
for (let i = 0; i < 60000; i++) {
    const k = {};
    if (m.has(k) || s.has(k)) wrong++;
    m.set(k, { k, i });
    s.add(k);
    if (i % 100 == 0) keys.push(k);
}
// Each value is the next key, and only the first key is held.
let first = {};
for (let i = 0, k = first; i < 5000; i++) { const next = { i }; m.set(k, next); k = next; }
for (let i = 0; i < 60000; i++) m.set({}, [i]);
let length = 0;
for (let k = first; m.has(k); k = m.get(k)) length++;
print(wrong, keys.every((k, i) => m.get(k).i === i * 100 && m.get(k).k === k && s.has(k)), length);
