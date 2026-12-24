import {left} from './tla-left.mjs';
import right from './tla-right.mjs';
import * as leaf from './tla-leaf.mjs';
import './counter.mjs';
print('parent', left, right, leaf.n);
const again = await import('./tla-leaf.mjs');
print('identity', leaf === again, again.bump(), leaf.n);
