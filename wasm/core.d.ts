import * as main from './index.js';
import * as bare from './vm.js';
export * from './index.js';
export * from './vm.js';

interface Loaders {
    module: WebAssembly.Module;
    extras: () => WebAssembly.Module;
    intl?: (() => WebAssembly.Module) | false;
}

export interface SandboxOptions extends Omit<main.SandboxOptions, 'intl'>, Loaders {}
export interface VmOptions extends Omit<bare.VmOptions, 'intl'>, Loaders {}

export class Sandbox extends main.Sandbox {
    constructor(options: SandboxOptions);
}

export type Vm = bare.Vm;
export const Vm: {
    new(options: VmOptions): Vm;
    load(state: Uint8Array, options: VmOptions & { functions?: (name: string, index: number) => (...args: any[]) => unknown }): ReturnType<typeof bare.Vm.load>;
};
