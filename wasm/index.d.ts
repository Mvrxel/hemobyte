/// <reference lib="esnext.disposable" />

/** Highest values for one run. See the README for the defaults. */
export interface Limits {
    /** Calls of tools. */
    maxCalls?: number;
    /** Calls of tools that wait for an answer at the same time. */
    pendingCalls?: number;
    /** Work of the script, about one step per operation. */
    steps?: number;
    memoryBytes?: number;
    stackSlots?: number;
    /**
     * How deeply calls may nest that take stack from the JavaScript engine around the module. A `map` whose callback calls
     * `map` takes 2 for each level, and `sort` takes 3. It also bounds how deeply source can nest. At most 600, the default.
     */
    nativeDepth?: number;
    /** Values in one input, argument list, answer or result. */
    dataNodes?: number;
    dataBytes?: number;
    dataDepth?: number;
    sourceBytes?: number;
    /** The input or one answer as JSON. */
    jsonBytes?: number;
    /** The record of the calls. A run that needs more goes on, but no other can continue it. */
    checkpointBytes?: number;
}

export interface SandboxOptions extends Limits {
    /**
     * Refuses numbers above `Number.MAX_SAFE_INTEGER` in the input, arguments, answers and results, which JavaScript may
     * have rounded to another ID. False by default.
     */
    exactIntegers?: boolean;
    /**
     * With `false`, `eval`, `Function`, the constructors of async and generator functions, and `ShadowRealm.evaluate`
     * throw an `EvalError` in the script. True by default.
     */
    codeFromStrings?: boolean;
    /**
     * Runs scripts with TypeScript's types, without checking them. What TypeScript turns into other code is a SyntaxError
     * that says what to write instead: `enum`, `namespace` with values, parameter properties and `<T>value`. False by default.
     */
    typescript?: boolean;
    /** Adds `URL` (ASCII hosts), `URLSearchParams`, `structuredClone` (no transfer),
     * `TextEncoder` and `TextDecoder` (UTF-8), `crypto.randomUUID` (not secret),
     * `queueMicrotask`, `atob`, `btoa`, `performance.now` and `DOMException`. False by default. */
    webGlobals?: boolean;
    /** An idle WebAssembly instance whose memory is larger than this is replaced. 64 MiB by default. */
    keepBytes?: number;
    /** Another build of the engine, as a WebAssembly.Module. */
    module?: object;
    /** Returns the WebAssembly.Module of extras.wasm on first use, including when saving or loading state. */
    extras?: () => object;
    /**
     * Returns the WebAssembly.Module of intl.wasm when a script first needs Intl, Temporal or a locale method.
     * With `false`, scripts have no Intl and no Temporal, and nothing needs `intl.wasm`. The locale methods of numbers and dates
     * throw, and those of strings with a locale. Without a locale and options, `localeCompare` still sorts ASCII text.
     */
    intl?: (() => object) | false;
}

/** Gets copies of the script's arguments. The script gets a promise of what it returns. */
export type ToolFunction = (...args: any[]) => unknown;

/** A function, or exactly one of `run`, `idempotent` and `start` with `wait`. */
export type Tool = ToolFunction | ({
    /** A person has to agree to the call before it goes out. */
    approve?: boolean | ((...args: any[]) => boolean);
    /** The answer of a write in `Sandbox.plan`, where no write goes out. Must not change anything. `null` by default. */
    preview?: ToolFunction;
} & ({
    run: ToolFunction;
    /** The call changes nothing, so it may go out twice. False by default, which makes it a write. */
    read?: boolean | ((...args: any[]) => boolean);
    idempotent?: never; start?: never; wait?: never; cancel?: never;
} | {
    /** A write that can go out again with the same key. The service must return the same answer without repeating the effect. */
    idempotent: (key: string, ...args: any[]) => unknown;
    run?: never; read?: never; start?: never; wait?: never; cancel?: never;
} | {
    /** Start a job and return it as JSON. The same key must give the same job, even after a crash. */
    start: (key: string, ...args: any[]) => unknown;
    /** Get the answer of a recorded job, possibly many times. A `ToolError` is final; any other error leaves the job open. */
    wait: (job: any) => unknown;
    /** Called once per open job on `signal` only. Calls start together, errors are ignored and the run waits at most until its deadline. */
    cancel?: (job: any) => unknown;
    run?: never; read?: never; idempotent?: never;
}));

/** A call that was made, or that a script tried to make. */
export interface Call {
    tool: string;
    args: any[];
}

/** A call that needs a decision or is still running. A running call accepts `answers`, not `approve`. */
export interface PendingCall extends Call {
    id: string;
    reason: 'approval' | 'unknown' | 'running';
    /** For `running`, the job returned by `start`, if recorded. */
    job?: any;
}

/** A call that a tool gets. */
export interface ToolCall extends Call {
    read: boolean;
}

