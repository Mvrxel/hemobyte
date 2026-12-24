import * as ns from './counter.mjs';
import {meta, load} from './meta.mjs';
print(meta().main, meta() === import.meta, meta().url.endsWith('/meta.mjs'));
load().then(x => print('static', x === ns, ns.default(), x.count));
import('./counter.mjs').then(x => print('dynamic', x === ns, x.read()));
