import bytes, * as ns from '../cases/modules/json-data.json' with {type: 'bytes'};
import {default as alias} from '././../cases/modules/json-data.json' with {'typ\u0065': 'byt\u0065s'};
import text from '../cases/modules/json-data.json' with {type: 'text'};
import data from '../cases/modules/json-data.json' with {type: 'json'};
import plain from '../cases/modules/json-data.json';

print(Object.keys(ns).join(','), ns.default === bytes, bytes === alias);
print(bytes instanceof Uint8Array, bytes.buffer instanceof ArrayBuffer, bytes.buffer.immutable);
print(bytes.length, text.length, bytes.includes(206), bytes.includes(187), data.list[2], data !== plain);
const descriptor = Object.getOwnPropertyDescriptor(bytes, '0');
print(descriptor.value, descriptor.writable, descriptor.enumerable, descriptor.configurable);
for (const write of [() => bytes[0] = 0, () => bytes.fill(0),
                     () => new DataView(bytes.buffer).setUint8(0, 0), () => bytes.buffer.transfer()]) {
    try { write(); } catch (e) { print(e.name); }
}
const copy = bytes.slice(0, 1);
copy[0] = 0;
const other = await import('../cases/modules/json-data.json', {with: {type: 'bytes'}});
print(ns === other, other.default === bytes, bytes[0], copy[0]);
