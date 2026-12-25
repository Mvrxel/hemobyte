// Runs scripts through the C API of hemobyte.wasm. The numbers below are the layouts of examples/c_host/src/abi.blood
// in 32-bit memory. node.js and worker.js only load the module.
import { start } from './late.js';

const DONE = 2, FAILED = 3, WAITING = 4;                                // hbc_Kind
const LATER = 0, RESOLVE = 3, FAIL = 5, STARTED = 6;                    // hbc_AnswerKind
const FIRST_CALL = 2 ** 31;                                             // The host's own call numbers start here.
const MOST_RUNS = 1000;                                                 // The module has room for 1,023 open runs.
const EVENT_BYTES = 32, PROFILE_BYTES = 112, CONTEXT_BYTES = 40, NAME_BYTES = 256;

// The place of each limit in hbc_Profile, in units of 8 bytes, with its default and its highest value.
const LIMITS = {
    maxCalls: [0, 1000, 1e6],
    pendingCalls: [1, 100, 65536],
    steps: [2, 20e6, 1e12],
    memoryBytes: [3, 32 * 2 ** 20, 2 ** 31],
    stackSlots: [4, 65536, 2 ** 20],
    nativeDepth: [5, 64, 100],                                          // More can overflow the stack of the engine around the module.
    dataNodes: [6, 1e6, 2 ** 24],
    dataBytes: [7, 4 * 2 ** 20, 2 ** 28],
    dataDepth: [8, 64, 64],
    sourceBytes: [10, 2 ** 20, 2 ** 24],
    jsonBytes: [12, 4 * 2 ** 20, 2 ** 28],
};
// The place of each flag, in bytes, with its default.
const FLAGS = { exactIntegers: [72, false], codeFromStrings: [104, true] };
const FAILURES = {
    steps: 'step limit reached',
    memory: 'out of memory',
    call_limit: 'call limit reached',
    stalled: 'the script waits for a promise that nothing will settle',
    timeout: 'time limit reached',
};
const [HEAD, TAIL] = ['export default async input => (await (async input => {\n', '\n})(input)) ?? null'];

const encoder = new TextEncoder(), decoder = new TextDecoder('utf-8', { ignoreBOM: true });

export class ToolError extends Error {
    name = 'ToolError';
}

export class ScriptError extends Error {
    name = 'ScriptError';
    constructor(code, message, line = 0, column = 0) {
        super(message || FAILURES[code] || code);
        this.code = code;
        this.line = line;
        this.column = column;
    }
}

/** One instance of the module. Its runs share a memory, but no values. */
class Engine {
    runs = new Map();
    broken = false;
    busy = 0;                   // The calls into the module that are on the stack.
    #count = 0;
    #room = 0;
    #data = 0;

    constructor(module, intl) {
        const on = (id, call) => call(this.runs.get(id));
        const { exports, second } = start(module, {
            answer: (out, id, tool, at, length) => on(id, run => run.answer(out, tool, this.text(at, length))),
            write: (id, stream, at, length) => on(id, run => run.write(stream, this.text(at, length))),
            stop: id => on(id, run => run.stopped()) ? 1 : 0,
        }, intl);
        this.exports = exports;
        this.second = second;           // What only Intl, Temporal and the locale methods need.
        this.call('__wasm_call_ctors');
        this.fixed = this.call('blood_alloc', EVENT_BYTES + PROFILE_BYTES + CONTEXT_BYTES + NAME_BYTES, 8) >>> 0;
        this.reserve(65536);
    }

    /** An exception in here leaves the memory in any state, so no run may go on. */
    call(name, ...args) {
        if (this.broken) throw new Error('the WebAssembly instance of this run failed');
        this.busy++;
        try {
            return this.exports[name](...args);
        } catch (error) {
            this.broken = true;
            throw new Error('the WebAssembly instance failed', { cause: error });
        } finally {
            this.busy--;
        }
    }

