// Runs scripts through the C API of hemobyte.wasm. The numbers below are the layouts of examples/c_host/src/abi.blood
// in 32-bit memory. node.js and worker.js only load the module.
import { start } from './late.js';
import { buildOf, pack, SaveError, unpack } from './save.js';
export { SaveError };

const DONE = 2, FAILED = 3, WAITING = 4, PAUSED = 6;                    // hbc_Kind
const LATER = 0, RESOLVE = 3, FAIL = 5, STARTED = 6;                    // hbc_AnswerKind
const FIRST_CALL = 2 ** 31;                                             // The host's own call numbers start here.
const MOST_RUNS = 1000;                                                 // The module has room for 1,023 open runs.
const EVENT_BYTES = 32, PROFILE_BYTES = 120, CONTEXT_BYTES = 80, NAME_BYTES = 256;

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
    checkpointBytes: [14, 8 * 2 ** 20, 2 ** 30],
};
// The place of each flag, in bytes, with its default.
const FLAGS = { exactIntegers: [72, false], codeFromStrings: [104, true] };
const FAILURES = {
    steps: 'step limit reached',
    memory: 'out of memory',
    call_limit: 'call limit reached',
    stalled: 'the script waits for a promise that nothing will settle',
    timeout: 'time limit reached',
    aborted: 'the host cancelled the run',
    host: 'a function of the host failed',
    paused: 'a call waits for the approval of a person',
};
/** What a tool can say about its calls, with the bits that the engine takes for it. */
const MARKS = { read: 1, approve: 2 };
const [HEAD, TAIL] = ['export default async input => (await (async input => {\n', '\n})(input)) ?? null'];

const encoder = new TextEncoder(), decoder = new TextDecoder('utf-8', { ignoreBOM: true });

export class ToolError extends Error {
    name = 'ToolError';
}

/** From a tool that has done nothing yet and has no answer. */
export class Pause extends Error {
    name = 'Pause';
}

export class ScriptError extends Error {
    name = 'ScriptError';
    constructor(code, message, line = 0, column = 0, { kind = '', suggestions = [], ...options } = {}) {
        super(message || FAILURES[code] || code, options);
        this.code = code;
        this.kind = kind;
        this.line = line;
        this.column = column;
        this.suggestions = suggestions;
    }
}

/** One instance of the module. Its runs share a memory, but no values. */
export class Engine {
    runs = new Map();
    broken = false;
    busy = 0;                   // The calls into the module that are on the stack.
    #count = 0;
    #room = 0;
    #data = 0;

