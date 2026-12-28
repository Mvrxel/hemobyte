import { modules } from './modules.js';
import { Sandbox as Base } from './session.js';

export { Done, Pause, Paused, ScriptError, StateError, ToolError } from './sandbox.js';
export { Opaque } from './session.js';

export class Sandbox extends Base {
    constructor(options) { super(modules(options)); }
}
