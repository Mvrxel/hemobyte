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
    /** An idle WebAssembly instance whose memory is larger than this is replaced. 64 MiB by default. */
    keepBytes?: number;
    /** Another build of the engine, as a WebAssembly.Module. */
    module?: object;
    /** Returns the second WebAssembly.Module of that build. Called when a script first needs Intl, Temporal or a locale method. */
    intl?: () => object;
}

/** Gets copies of the script's arguments. The script gets a promise of what it returns. */
export type Tool = (...args: any[]) => unknown;

export interface RunOptions {
    /** What the script sees as `input`, copied as JSON. */
    input?: unknown;
    /** Functions that the script can call by name. */
    tools?: Record<string, Tool>;
    /** Gets every line that the script prints with `console`. */
    log?: (line: string, stream: 'stdout' | 'stderr') => void;
    /** Ends the run with the signal's reason. */
    signal?: AbortSignal;
    /** How long the run may take, including the time in which it waits. 5000 by default. */
    timeoutMs?: number;
    /** A fixed time for the script's clock, in milliseconds since 1970. */
    now?: number;
    /** Makes `Math.random` repeat its numbers. */
    seed?: number | bigint;
}

export class Sandbox {
    constructor(options?: SandboxOptions);
    /** Runs the body of an async function in a fresh sandbox and resolves to what it returns, copied as JSON. */
    run(script: string, options?: RunOptions): Promise<any>;
    /**
     * Reads the script without running it. `tools` are the names of those tools that it uses, and `globals` all other
     * names that it uses and does not declare. A hint for people and prompts, no security check: a script can make up
     * names while it runs.
     */
    names(script: string, options?: Pick<RunOptions, 'tools'>): Promise<{ tools: string[]; globals: string[] }>;
}

/** A tool throws it to let its call fail in the script. Any other exception ends the run. */
export class ToolError extends Error {}

/** The script failed or reached a limit. */
export class ScriptError extends Error {
    readonly code: 'script' | 'steps' | 'memory' | 'call_limit' | 'stalled' | 'timeout';
    /** Where, counted from 1, or 0 if that is unknown. */
    readonly line: number;
    readonly column: number;
}