    constructor(module, intl) {
        this.modules = [module, intl];
        const on = (id, call) => call(this.runs.get(id));
        const { exports, second } = start(module, {
            answer: (out, id, tool, at, length) => on(id, run => run.answer(out, tool, this.text(at, length))),
            write: (id, stream, at, length) => on(id, run => run.write(stream, this.text(at, length))),
            stop: id => on(id, run => run.stopped()) ? 1 : 0,
            mark: (id, tool, at, length) => on(id, run => run.mark(tool, this.text(at, length))),
            store: (id, at, length) => on(id, run => run.store(this.text(at, length))),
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

    /** Write limits where the module reads them, and return that address. */
    profile(limits, flags) {
        const profile = this.fixed + EVENT_BYTES;
        this.call('hb_default_profile', profile);
        const view = this.view();
        for (const name in limits) view.setBigUint64(profile + 8 * LIMITS[name][0], BigInt(limits[name]), true);
        for (const name in FLAGS) view.setUint8(profile + FLAGS[name][0], flags[name] ? 1 : 0);
        return profile;
    }

    /** The next event of a run or a session. */
    next(handle, read = true) {
        const event = this.fixed, name = event + EVENT_BYTES + PROFILE_BYTES + CONTEXT_BYTES;
        for (;;) {
            const [data, room] = this.reserve(0);
            this.call('hb_next', event, handle, name, read ? NAME_BYTES : 0, data, read ? room : 0);
            const view = this.view(), length = Number(view.getBigUint64(event + 16, true));
            const kind = view.getUint32(event, true);
            if (read && length > room) {
                this.reserve(length);
                continue;
            }
            return {
                kind,
                name: this.text(name, Number(view.getBigUint64(event + 8, true))),
                data: this.text(data, read ? length : 0),
                line: view.getUint32(event + 24, true),
                column: view.getUint32(event + 28, true),
            };
        }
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

    /** Where reserve() has its buffer, and how large it is. */
    get buffer() { return [this.#data, this.#room]; }

    /** Another instance of the same modules in which nothing ran, with as many of them loaded. */
    fresh() {
        const engine = new Engine(...this.modules);
        if (this.second.loaded) engine.second.load();
        return engine;
    }

    /** Take over the memory that an instance of the same modules had. */
    load({ memory, pages }, buffer) {
        if (memory > this.size) this.exports.memory.grow((memory - this.size) / 65536);
        const bytes = new Uint8Array(this.exports.memory.buffer);
        for (const [at, page] of pages) bytes.set(page, at);
        [this.#data, this.#room] = buffer;
    }

    /** The text that a function of the module writes. */
    copy(name, ...args) {
        for (;;) {
            const [at, room] = this.reserve(0), length = Number(this.call(name, ...args, at, room));
            if (length <= room) return this.text(at, length);
            this.reserve(length);
        }
    }

    pending(checkpoint) {
        const bytes = encoder.encode(checkpoint), at = this.call('blood_alloc', bytes.length + 1, 8) >>> 0;
        new Uint8Array(this.exports.memory.buffer).set(bytes, at);
        const calls = this.copy('hb_pending', at, bytes.length);
        this.call('blood_free', at, bytes.length + 1);
        if (!calls) throw new TypeError('this is not a checkpoint that a run can start from');
        return JSON.parse(calls);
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

export class Run {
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
    #writes = new Set();        // The open calls whose outcome matters after the end of the script,
    #early = new Set();         // and the states of the ones whose tool has not started.
    #paused = [];               // The open calls whose tool threw a Pause.
    #arrived = [];
    #wake = () => {};
    #stored;                    // A promise while the host's store works.
    #deadline;
    #record;                    // The text of the checkpoint, once the handle is gone.
    #plan;                      // Writes only go into the record, and no tool gets them.
    #saveBytes;

    constructor(engine, limits, flags, { input, tools = {}, log, signal, timeoutMs = 5000, now, seed, checkpoint = '', approve, answers, skip, store, before, after, pausable = false, ...unknown }, plan = false, saveBytes = 0) {
        for (const name in unknown) throw new TypeError(`unknown option ${name}`);
        this.#tools = toolList(tools);
        if (!(timeoutMs >= 0)) throw new RangeError('timeoutMs must be a positive number');
        if (now !== undefined && !(Math.abs(now) <= 8.64e15)) throw new RangeError('now is not a time');
        if (typeof checkpoint !== 'string') throw new TypeError('checkpoint must be the string that a run gave');
        for (const [name, hook] of Object.entries({ store, before, after })) if (hook !== undefined && typeof hook !== 'function') throw new TypeError(`${name} must be a function`);
        if (plan && store) throw new TypeError('a plan comes back as a whole and takes no store');
        this.#plan = plan;
        this.#saveBytes = saveBytes;
        const decisions = JSON.stringify({ approve, answers, skip });
        if (decisions !== '{}' && !checkpoint) throw new TypeError('approve, answers and skip need the checkpoint that they are about');
        this.#engine = engine;
        this.#limits = limits;
        this.#flags = flags;
        this.#options = { input, log, signal, now, seed, checkpoint, decisions: decisions === '{}' ? '' : decisions, store, before, after, pausable };
        this.#deadline = performance.now() + timeoutMs;
        this.#id = engine.add(this);
    }

    async complete(script) {
        this.start(script);
        return this.#end();
    }

    /** Instead of complete(): go on with a saved run. Its paused calls are made again. As before, it is number 1 of its instance. */
    async resume({ handle, calls, paused, tools, store }) {
        const engine = this.#engine;
        this.#grants().forEach((grant, i) => {
            if (JSON.stringify(grant) !== JSON.stringify(tools[i])) throw new TypeError(`the tool ${grant.name} needs the same read and approve as in the saved run`);
        });
        if (store !== !!this.#options.store) throw new TypeError(store ? 'the saved run needs its store' : 'the saved run had no store and cannot get one');
        this.#handle = BigInt(handle);
        this.#calls = calls;
        for (const { call, tool, args, read } of paused) {
            const state = { started: false };
            engine.call('hb_resend', this.#handle, call);
            const work = async () => {
                await this.#stored;
                if (this.#failure) throw this.#failure.error;       // The store has not got the call.
                return this.#work(this.#tools[tool], JSON.parse(args), read, state, args);
            };
            this.#wait(work(), { tool, args, read, state }, call);
        }
        return this.#end();
    }

    async #end() {
        try {
            const value = await this.finish();
            // A script can forget to await a call. Its tool still starts before the run ends well.
            while (this.#early.size) {
                if (!this.#arrived.length) await this.#arrival();
                if (this.stopped()) this.#stop();
                for (const settled of this.#arrived.splice(0)) this.#reply(settled);
            }
            await this.stored();
            if (this.#failure) this.#stop();
            if (!this.#plan) return value;
            const checkpoint = this.#checkpoint();
            if (!checkpoint) throw new ScriptError('checkpoint_limit', 'the plan takes more than checkpointBytes');
            return { writes: this.#engine.pending(checkpoint), value, checkpoint };
        } catch (error) {
            if (error instanceof ScriptError) await this.close(error);
            throw error;
        }
    }

    start(script) {
        const engine = this.#engine, { input, now = Date.now(), seed = Math.floor(Math.random() * 2 ** 53), checkpoint, decisions, store } = this.#options;
        const spans = engine.lend(this.wrap(script), json(input), JSON.stringify(this.#grants()), checkpoint, decisions);
        if (spans[1] > this.#limits.sourceBytes) throw new RangeError('the script is longer than sourceBytes');
        if (spans[3] > this.#limits.jsonBytes) throw new RangeError('the input is longer than jsonBytes');

        const profile = engine.profile(this.#limits, this.#flags), context = profile + PROFILE_BYTES;
        const callbacks = [0, 1, 2, 3, 4].map(which => engine.call('hb_callback', which));
        const view = engine.view();
        view.setBigInt64(context, BigInt(Math.trunc(now)), true);
        view.setBigUint64(context + 8, BigInt.asUintN(64, BigInt(seed)), true);
        view.setBigUint64(context + 16, 0n, true);
        callbacks.slice(0, 3).forEach((callback, i) => view.setUint32(context + 24 + 4 * i, callback, true));
        view.setUint32(context + 36, this.#id, true);
        view.setUint32(context + 40, callbacks[3], true);
        view.setUint32(context + 44, store ? callbacks[4] : 0, true);
        view.setUint32(context + 48, spans[6], true);
        view.setBigUint64(context + 56, BigInt(spans[7]), true);
        view.setUint32(context + 64, spans[8], true);
        view.setBigUint64(context + 72, BigInt(spans[9]), true);
        this.#handle = this.launch(...spans.slice(0, 6), profile, context);
        if (!this.#handle) throw new TypeError('the engine refused the names of the tools or the input');
    }

    /** What the engine has to know about the tools. */
    #grants() {
        return grants(this.#tools, this.#plan);
    }

    /** Only read the script, for the names in it. */
    read(script) {
        const spans = this.#engine.lend(HEAD + script + TAIL, JSON.stringify(this.#tools.map(({ name }) => name)));
        if (spans[1] > this.#limits.sourceBytes) throw new RangeError('the script is longer than sourceBytes');
        this.#handle = this.#engine.call('hb_names', ...spans, this.#engine.profile(this.#limits, this.#flags));
        if (!this.#handle) throw new TypeError('the engine refused the names of the tools');
        return this.finish();
    }

    // The cells of a session do these in their own way.

    wrap(script) { return HEAD + script + TAIL; }
    /** Give the script to the engine. Returns the handle of the run. */
    launch(...args) { return this.#engine.call('hb_start_profile_with_context', ...args); }
    drop(handle) { this.#engine.call('hb_release', handle); }
    value(data) { return JSON.parse(data); }
    get linesAbove() { return 1; }

    /** No tool starts after the end of its run. */
    #retract() {
        for (const state of this.#early) {
            state.over = true;
            this.#writes.delete(state.call);
            if (this.#handle && !this.#engine.broken) this.#engine.call('hb_unsend', this.#handle, state.call);
        }
        this.#early.clear();
    }

    release() {
        this.#retract();
        this.#engine.runs.delete(this.#id);
        if (this.#handle && !this.#engine.broken) this.drop(this.#handle);
        this.#handle = 0n;
    }

    /** Another run needs the room of this one, which is over time but has not noticed yet. */
    evict() {
        this.#retract();
        this.#record = this.#text();
        this.release();
    }

    #text() { return this.#record ?? (this.#engine.broken ? '' : this.#engine.copy('hb_checkpoint', this.#handle)); }

    // The module calls these while it runs, so nothing may escape from them.

    answer(out, tool, args) {
        const reply = (kind, at, length) => {
            const view = this.#engine.view();
            view.setUint32(out, kind, true);
            view.setUint32(out + 4, at, true);
            view.setBigUint64(out + 8, BigInt(length), true);
        };
        // Without room for another promise the engine throws into the script, and the tool must not run.
        if (this.#failure || this.#open >= this.#limits.pendingCalls) return reply(LATER, 0, 0);
        const state = { started: false };
        let read = false;
        try {
            const values = JSON.parse(args);
            read = says(this.#tools[tool].marks.read, values);
            const work = () => this.#work(this.#tools[tool], values, read, state, args);
            const value = this.#stored ? this.#stored.then(work) : work();
            if (typeof value?.then !== 'function') return reply(RESOLVE, ...this.#lend(value));
            reply(STARTED, 0, this.#wait(value, { tool, args, read, state }));
        } catch (error) {
            if (error instanceof Pause) return reply(STARTED, 0, this.#wait(Promise.reject(error), { tool, args, read, state }));
            const text = this.#explain(error);
            // If the tool has started, nobody knows whether it did its work. Then the call stays open and nothing more arrives.
            if (text === undefined) state.started ? reply(STARTED, 0, this.#begin(true)) : reply(LATER, 0, 0);
            else reply(FAIL, ...this.#engine.lend(text));
        }
    }

    /** A call of a tool between the two hooks of the host. A write of a plan gets a made-up answer instead. */
    #work({ name, run, preview }, args, read, state, text) {
        const { before, after } = this.#options;
        if (this.#plan && !read) return preview(...args);
        // The hooks get arguments of their own, so that the tool always gets the ones in the record.
        const call = () => ({ tool: name, args: JSON.parse(text), read });
        const tell = answer => { if (after) this.#chain(() => after({ ...call(), ...answer })); };
        const go = () => {
            if (state.over) throw new Error('the run has ended');
            state.started = true;
            if (this.#early.delete(state)) this.#wake();
            let value;
            try {
                value = run(...args);
            } catch (error) {
                tell({ error });
                throw error;
            }
            if (typeof value?.then !== 'function') tell({ value });
            else if (after) value.then(value => tell({ value }), error => tell({ error }));
            return value;
        };
        const allowed = before?.(call());
        return typeof allowed?.then === 'function' ? allowed.then(go) : go();
    }

    /** Keep a call open until the promise settles. Returns its number. */
    #wait(promise, facts, number) {
        const { read, state } = facts, call = state.call = this.#begin(read || this.#plan, number);
        if (!state.started) this.#early.add(state);
        const arrive = settled => {
            this.#arrived.push({ call, ...facts, ...settled });
            this.#wake();
        };
        Promise.resolve(promise).then(value => arrive({ value }), error => arrive({ error, failed: true }));
        return call;
    }

    /** The number of a call that the script waits for. */
    #begin(read, call = FIRST_CALL + this.#calls++) {
        this.#open++;
        if (!read) this.#writes.add(call);
        return call;
    }

    mark(tool, args) {
        try {
            const { marks } = this.#tools[tool];
            return Object.keys(MARKS).reduce((bits, key) => says(marks[key], JSON.parse(args)) ? bits | MARKS[key] : bits, 0);
        } catch (error) {
            this.#failure ??= { error };
            return 0;
        }
    }

    /** The host's store gets one text after the other, and a tool starts only after its call is stored. */
    store(text) { this.#chain(() => this.#options.store(text)); }

    #chain(work) {
        try {
            const stored = this.#stored ? this.#stored.then(work) : work();
            if (typeof stored?.then !== 'function') return;
            const done = Promise.resolve(stored).then(() => { if (this.#stored === done) this.#stored = undefined; }, error => {
                this.#failure ??= { error };
                this.#wake();
                throw error;
            });
            done.catch(() => {});
            this.#stored = done;
        } catch (error) {
            this.#failure ??= { error };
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

    /** What the script gets to know about an exception of the host's code. Nothing if the run ends with it. */
    #explain(error) {
        if (error instanceof ToolError) return String(error.message);
        this.#failure ??= { error };
    }

    /** The address and length of a tool's result as JSON. */
    #lend(value) {
        const span = this.#engine.lend(json(value));
        if (span[1] > this.#limits.jsonBytes) throw new RangeError('a tool returned more than jsonBytes');
        return span;
    }

    async finish() {
        for (;;) {
            // Before hb_next hands out calls that no tool will get.
            if (this.#failure) this.#stop();
            const { kind, name, data, line, column } = this.#engine.next(this.#handle);
            if (kind === DONE) return this.value(data, name);
            if (kind === PAUSED) throw new ScriptError('paused');
            if (kind === FAILED) {
                if (name === 'cancelled') this.#stop();
                const said = JSON.parse(data), { message, ...facts } = typeof said === 'string' ? { message: said } : said;
                // A mistake of the host. No script ran.
                if (name === 'checkpoint') throw new TypeError(message);
                const above = this.linesAbove;
                throw Object.assign(new ScriptError(name, message, Math.max(line - above, 0), line > above ? column : 0, this.#details()), facts);
            }
            if (kind !== WAITING) throw new Error('the engine lost the run');
            if (!this.#arrived.length) {
                if (this.#paused.length && this.#paused.length === this.#open) throw await this.#pause();
                await this.#arrival();
            }
            if (this.stopped()) {
                if (this.#failure || this.#options.signal?.aborted || !this.#handle) this.#stop();
                this.#retract();
                // The next event says so, unless a cell has its value and waited only for calls that it does not need.
                this.#engine.call('hb_cancel', this.#handle);
                continue;
            }
            for (const settled of this.#arrived.splice(0)) this.#reply(settled);
        }
    }

    /** Only the paused calls are left. Another run can make them, from the record or with a copy of the memory. */
    async #pause() {
        await this.stored();
        if (this.#failure) this.#stop();
        const error = new ScriptError('paused', 'a tool paused the run'), engine = this.#engine, { now, store, pausable } = this.#options;
        if (pausable) try {
            const save = await pack(buildOf(engine.modules[0]), engine, engine.fresh(), {
                handle: String(this.#handle), calls: this.#calls, paused: this.#paused, tools: this.#grants(), limits: this.#limits, flags: this.#flags,
                now, plan: this.#plan, store: !!store, buffer: engine.buffer, second: engine.second.loaded,
            }, this.#saveBytes);
            Object.defineProperty(error, 'save', { value: save });
        } catch (problem) {
            if (!(problem instanceof SaveError)) throw problem;
            error.warning = problem.message;
        }
        if (error.save || this.#checkpoint() !== null) return error;
        return new ScriptError('checkpoint_limit', 'a tool paused the run, but the record took more than checkpointBytes, so no run can go on from it');
    }

    /** After a failure, writes that are still open may tell what became of them. Then the error gets what the next run needs. */
    async close(error) {
        this.#retract();
        while (this.#writes.size && !this.expired && !this.#options.signal?.aborted) {
            if (!this.#arrived.length) await this.#arrival();
            for (const settled of this.#arrived.splice(0)) this.#reply(settled);
        }
        await this.stored();
        const checkpoint = this.#checkpoint();
        if (checkpoint) {
            // It holds data and can be forged, so it stays out of logs.
            Object.defineProperty(error, 'checkpoint', { value: checkpoint });
            error.pending = this.#engine.pending(checkpoint);
        } else if (checkpoint === null) {
            error.warning = `${error.save ? 'Only the save can go on' : 'No run can go on from this one'}: its calls and answers took more than checkpointBytes.`;
        }
    }

    /** The text for the next run. Empty if the host has it, and null if it got too long. */
    #checkpoint() {
        const text = this.#text();
        return text && JSON.parse(text.slice(0, text.indexOf('\n'))).lost ? null : text;
    }

    /** Resolves when `store` and `after` are done, or one of them has failed. */
    async stored() { while (this.#stored && !this.#failure) await this.#stored.catch(() => {}); }

    #stop() {
        const { signal } = this.#options;
        if (this.#failure) throw new ScriptError('host', '', 0, 0, { cause: this.#failure.error });
        if (signal?.aborted) throw new ScriptError('aborted', '', 0, 0, { cause: signal.reason });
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

    #reply({ call, tool, args, read, state, value, error, failed }) {
        this.#writes.delete(call);
        this.#early.delete(state);
        if (error instanceof Pause) {
            this.#paused.push({ call, tool, args, read });
            this.#engine.call('hb_unsend', this.#handle, call);
            return;
        }
        this.#open--;
        try {
            if (!failed) {
                const now = Math.trunc(this.#options.now ?? Date.now());
                const accepted = this.#engine.call('hb_reply_at', this.#handle, call, 0, ...this.#lend(value), BigInt(now));
                // A reply can end the run before the next one arrives.
                if (!accepted && this.#engine.next(this.#handle, false).kind === WAITING) throw new TypeError('the engine refused the value of a tool');
                return;
            }
        } catch (problem) {
            if (this.#engine.broken) throw problem;
            error = problem;
        }
        const text = this.#explain(error);
        if (text !== undefined) this.#engine.call('hb_fail', this.#handle, call, ...this.#engine.lend(text));
        else if (!state.started) this.#engine.call('hb_unsend', this.#handle, call);
    }

    /** The kind of the error and the suggestions of a run that failed. */
    #details() {
        const engine = this.#engine;
        for (;;) {
            const [at, room] = engine.reserve(0), length = Number(engine.call('hb_failure', this.#handle, at, room));
            if (length <= room) return length ? JSON.parse(engine.text(at, length)) : {};
            engine.reserve(length);
        }
    }
}

/** What JSON.stringify leaves out becomes null, so that every value has a text. */
const json = value => JSON.stringify(value) ?? 'null';

/** Whether a mark holds for a call. */
const says = (mark, args) => {
    const said = typeof mark === 'function' ? mark(...args) : mark ?? false;
    if (typeof said !== 'boolean') throw new TypeError('read and approve must return true or false');
    return said;
};

export const toolList = tools => Object.entries(tools).map(([name, tool]) => {
    const { run, preview, ...marks } = typeof tool === 'function' ? { run: tool } : tool ?? {};
    if (typeof run !== 'function') throw new TypeError(`the tool ${name} is not a function and has no run function`);
    if (preview !== undefined && typeof preview !== 'function') throw new TypeError(`the tool ${name} has a wrong preview`);
    for (const key in marks) if (!(key in MARKS) || !['boolean', 'function'].includes(typeof marks[key])) throw new TypeError(`the tool ${name} has a wrong ${key}`);
    return { name, run: (...args) => tool === run ? run(...args) : tool.run(...args), preview: (...args) => tool.preview?.(...args), marks };
});
/** The names and marks of tools, as the engine reads them. */
export const grants = (tools, plan = false) => tools.map(({ name, marks }) => ({
    name, read: marks.read === true, approve: marks.approve === true, plan, ask: Object.values(marks).some(mark => typeof mark === 'function'),
}));

export class Sandbox {
    #module;
    #intl;
    #limits = {};
    #flags = {};
    #saveBytes;
    #keepBytes;
    #engine;

    constructor({ module, intl, keepBytes = 64 * 2 ** 20, saveBytes = 16 * 2 ** 20, ...limits } = {}) {
        if (!(saveBytes >= 0)) throw new RangeError('saveBytes must be a positive number');
        this.#module = module;
        this.#intl = intl;
        this.#saveBytes = saveBytes;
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
        if (grown || engine?.runs.size >= MOST_RUNS) for (const run of engine.runs.values()) if (run.expired) run.evict();
        // Memory that a module took once never goes back, so an idle instance that has grown makes room for a new one.
        if (!engine || engine.broken || engine.runs.size >= MOST_RUNS || grown && !engine.runs.size) this.#engine = new Engine(this.#module, this.#intl);
        return this.#engine;
    }

    run(script, options = {}) { return this.#use(options, run => run.complete(script)); }

    /**
     * A dry run: reads are real, and writes only go into the list `writes`. A run from the `checkpoint` of the plan sends
     * the ones that you approve, and stops before any other.
     */
    plan(script, options = {}) { return this.#use(options, run => run.complete(script), true); }

    /** What a session needs. It has an instance of its own, because it can stay for long and its memory never shrinks. */
    parts() { return [new Engine(this.#module, this.#intl), this.#limits, this.#flags]; }

    names(script, { tools } = {}) { return this.#use({ tools }, run => run.read(script)); }

    async #use(options, work, plan) {
        // A tool can start another run. That one waits until the module has left the stack.
        if (this.#engine?.busy) await null;
        if (options.pausable) buildOf(this.#module);        // Refuses a module without a build before the script runs.
        // The memory of a run that can be saved must not hold anything of another run.
        const engine = options.pausable ? new Engine(this.#module, this.#intl) : this.#ready();
        return this.#finish(new Run(engine, this.#limits, this.#flags, options, plan, this.#saveBytes), work);
    }

    /** Go on with the `save` of a run that a tool paused. */
    async resume(save, { tools = {}, log, signal, timeoutMs, store, before, after, ...unknown } = {}) {
        for (const name in unknown) throw new TypeError(`unknown option ${name}`);
        const { state, ...image } = await unpack(buildOf(this.#module), save, this.#saveBytes);
        for (const { name } of state.tools) if (!Object.hasOwn(tools, name)) throw new TypeError(`the saved run needs the tool ${name}`);
        const engine = new Engine(this.#module, this.#intl);
        // The save leaves out what loading the second module puts into the memory.
        if (state.second) engine.second.load();
        engine.load(image, state.buffer);
        const options = { tools: Object.fromEntries(state.tools.map(({ name }) => [name, tools[name]])), log, signal, timeoutMs, store, before, after, now: state.now, pausable: true };
        return this.#finish(new Run(engine, state.limits, state.flags, options, state.plan, this.#saveBytes), run => run.resume(state));
    }

    async #finish(run, work) {
        try {
            return await work(run);
        } finally {
            run.release();
        }
    }

    /** The calls in the text of a checkpoint that need a decision. */
    pending(checkpoint) { return this.#ready().pending(checkpoint); }
}
