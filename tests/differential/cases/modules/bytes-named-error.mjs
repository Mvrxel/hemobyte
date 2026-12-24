import './counter.mjs';
import {count} from './counter.mjs' with {type: 'bytes'};
print('unexpected', count);
