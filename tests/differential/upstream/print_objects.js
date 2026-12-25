// What qjs's inspector shows for objects with their own notation. quickjs-ng prints them with ToString.
function show(...values) { for (const v of values) { print(v); print({ v }, [[v]]); v.extra = [v]; print(v); } }
show(/a\/b[/]\n/gimsuyd, new RegExp(""), new RegExp("a\0"), new (class R extends RegExp {})("q", "g"));
show(new Date(0), new Date(NaN), new Date(8.64e15), new Date(-62167219200001));
show(new Uint8Array([1, 255]), new Uint8ClampedArray([300]), new Int8Array([200]), new Int16Array([-1]), new Uint16Array([-1]), new Int32Array([-1]), new Uint32Array([-1]));
show(new BigInt64Array([-1n]), new BigUint64Array([-1n]), new Float16Array([0.1, NaN]), new Float32Array([0.1, -0]), new Float64Array([1e21, -Infinity]));
show(new Uint8Array(0), new Uint8Array(100), new Uint8Array(101), new Uint16Array(new Uint8Array([1, 2, 3, 4]).buffer, 2));
const buffer = new ArrayBuffer(4, { maxByteLength: 8 }), tracks = new Uint8Array(buffer, 1), fixed = new Uint8Array(buffer, 2, 2);
buffer.resize(3);
show(tracks, fixed);
const shared = new Int32Array(new SharedArrayBuffer(8));
shared[1] = 7;
show(shared, shared.buffer);
show([1].keys(), "a"[Symbol.iterator](), new Map().keys(), new Set().values(), "a".matchAll(/a/g));
show([1].values().map(x => x), Iterator.from({ next() {} }), Iterator.concat([1]));
print(JSON.rawJSON("1"));
print(new Map([[/k/, new Date(1)]]), new Set([new Uint8Array(1)]));