export interface Problem {
    severity: 'warning' | 'error';
    kind: 'name' | 'const' | 'syntax' | 'await';
    message: string;
    line: number;
    column: number;
    suggestions: string[];
}

export interface RunOptions {
    /** Reject with code `check` and `problems` before starting if a check finds an error. */
    check?: boolean;
    /** What the script sees as `input`, copied as JSON. */
    input?: unknown;
    /** What the script can call, by name. */
    tools?: Record<string, Tool>;
    /** Gets every line that the script prints with `console`. */
    log?: (line: string, stream: 'stdout' | 'stderr') => void;
    /**
     * Gets the unhandled rejections known when the script ended well, oldest first and at most 100.
     * A run drops outstanding calls once it has its value. A cell waits for them. The callback runs synchronously.
     * Throwing ends the run with code `host` and the reason as `cause`. For async work, collect the errors
     * and process them after `run`.
     */
    unhandled?: (error: ScriptError) => void;
    /** Ends the run. The reason of the signal is the `cause` of the error. */
    signal?: AbortSignal;
    /**
     * Lets the run go on later, for example because this process has to end. No tool starts after it is aborted. The run
     * waits for `run` and `start`, not `idempotent` or `wait`, and ends as `paused` unless the script ends without another call.
     */
    suspend?: AbortSignal;
    /** How long the run may take, including the time in which it waits. 5000 by default. */
    timeoutMs?: number;
    /** A fixed time for the script's clock, in milliseconds since 1970. */
    now?: number;
    /** Makes `Math.random` repeat its numbers. */
    seed?: number | bigint;
    /** The `checkpoint` of an earlier error, or what `store` got. The script may be another one. */
    checkpoint?: string;
    /** Ids of pending calls that go out now. */
    approve?: string[];
    /** Answers for pending calls that do not go out, by id. */
    answers?: Record<string, { value: unknown } | { error: string }>;
    /** Ids of made or open writes that the script may leave out or replace. They stay in the record. */
    skip?: string[];
    /** Gets the record of the run in pieces, each call before its tool starts. Then the error has no `checkpoint`. */
    store?: (text: string) => void | Promise<void>;
    /** Runs before each call. A `ToolError` rejects a first call but stops a retry with `host`, leaving it open. */
    before?: (call: ToolCall) => unknown;
    /** Runs after each call of a tool, with what it returned or threw. */
    after?: (call: ToolCall & { value?: any; error?: any }) => unknown;
}

/** What a script would do. Plain data. */
export interface Plan {
    /** The writes in the order of the calls. */
    writes: PendingCall[];
    /** What the script returned, computed from made-up answers. */
    value: any;
    /** For `run`, together with the ids of the approved writes in `approve`. */
    checkpoint: string;
}

export class Sandbox {
    constructor(options?: SandboxOptions);
    /** Runs the body of an async function in a fresh sandbox and resolves to what it returns, copied as JSON. */
    run(script: string, options?: RunOptions): Promise<any>;
    /**
     * Goes on in the middle of a script, from the `state` and the `checkpoint` of an error with the `code` `paused`, on any
     * machine that has the same version of hemobyte. `tools` need the same names in the same order. No limit gets higher than it
     * was, and steps and calls that the script used stay used.
     */
    resume(state: Uint8Array, options: Omit<RunOptions, 'input' | 'seed' | 'skip' | 'check'> & { checkpoint: string }): Promise<any>;
    /**
     * Reads the script without running it. `tools` are the names of those tools that it uses, and `globals` all other
     * names that it uses and does not declare. A hint for people and prompts, no security check: a script can make up
     * names while it runs.
     */
    names(script: string, options?: Pick<RunOptions, 'tools'>): Promise<{ tools: string[]; globals: string[] }>;
    /** Up to 100 problems in source order. Executes no script or tool. */
    check(script: string, options?: Pick<RunOptions, 'tools'>): Promise<Problem[]>;
    /**
     * A dry run: reads are real, and writes only go into the plan. A run from the checkpoint of the plan sends the writes
     * that you approve, and pauses at any other. Rejects like `run` if the script fails.
     */
    plan(script: string, options?: Omit<RunOptions, 'store' | 'check'>): Promise<Plan>;
    /** The calls of a checkpoint that need a decision or are still running. */
    pending(checkpoint: string): PendingCall[];
    /** Opens a sandbox that stays, for one cell of code after another. */
    session(options?: SessionOptions): Session;
}

export interface SessionOptions {
    /** What every cell can call, by name. */
    tools?: Record<string, Tool>;
    /** Makes `Math.random` repeat its numbers. */
    seed?: number | bigint;
    /** What `save` returned. Its cells run again, but no call goes out. Throws if a cell does not do the same again. */
    saved?: string;
    /** Instead of `saved`: bytes from `snapshot()` or a paused cell. Use the same tools in the same order. */
    state?: Uint8Array;
}

