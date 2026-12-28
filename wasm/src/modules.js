import standard from '../hemobyte.wasm';
// Workers compile all three modules ahead of time. Each late part starts on first use.
import intl from '../intl.wasm';
import extras from '../extras.wasm';
import { packaged } from './late.js';

const parts = { module: standard, intl: () => intl, extras: () => extras };
export const modules = options => ({ ...parts, ...packaged(options) });
