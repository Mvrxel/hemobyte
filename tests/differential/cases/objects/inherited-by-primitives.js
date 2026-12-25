// One instruction per read, run often enough to remember what it found, then the answer changes.
const out = [];
const size = o => o.size, length = o => o.length, text = v => v.toString(), mark = v => v.mark;

// What numbers and strings inherit changes at each step. Each reader sees one kind of value only, so that nothing else
// empties its memory. This comes first, before any number is boxed: that marks Number.prototype as a prototype.
for (const [proto, value] of [[Number.prototype, 1], [String.prototype, 's']]) {
    const readers = [];
    for (let i = 0; i < 5; i++) readers.push(eval('v => v.late'));
    const [added, defined, removed, moved, got] = readers, warm = f => { f(value); f(value); return f; };
    Object.prototype.late = 'object';
    warm(added); proto.late = 'assigned'; out.push(added(value)); delete proto.late;
    warm(defined); Object.defineProperty(proto, 'late', { value: 'defined', configurable: true }); out.push(defined(value));
    warm(removed); delete proto.late; out.push(removed(value));
    const up = Object.getPrototypeOf(proto);
    warm(moved); Object.setPrototypeOf(proto, { late: 'moved', __proto__: up }); out.push(moved(value));
    Object.setPrototypeOf(proto, up);
    warm(got); Object.defineProperty(proto, 'late', { get() { return 'got'; }, configurable: true }); out.push(got(value)); delete proto.late;
    delete Object.prototype.late;
    out.push(moved(value), added(value));
}

// Methods and fields that numbers inherit.
for (let i = 0; i < 3; i++) out.push(text(i), text(1.5), text('s'), text(true), text(10n));
const original = Number.prototype.toString;
Number.prototype.toString = function () { return 'mine ' + original.call(this); };
out.push(text(7), text('s'));
Number.prototype.toString = original;
out.push(text(7), mark(1), mark('a'));
Object.prototype.mark = 'object';
out.push(mark(1), mark('a'), mark({}));
Number.prototype.mark = 'number';
out.push(mark(1), mark('a'), mark(2.5));
Object.defineProperty(Number.prototype, 'mark', { get() { 'use strict'; return typeof this; }, configurable: true });
out.push(mark(1), mark('a'), mark(NaN));
delete Number.prototype.mark;
out.push(mark(1), mark('a'));
delete Object.prototype.mark;
out.push(mark(1), mark('a'));

// Native getters: each receiver has its own answer, and one of the wrong kind throws.
const map = new Map([[1, 1]]), bytes = new Uint8Array(4), words = new Uint16Array(new ArrayBuffer(16), 4);
for (let i = 0; i < 4; i++) { map.set('k' + i, i); out.push(size(map), size(new Set([1])), size({ size: 'own' }), length(bytes), length(words), length('four'), length([1, 2])); }
const fake = Object.create(Map.prototype);
try { out.push(size(fake)); } catch (e) { out.push(e.constructor.name); }
try { out.push(size(Object.create(map))); } catch (e) { out.push(e.constructor.name); }
const before = Object.getOwnPropertyDescriptor(Map.prototype, 'size');
Object.defineProperty(Map.prototype, 'size', { get: undefined, set() {}, configurable: true });
out.push(size(map));
Object.defineProperty(Map.prototype, 'size', { get: Math.max, configurable: true });
out.push(size(map));
Object.defineProperty(Map.prototype, 'size', { value: 'data', configurable: true });
out.push(size(map));
Object.defineProperty(Map.prototype, 'size', before);
out.push(size(map));
Object.defineProperty(map, 'size', { value: 'own', configurable: true });
out.push(size(map), size(new Map));

// More shapes at one instruction than the shared sites hold, with stores between the reads.
const kinds = [];
for (let i = 0; i < 300; i++) kinds.push({ ['a' + i]: 0, x: i, get y() { return this.x * 2; } });
let sum = 0;
for (let round = 0; round < 4; round++) for (const o of kinds) { sum += o.x + o.y; o.x += round; o['z' + round] = 1; }
out.push(sum);
print(out.join());
