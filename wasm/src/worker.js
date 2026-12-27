import standard from '../hemobyte.wasm';
// A Worker cannot load anything while a script waits on the stack, so the second part comes along. It starts on first use.
import second from '../intl.wasm';
import * as core from './core.js';

export { GuestError, Opaque, Pause, Ref, ScriptError, StateError, StopError, ToolError } from './core.js';

const modules = { module: standard, intl: () => second };

export class Sandbox extends core.Sandbox {
    constructor(options) { super({ ...modules, ...options }); }
}

export class Vm extends core.Vm {
    constructor(options) { super({ ...modules, ...options }); }
}