    add(run) {
        do this.#count = this.#count % 0x7fffffff + 1; while (this.runs.has(this.#count));
        this.runs.set(this.#count, run);
        return this.#count;
    }

    get size() { return this.exports.memory.buffer.byteLength; }
    view() { return new DataView(this.exports.memory.buffer); }
    text(at, length) { return decoder.decode(new Uint8Array(this.exports.memory.buffer, at >>> 0, length)); }

    /** The buffer for one text in either direction. Whatever is in there is only good until the next call. */
    reserve(bytes) {
        if (bytes > this.#room) {
            if (this.#room) this.call('blood_free', this.#data, this.#room);
            this.#room = 0;
            this.#data = this.call('blood_alloc', bytes, 8) >>> 0;
            if (!this.#data) throw new RangeError('no memory left in the WebAssembly instance');
            this.#room = bytes;
        }
        return [this.#data, this.#room];
    }

    /** Copy strings next to each other. Returns the address and length of each. */
    lend(...strings) {
        const parts = strings.map(string => encoder.encode(string));
        let [at] = this.reserve(parts.reduce((sum, part) => sum + part.length, 0));
        const memory = new Uint8Array(this.exports.memory.buffer);
        return parts.flatMap(part => {
            memory.set(part, at);
            at += part.length;
            return [at - part.length, part.length];
        });
    }
}

class Run {
    #engine;
    #limits;
    #flags;
    #options;
    #tools;
    #id;
    #handle = 0n;
    #failure;                   // An exception of the host's code, which ends the run.
    #calls = 0;
    #open = 0;
    #arrived = [];
    #wake = () => {};
    #deadline;

    constructor(engine, limits, flags, { input, tools = {}, log, signal, timeoutMs = 5000, now, seed, ...unknown }) {
        for (const name in unknown) throw new TypeError(`unknown option ${name}`);
        for (const name in tools) if (typeof tools[name] !== 'function') throw new TypeError(`the tool ${name} is not a function`);
        if (!(timeoutMs >= 0)) throw new RangeError('timeoutMs must be a positive number');
        if (now !== undefined && !(Math.abs(now) <= 8.64e15)) throw new RangeError('now is not a time');
        this.#engine = engine;
        this.#limits = limits;
        this.#flags = flags;
        this.#options = { input, log, signal, now, seed };
        this.#tools = Object.entries(tools);
        this.#deadline = performance.now() + timeoutMs;
        this.#id = engine.add(this);
    }

    start(script) {
        const engine = this.#engine, { input, now = Date.now(), seed = Math.floor(Math.random() * 2 ** 53) } = this.#options;
        const spans = engine.lend(HEAD + script + TAIL, json(input), JSON.stringify(this.#tools.map(([name]) => name)));
        if (spans[1] > this.#limits.sourceBytes) throw new RangeError('the script is longer than sourceBytes');
        if (spans[3] > this.#limits.jsonBytes) throw new RangeError('the input is longer than jsonBytes');

        const profile = this.#profile(), context = profile + PROFILE_BYTES;
        const callbacks = [0, 1, 2].map(which => engine.call('hb_callback', which));
        const view = engine.view();
        view.setBigInt64(context, BigInt(Math.trunc(now)), true);
        view.setBigUint64(context + 8, BigInt.asUintN(64, BigInt(seed)), true);
        view.setBigUint64(context + 16, 0n, true);
        callbacks.forEach((callback, i) => view.setUint32(context + 24 + 4 * i, callback, true));
        view.setUint32(context + 36, this.#id, true);
        this.#handle = engine.call('hb_start_profile_with_context', ...spans, profile, context);
        if (!this.#handle) throw new TypeError('the engine refused the names of the tools or the input');
    }

    /** Instead of start(): only read the script, so that finish() gives the names in it. */
    read(script) {
        const spans = this.#engine.lend(HEAD + script + TAIL, JSON.stringify(this.#tools.map(([name]) => name)));
        if (spans[1] > this.#limits.sourceBytes) throw new RangeError('the script is longer than sourceBytes');
        this.#handle = this.#engine.call('hb_names', ...spans, this.#profile());
        if (!this.#handle) throw new TypeError('the engine refused the names of the tools');
    }

    /** Write the limits of this run where the module reads them, and return that address. */
    #profile() {
        const profile = this.#engine.fixed + EVENT_BYTES;
        this.#engine.call('hb_default_profile', profile);
        const view = this.#engine.view();
        for (const name in this.#limits) view.setBigUint64(profile + 8 * LIMITS[name][0], BigInt(this.#limits[name]), true);
        for (const name in FLAGS) view.setUint8(profile + FLAGS[name][0], this.#flags[name] ? 1 : 0);
        return profile;
    }

    release() {
        this.#engine.runs.delete(this.#id);
        if (this.#handle && !this.#engine.broken) this.#engine.call('hb_release', this.#handle);
    }

    // The module calls these three while it runs, so nothing may escape from them.

    answer(out, tool, args) {
        const reply = (kind, at, length) => {
            const view = this.#engine.view();
            view.setUint32(out, kind, true);
            view.setUint32(out + 4, at, true);
            view.setBigUint64(out + 8, BigInt(length), true);
        };
        try {
            // Without room for another promise the engine throws into the script, and the tool must not run.
            if (this.#open >= this.#limits.pendingCalls) return reply(LATER, 0, 0);
            const value = this.#tools[tool][1](...JSON.parse(args));
            if (typeof value?.then !== 'function') return reply(RESOLVE, ...this.#lend(value));
            const call = FIRST_CALL + this.#calls++;
            this.#open++;
            const arrive = settled => {
                this.#arrived.push({ call, ...settled });
                this.#wake();
            };
            Promise.resolve(value).then(value => arrive({ value }), error => arrive({ error, failed: true }));
            reply(STARTED, 0, call);
        } catch (error) {
            reply(FAIL, ...this.#engine.lend(this.#explain(error)));
        }
    }

    write(stream, text) {
        try {
            this.#options.log?.(text.replace(/\n$/, ''), stream === 2 ? 'stderr' : 'stdout');
        } catch (error) {
            this.#explain(error);
        }
    }

    stopped() {
        return this.#failure !== undefined || this.#options.signal?.aborted === true || this.expired;
    }

    get expired() { return performance.now() > this.#deadline; }

    /** What the script gets to know about an exception of the host's code. */
    #explain(error) {
        if (error instanceof ToolError) return String(error.message);
        this.#failure ??= { error };
        return '';
    }

    /** The address and length of a tool's result as JSON. */
    #lend(value) {
        const span = this.#engine.lend(json(value));
        if (span[1] > this.#limits.jsonBytes) throw new RangeError('a tool returned more than jsonBytes');
        return span;
    }

    async finish() {
        for (;;) {
            const { kind, name, data, line, column } = this.#next();
            if (this.#failure) throw this.#failure.error;
            if (kind === DONE) return JSON.parse(data);
            if (kind === FAILED) {
                if (name === 'cancelled') this.#stop();
                throw new ScriptError(name, JSON.parse(data), Math.max(line - 1, 0), line > 1 ? column : 0);
            }
            if (kind !== WAITING) throw new Error('the engine lost the run');
            if (!this.#arrived.length) await this.#arrival();
            if (this.stopped()) this.#stop();
            for (const settled of this.#arrived.splice(0)) this.#reply(settled);
        }
    }

    #stop() {
        if (this.#failure) throw this.#failure.error;
        this.#options.signal?.throwIfAborted();
        throw new ScriptError('timeout');
    }

    /** Resolves when a tool has settled or the run has to stop. */
    async #arrival() {
        const { signal } = this.#options;
        const wake = Promise.withResolvers();
        this.#wake = wake.resolve;
        // A clock may stand still while a script runs, but not while it waits. One more millisecond, because timers can be early.
        const timer = setTimeout(wake.resolve, Math.min(this.#deadline - performance.now() + 1, 2 ** 31 - 1));
        signal?.addEventListener('abort', wake.resolve);
        try {
            await wake.promise;
        } finally {
            clearTimeout(timer);
            signal?.removeEventListener('abort', wake.resolve);
        }
    }

    #reply({ call, value, error, failed }) {
        this.#open--;
        let accepted;
        if (failed) {
            const text = this.#explain(error);
            if (this.#failure) return;
            accepted = this.#engine.call('hb_fail', this.#handle, call, ...this.#engine.lend(text));
        } else {
            const now = Math.trunc(this.#options.now ?? Date.now());
            accepted = this.#engine.call('hb_reply_at', this.#handle, call, 0, ...this.#lend(value), BigInt(now));
        }
        // A reply can end the run before the next one arrives.
        if (!accepted && this.#next(false).kind === WAITING) throw new TypeError('the engine refused the value of a tool');
    }

    #next(read = true) {
        const engine = this.#engine, event = engine.fixed, name = event + EVENT_BYTES + PROFILE_BYTES + CONTEXT_BYTES;
        for (;;) {
            const [data, room] = engine.reserve(0);
            engine.call('hb_next', event, this.#handle, name, read ? NAME_BYTES : 0, data, read ? room : 0);
            const view = engine.view(), length = Number(view.getBigUint64(event + 16, true));
            const kind = view.getUint32(event, true);
            if (read && length > room) {
                engine.reserve(length);
                continue;
            }
            return {
                kind,
                name: engine.text(name, Number(view.getBigUint64(event + 8, true))),
                data: engine.text(data, read ? length : 0),
                line: view.getUint32(event + 24, true),
                column: view.getUint32(event + 28, true),
            };
        }
    }
}

/** What JSON.stringify leaves out becomes null, so that every value has a text. */
const json = value => JSON.stringify(value) ?? 'null';

export class Sandbox {
    #module;
    #intl;
    #limits = {};
    #flags = {};
    #keepBytes;
    #engine;

    constructor({ module, intl, keepBytes = 64 * 2 ** 20, ...limits } = {}) {
        this.#module = module;
        this.#intl = intl;
        this.#keepBytes = keepBytes;
        for (const name in FLAGS) {
            const { [name]: value = FLAGS[name][1] } = limits;
            if (typeof value !== 'boolean') throw new TypeError(`${name} must be true or false`);
            this.#flags[name] = value;
            delete limits[name];
        }
        for (const name in LIMITS) {
            const [, standard, most] = LIMITS[name], value = limits[name] ?? standard;
            if (!Number.isSafeInteger(value) || value < 0 || value > most) throw new RangeError(`${name} must be an integer from 0 to ${most}`);
            this.#limits[name] = value;
            delete limits[name];
        }
        for (const name in limits) throw new TypeError(`unknown option ${name}`);
    }

    /** The instance for the next run. The runs in an older one keep it until they end. */
    #ready() {
        const engine = this.#engine, grown = engine?.size > this.#keepBytes;
        // The code of a cancelled request never goes on in a Worker, so other runs have to end what it left.
        if (grown || engine?.runs.size >= MOST_RUNS) for (const run of engine.runs.values()) if (run.expired) run.release();
        // Memory that a module took once never goes back, so an idle instance that has grown makes room for a new one.
        if (!engine || engine.broken || engine.runs.size >= MOST_RUNS || grown && !engine.runs.size) this.#engine = new Engine(this.#module, this.#intl);
        return this.#engine;
    }

    run(script, options = {}) { return this.#use(options, run => run.start(script)); }

    names(script, { tools } = {}) { return this.#use({ tools }, run => run.read(script)); }

    async #use(options, begin) {
        // A tool can start another run. That one waits until the module has left the stack.
        if (this.#engine?.busy) await null;
        const run = new Run(this.#ready(), this.#limits, this.#flags, options);
        try {
            begin(run);
            return await run.finish();
        } finally {
            run.release();
        }
    }
}
