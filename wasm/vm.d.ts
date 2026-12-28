/// <reference lib="esnext.disposable" />
import type { SandboxOptions } from './index.js';
export { StateError } from './index.js';

/**
 * Limits and flags as for `Sandbox`. Each new script or call gets all `steps`, 1e12 by default. A host function and
 * `goOn` share the steps of the script that waits. The memory is for the VM as a whole.
 */
export interface VmOptions extends Pick<SandboxOptions, 'steps' | 'memoryBytes' | 'stackSlots' | 'nativeDepth' | 'codeFromStrings' | 'typescript' | 'webGlobals' | 'intl'> {
    /** Makes `Math.random` repeat its numbers. */
    seed?: number | bigint;
    /** The clock of the script, in milliseconds since 1970. `Date.now` by default. */
    now?: () => number;
    /** The zone of `Date`, `Intl` and `Temporal.Now`, such as `'Europe/Berlin'`. `'UTC'` by default. */
    timeZone?: string;
    /** Asked every 1,024 steps. Some built-ins take many steps at once, such as `repeat`. The script ends with a `StopError` once it returns `true`. */
    interrupt?: () => boolean;
    /** Asked at every poll like `interrupt`. While it returns `true`, the script pauses at the first place it can. */
    pause?: () => boolean;
    /** Gets every line that the script prints with `console`. Without it, scripts have neither `console` nor `print`. */
    log?: (line: string, stream: 'stdout' | 'stderr') => void;
}

/**
 * What comes out of a VM: primitive values as they are, and a `Ref` to anything else. A symbol is also a `Ref`.
 * What goes in can also be a `Uint8Array`, an `Error`, or an object that is copied as JSON.
 * If you know the type of what comes out, name it, as in `vm.eval<Ref>('() => 1')`. Nothing checks it.
 */
export type VmValue = undefined | null | boolean | number | bigint | string | Ref;

/** A promise for the script, and the two functions that settle it. */
export interface Deferred {
    promise: Ref;
    resolve(value?: unknown): void;
    reject(reason?: unknown): void;
}

/**
 * One JavaScript context in a WebAssembly instance of its own, for programs that build their own sandbox.
 * It has no tools, runs, time limit or checkpoints: those are in `Sandbox`.
 */
