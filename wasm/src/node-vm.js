import { modules } from './files.js';
import { Vm as Base } from './vm.js';

export { GuestError, Ref, StopError } from './vm.js';
export { StateError } from './sandbox.js';

export class Vm extends Base {
    constructor(options) { super(modules(options)); }
}
