import standard from '../hemobyte.wasm';
// A Worker cannot load anything while a script waits on the stack, so the second part comes along. It starts on first use.
import second from '../intl.wasm';
import { Sandbox as Base } from './sandbox.js';

export { Pause, SaveError, ScriptError, ToolError } from './sandbox.js';

export class Sandbox extends Base {
    constructor(options) {
        super({ module: standard, intl: () => second, ...options });
    }
}