export class Vm {
    constructor(options?: VmOptions);
    readonly global: Ref;
    /** Runs a script and returns its completion value, as an indirect `eval` would. Does not run the jobs of promises. Returns `undefined` when `waiting` is set. */
    eval<T extends VmValue = VmValue>(source: string, name?: string): T;
    /**
     * Starts a strict script with `await` and `return`. Its top-level names stay. Only this cell and the functions it
     * makes see its `bindings`. If the script stands still, `promise` is undefined and the last `goOn` returns it.
     */
    evalCell(source: string, options?: { name?: string; bindings?: Record<string, unknown> }): { cell: number; promise: Ref | undefined };
    /** Give up this cell and its waiting work. Its promise stays pending. Like `evalCell`, refused inside a host function. */
    dropCell(cell: number): void;
    /** The cell whose code runs or stands still, or 0 outside a cell. */
    readonly currentCell: number;
    /** Numbers of cells whose promises still wait. A later cell can reuse a number. */
    readonly cells: number[];
    /** Lexical strings and writable, configurable own global strings, including those out. Length counts UTF-16 units. */
    variables(): { name: string; length: number; out: boolean; global?: true }[];
    /** The string in memory, or undefined. Pass true for a property of globalThis instead of a lexical name. */
    variable(name: string, global?: boolean): string | undefined;
    /** Names a cell could reach, or true for all. Each covers both kinds. Without source, what is reachable between cells. */
    reaches(source?: string): string[] | true;
    /** Remove the string only if it still equals the value the host stored. */
    takeOut(name: string, value: string, global?: boolean): boolean;
    /** Restore the stored string only if the variable is still out. */
    putBack(name: string, value: string, global?: boolean): boolean;
    /** For each reference, whether the script still holds it without the host's handles. */
    holds(refs: readonly Ref[]): boolean[];
    /** Return this from a host function to answer later. If `mayWait` is false, the script gets a `TypeError` instead. */
    wait(): symbol;
    /** Whether this host function can wait. Ask before starting work. False outside a host function. */
    readonly mayWait: boolean;
    /** When a script first stands still, `eval`, `call`, `runJobs` or `goOn` returns `undefined`, as does the `promise` field of `evalCell`. `save` and `load` preserve the wait. */
    readonly waiting: 'answer' | 'pause' | undefined;
    /**
     * Go on with the steps left. After a pause, pass nothing. For an answer, pass a function whose result or exception
     * goes to the script. Returns the result of `eval` or `call`, or the promise of `evalCell`. For `runJobs`, finishes just that job. Check `waiting` again.
     */
    goOn(answer?: () => unknown): VmValue;
    /** Stop the waiting script as `interrupt` would, without running `catch` or `finally`. */
    giveUp(): void;
    /**
     * A function that runs `call` while the script waits. It can call back into the VM. What it throws, the script can catch.
     * It stays with the VM until the VM is gone. `call` owns each `Ref` that it gets, and has no `this`. It cannot be async:
     * return `wait()` or the `promise` of `deferred` for an answer that comes later.
     */
    hostFunction(name: string, call: (...args: any[]) => unknown): Ref;
    /** A promise for the script. You can settle it while waiting for an answer, not during a pause. What waits for it runs with the next jobs. */
    deferred(): Deferred;
    /** New functions for a promise that `deferred` made, perhaps before the VM was saved. The first use of any of them counts. */
    deferred(old: Ref): Deferred;
    /**
     * Runs up to `most` jobs of promises. Returns whether there are more. What a job throws goes nowhere. Throws in a host
     * function or during a pause. While waiting for an answer, jobs use the steps left and cannot wait or pause again.
     */
    runJobs(most?: number): boolean | undefined;
    /**
     * Takes up to 100 unhandled rejection reasons, oldest first. Large reasons come in smaller batches, so call until
     * you get an empty array. `cell` is 0 outside a cell or after its number was reused. Runs no jobs or script. A later catch still runs.
     */
    unhandled(): { reason: VmValue; cell: number }[];
    /** Collects garbage and returns how many bytes the values of the VM take. */
    collect(): number;
    /**
     * The whole VM as bytes. It goes on unchanged. `refs` names the values that `load` gives back. Throws while a script
     * runs, also in a host function. The bytes hold all data of the scripts, and a hash finds damage but no forgery.
     */
    save(refs?: Record<string, Ref>): Uint8Array;
    /**
     * Goes on with a VM that `save` wrote, also in another process, and returns it with its `refs`. The options are those
     * of a new one. `functions` gets the name of each function that `hostFunction` made, in the same order, and returns its `call`.
     * Pass `seed` to start a new run from an idle template, with new limits and a new origin for `performance.now()`.
     * `webGlobals`, `typescript`, `codeFromStrings` and whether Intl is enabled must match the saved VM.
     * Omit `seed` to continue the saved random sequence and elapsed clock. Limits then can only decrease.
     */
    static load(state: Uint8Array, options?: VmOptions & { functions?: (name: string, index: number) => (...args: any[]) => unknown }): { vm: Vm; refs: Record<string, Ref> };
    /** Lets go of the VM with its memory. Throws while a script runs. */
    free(): void;
    /** `free`, for `using`. */
    [Symbol.dispose](): void;
}

/**
 * An object, function or symbol that stays in the VM until `free`, or until the VM is gone. Everything that gives you a `Ref`
 * makes a new one, also for an object that you have already, so free those that you do not keep.
 */
export class Ref {
    private constructor();
    readonly type: 'object' | 'function' | 'array' | 'promise' | 'symbol';
    get<T extends VmValue = VmValue>(key: string | number | Ref): T;
    set(key: string | number | Ref, value: unknown): void;
    /** Returns `undefined` when the VM's `waiting` is set. */
    call<T extends VmValue = VmValue>(self?: unknown, ...args: unknown[]): T;
    construct<T extends VmValue = VmValue>(...args: unknown[]): T;
    /** A copy as JSON has it. Runs no code of the script, so a getter or a `toJSON` makes it fail. */
    json(): any;
    /** A copy of the bytes in an ArrayBuffer, a typed array or a DataView. */
    bytes(): Uint8Array;
    /** String data properties and the original error trace, without invoking getters. */
    errorInfo(): { name: string | undefined; message: string | undefined; stack: string | undefined };
    /** What became of a promise. Nothing for any other value. */
    outcome(): { state: 'pending' | 'fulfilled' | 'rejected'; value: VmValue } | undefined;
    free(): void;
    /** `free`, for `using`. */
    [Symbol.dispose](): void;
}

/** The script threw. `name` and `message` are what the script sees, and `stack` also starts with them. */
export class GuestError extends Error {
    /** What it threw. Yours to free if it is a `Ref`. */
    readonly value: VmValue;
}

/**
 * The script had to stop: `interrupt` said so, its steps ran out, or it used a feature that the engine lacks. A host
 * function that catches it does not save the scripts that wait for that function.
 */
export class StopError extends Error {}
