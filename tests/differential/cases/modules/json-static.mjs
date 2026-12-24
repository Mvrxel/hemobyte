import data, * as ns from './json-data.json' with {type: 'json'};
import {default as alias} from '././json-data.json' with {'typ\u0065': 'js\u006fn',};
import * as relay from './json-relay.mjs';
import plain from './json-data.json';
import empty from './json-data.json' with {};
import array from './json-data.fixture' with {type: 'json'};

print(Object.keys(ns).join(','), Object.keys(relay).join(','), Object.getPrototypeOf(ns), Object.isExtensible(ns));
print(ns.default === data, alias === data, relay.data === data, relay.ns === ns);
print(plain === empty, plain !== data, Array.isArray(array), array[2]);
print(data.list[2], 1 / data.list[3], Object.hasOwn(data, '__proto__'), data.marker);
data.n++;
const other = await import('./json-data.json', {with: {type: 'json'}});
print(other === ns, other.default.n, plain.n, (await import('./json-data.json')).default === plain);
try { ns.default = 1; } catch (e) { print(e.name); }
