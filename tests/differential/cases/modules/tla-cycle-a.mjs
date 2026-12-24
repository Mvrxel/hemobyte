import {b} from './tla-cycle-b.mjs';
export function a() { return 'A'; }
print('a starts', b());
await 0;
print('a ends');
