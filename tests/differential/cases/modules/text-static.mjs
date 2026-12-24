import raw, * as ns from './json-data.json' with {type: 'text'};
import {default as again} from '././json-data.json' with {'typ\u0065': 't\u0065xt'};
import data from './json-data.json' with {type: 'json'};
import plain from './json-data.json';
import source from './text-static.mjs' with {type: 'text'};
import broken from './early-nested.mjs' with {type: 'text'};

print(Object.keys(ns).join(','), ns.default === raw, raw === again, typeof raw);
print(JSON.parse(raw).list[2], raw.endsWith('\n'), data !== plain);
print(source.startsWith('import raw'), broken.includes('function nested'));
const other = await import('./json-data.json', {with: {type: 'text'}});
print(other === ns, Object.getPrototypeOf(ns), Object.isExtensible(ns));
try { ns.default = 1; } catch (e) { print(e.name); }
