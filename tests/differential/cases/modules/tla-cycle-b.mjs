import {a} from './tla-cycle-a.mjs';
export function b() { return 'B'; }
print('b starts', a());
await 0;
print('b ends');
