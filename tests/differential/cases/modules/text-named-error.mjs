import './counter.mjs';
import {count} from './counter.mjs' with {type: 'text'};
print('unexpected', count);
