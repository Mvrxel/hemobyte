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
    /** Calls from built-in functions back into the script, which also bound how deeply source can nest. At most 100. */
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
    /** The most that a save may take before compression. 16 MiB by default. */
    saveBytes?: number;
    /** An idle WebAssembly instance whose memory is larger than this is replaced. 64 MiB by default. */
    keepBytes?: number;
    /** Another build of the engine, as a WebAssembly.Module. */
    module?: object;
    /** Returns the second WebAssembly.Module of that build. Called when a script first needs Intl, Temporal or a locale method. */
    intl?: () => object;
}

/** Gets copies of the script's arguments. The script gets a promise of what it returns. */
export type ToolFunction = (...args: any[]) => unknown;

/** A function, or a function with what the sandbox should know about its calls. */
export type Tool = ToolFunction | {
    run: ToolFunction;
    /** The call changes nothing, so it may go out twice. False by default, which makes it a write. */
    read?: boolean | ((...args: any[]) => boolean);
    /** A person has to agree to the call before it goes out. */
    approve?: boolean | ((...args: any[]) => boolean);
    /** The answer of a write in `Sandbox.plan`, where `run` is not called. Must not change anything. `null` by default. */
    preview?: ToolFunction;
};

/** A call that was made, or that a script tried to make. */
export interface Call {
    tool: string;
    args: any[];
}

/** A call that needs a decision: a person has to agree, or nobody knows whether it happened. */
export interface PendingCall extends Call {
    id: string;
    reason: 'approval' | 'unknown';
}

/** A call that a tool gets. */
export interface ToolCall extends Call {
    read: boolean;
}

export interface RunOptions {
    /** What the script sees as `input`, copied as JSON. */
    input?: unknown;
    /** What the script can call, by name. */
    tools?: Record<string, Tool>;
    /** Gets every line that the script prints with `console`. */
    log?: (line: string, stream: 'stdout' | 'stderr') => void;
    /** Ends the run. The reason of the signal is the `cause` of the error. */
    signal?: AbortSignal;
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
    /** Ids of writes that were made, but that the script may leave out or replace. They stay made. */
    skip?: string[];
    /** Gets the record of the run in pieces, each call before its tool starts. Then the error has no `checkpoint`. */
    store?: (text: string) => void | Promise<void>;
    /** Runs before each call of a tool, which waits for it. A `ToolError` rejects the call, and the tool does not run. */
    before?: (call: ToolCall) => unknown;
    /** Runs after each call of a tool, with what it returned or threw. */
    after?: (call: ToolCall & { value?: any; error?: any }) => unknown;
    /**
     * When a tool pauses the run, the error also gets a `save`, from which `Sandbox.resume` goes on without repeating the
     * script. The run then gets a WebAssembly instance of its own. False by default.
     */
    pausable?: boolean;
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
     * Goes on with the `save` of a run and resolves to what the script returns. The calls that paused it are made again.
     * `tools` needs every tool that the run had, with the same `read` and `approve`, and `store` has to be there if the run
     * had one. Limits, a fixed time and random numbers stay as they were.
     */
    resume(save: Uint8Array, options?: Pick<RunOptions, 'tools' | 'log' | 'signal' | 'timeoutMs' | 'store' | 'before' | 'after'>): Promise<any>;
    /**
     * Reads the script without running it. `tools` are the names of those tools that it uses, and `globals` all other
     * names that it uses and does not declare. A hint for people and prompts, no security check: a script can make up
     * names while it runs.
     */
    names(script: string, options?: Pick<RunOptions, 'tools'>): Promise<{ tools: string[]; globals: string[] }>;
    /**
     * A dry run: reads are real, and writes only go into the plan. A run from the checkpoint of the plan sends the writes
     * that you approve, and pauses at any other. Rejects like `run` if the script fails.
     */
    plan(script: string, options?: Omit<RunOptions, 'store'>): Promise<Plan>;
    /** The calls of a checkpoint that need a decision. */
    pending(checkpoint: string): PendingCall[];
    /** Opens a sandbox that stays, for one cell of code after another. */
    session(options?: SessionOptions): Session;
}

export interface SessionOptions {
    /** What every cell can call, by name. */
    tools?: Record<string, Tool>;
    /** Makes `Math.random` repeat its numbers. */
    seed?: number | bigint;
}

/** Cells run one after another and see what earlier ones declared, as in a notebook. */
export interface Session {
    /**
     * Runs a cell and resolves to its last expression or what it returns, copied as JSON. A value that JSON cannot hold
     * comes as `undefined` or an `Opaque`. After a rejection, the session goes on with the names that got a value.
     * Rejects at once while another cell runs.
     */
    run(source: string, options?: Omit<RunOptions, 'input' | 'tools' | 'seed' | 'store' | 'pausable'>): Promise<any>;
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
 * with the `code` `paused`. A run from its `checkpoint` or `save` makes the call again.
 */
export class Pause extends Error {}

/** The save cannot be resumed. */
export class SaveError extends Error {
    readonly code: 'other_build' | 'damaged' | 'too_large';
}

/** The script failed, reached a limit, was stopped by your code, or waits for a tool or a person. */
export class ScriptError extends Error {
    /** After `host` and `aborted`, `cause` is what your code threw or the reason of the signal. */
    readonly code: 'script' | 'steps' | 'memory' | 'call_limit' | 'stalled' | 'timeout' | 'host' | 'aborted' | 'paused'
        | 'different_write' | 'unknown_write' | 'checkpoint_limit';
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
    /** With `pausable`, after a tool threw a `Pause`: the run, for `resume`. Not enumerable either. */
    readonly save?: Uint8Array;
    /** The calls of the checkpoint that need a decision. Empty if the run only waits for tools. */
    readonly pending?: PendingCall[];
    /** Why there is no checkpoint, or no save. */
    readonly warning?: string;
    /** For `different_write`: the writes that were made and that this script has not repeated. */
    readonly made?: (Call & { id: string })[];
    /** For `different_write`: the first other call of the script, or null if it ended without one. */
    readonly tried?: Call | null;
    /** For `different_write`: how your code can allow it. The message for the model does not say this. */
    readonly hint?: string;
}
