import './counter.mjs';
export * from './absent.mjs' with {unknown: ''};
import './early-missing.mjs';
print('unexpected');
