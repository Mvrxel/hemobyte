import standard from '../hemobyte.wasm';
import { Sandbox as Base } from './sandbox.js';

export { ScriptError, ToolError } from './sandbox.js';

export class Sandbox extends Base {
    constructor(options) {
        super({ module: standard, ...options });
    }
}
