function attempt(f) { try { print(String(f())); } catch (e) { print(e.name); } }
const show = b => [b.byteLength, b.maxByteLength, b.growable, new Uint8Array(b).join()].join("/");
const b = new SharedArrayBuffer(4, {maxByteLength: 12});
const fixed = new SharedArrayBuffer(4);
print(Reflect.ownKeys(SharedArrayBuffer.prototype).map(String).join());
print(Object.prototype.toString.call(b), show(b), show(fixed), b instanceof ArrayBuffer);
attempt(() => SharedArrayBuffer(1));
attempt(() => new SharedArrayBuffer(3, {maxByteLength: 2}));
attempt(() => fixed.grow(4));

// A fixed view on a shared buffer cannot become out of bounds; the open views grow by whole elements.
const data = new DataView(b, 1), raw = new DataView(b, 1, 2);
const words = new Uint16Array(b), first = new Uint16Array(b, 0, 2), tail = words.subarray(1);
print(Reflect.preventExtensions(first), Reflect.preventExtensions(words), ArrayBuffer.isView(data), ArrayBuffer.isView(b));
data.setUint16(1, 513, true);
print(b.grow(7), words.join(), data.byteLength, raw.byteLength, first.length, tail.length, tail.buffer === b);
data.setUint8(5, 73);
attempt(() => b.grow({valueOf() { b.grow(8); return 7; }}));
attempt(() => b.grow(13));
print(show(b), tail.join(), first.join(), new Uint16Array(words).buffer instanceof ArrayBuffer);

// slice captures the old length before conversion. Its copy must not alias the original.
const copy = b.slice({valueOf() { b.grow(12); return -3; }});
new Uint8Array(b)[6] = 42;
print(show(copy), show(b));
for (const [ctor, other] of [[ArrayBuffer, SharedArrayBuffer], [SharedArrayBuffer, ArrayBuffer]]) {
    const source = new ctor(4), wrong = new other(4);
    for (const k of Object.getOwnPropertyNames(ctor.prototype)) {
        if (k === "constructor") continue;
        const d = Object.getOwnPropertyDescriptor(ctor.prototype, k);
        attempt(() => (d.get || d.value).call(wrong));
    }
    for (const species of [other, function() { return source; }, function() { return new ctor(1); }]) {
        source.constructor = {[Symbol.species]: species};
        attempt(() => source.slice());
    }
}
