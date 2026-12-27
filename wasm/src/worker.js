import standard from '../hemobyte.wasm';
// Workers compile all three modules ahead of time. Each late part starts on first use.
import intl from '../intl.wasm';
import extras from '../extras.wasm';
import * as core from './core.js';

export { GuestError, Opaque, Pause, Ref, ScriptError, StateError, StopError, ToolError } from './core.js';

const modules = { module: standard, intl: () => intl, extras: () => extras };

export class Sandbox extends core.Sandbox {
    constructor(options) { super({ ...modules, ...options }); }
}

export class Vm extends core.Vm {
    constructor(options) { super({ ...modules, ...options }); }
}