/** Cells run one after another and see what earlier ones declared, as in a notebook. */
export interface Session {
    /** Check against names in this session. Rejects while a cell runs. */
    check(source: string): Promise<Problem[]>;
    /**
     * Runs a cell and resolves to its last expression or what it returns, copied as JSON. A value that JSON cannot hold
     * comes as `undefined` or an `Opaque`. After a rejection, the session goes on with the names that got a value.
     * Rejects at once while another cell runs.
     */
    run(source: string, options?: Omit<RunOptions, 'input' | 'tools' | 'seed'>): Promise<any>;
    /** Continue the waiting cell with the checkpoint of its state and the decisions for its calls. */
    resume(options: Omit<RunOptions, 'input' | 'tools' | 'seed' | 'skip' | 'check'> & { checkpoint: string }): Promise<any>;
    /** Give up the waiting cell so another can run. */
    drop(): void;
    /** The session between cells, as bytes for this version of hemobyte. No cell runs again. */
    snapshot(): Uint8Array;
    /** Text for replay in another version. Not available after opening a state or using a store. */
    save(): string;
    /** Lets go of the memory. Throws while a cell runs. */
    close(): void;
}

/** The value of a cell that JSON cannot hold, such as a function, or an object that contains a `BigInt`. */
export class Opaque {
    readonly type: 'function' | 'symbol' | 'bigint' | 'object';
    /** What `console.log` would show. */
    readonly text: string;
}

/** A tool throws it to let its call fail in the script. Any other exception ends the run. */
export class ToolError extends Error {}

/**
 * A tool throws it when it has done nothing yet and has no answer. The run ends once its other calls have their answers,
 * with the `code` `paused`. A run from its `checkpoint` makes the call again.
 */
export class Pause extends Error {}

/** The script failed, reached a limit, was stopped by your code, or waits for a tool or a person. */
export class ScriptError extends Error {
    /** After `host` and `aborted`, `cause` is what your code threw or the reason of the signal. */
    readonly code: 'script' | 'steps' | 'memory' | 'call_limit' | 'stalled' | 'timeout' | 'host' | 'aborted' | 'paused'
        | 'different_write' | 'unknown_write' | 'tool_answer' | 'checkpoint_limit' | 'check';
    readonly problems?: Problem[];
    /**
     * The built-in class of what the script threw, such as `'TypeError'`, or the one that its own class extends. `'ToolError'`
     * if a tool failed, `'UnsupportedError'` for a feature that the engine lacks, or `''` if it was no `Error`.
     */
    readonly kind: string;
    /** Where, counted from 1, or 0 if that is unknown. */
    readonly line: number;
    readonly column: number;
    /**
     * What the script may have meant where it used a name that does not exist, such as `['fs.read']`. The likeliest is first.
     * Often empty. The names can come from the script and from the answers of tools.
     */
    readonly suggestions: string[];
    /** What `run` needs to go on from here. Holds all arguments and answers. Not enumerable, so logs leave it out. */
    readonly checkpoint?: string;
    /** After `paused`: what `resume` needs besides the checkpoint. Holds all data of the script. Not enumerable. */
    readonly state?: Uint8Array;
    /** The calls of the checkpoint that need a decision or are still running. */
    readonly pending?: PendingCall[];
    /** Why there is no checkpoint. */
    readonly warning?: string;
    /** For `different_write`: the writes that were made and that this script has not repeated. */
    readonly made?: (Call & { id: string })[];
    /** For `different_write`: the first other call of the script, or null if it ended without one. */
    readonly tried?: Call | null;
    /** For `different_write`: how your code can allow it. The message for the model does not say this. */
    readonly hint?: string;
}

/** `Sandbox.resume` or `Vm.load` cannot go on from this state. No code of the script has run. */
export class StateError extends Error {
    /**
     * `stale`: the run has gone on since. `engine`: another version of hemobyte saved the state. `checkpoint`: it belongs to
     * another checkpoint. `tools`: they have other names, another order, or other marks for a
     * call that is still to go out. `limits`: it needs more than the options allow, or is not an idle template with matching flags.
     * `damaged`: these are not the bytes that were saved. The checkpoint of a run stays good for `run` with the script.
     */
    readonly reason: 'stale' | 'engine' | 'checkpoint' | 'tools' | 'limits' | 'damaged';
}

/**
 * Limits and flags as for `Sandbox`. Each new script or call gets all `steps`, 1e12 by default. A host function and
 * `goOn` share the steps of the script that waits. The memory is for the VM as a whole.
 */
export interface VmOptions extends Pick<SandboxOptions, 'steps' | 'memoryBytes' | 'stackSlots' | 'nativeDepth' | 'codeFromStrings' | 'typescript' | 'webGlobals' | 'module' | 'intl' | 'extras'> {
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
