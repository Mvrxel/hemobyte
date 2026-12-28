// Runs scripts through the C API of hemobyte.wasm. The numbers below are the layouts of examples/c_host/src/abi.blood
// in 32-bit memory. node.js and worker.js only load the module.
import { start } from './late.js';

const CALL = 1, DONE = 2, FAILED = 3, WAITING = 4, PAUSED = 6;          // hbc_Kind
const SAVED = 1;                                                        // hbc_SaveStatus
const LATER = 0, RESOLVE = 3, FAIL = 5, STARTED = 6;                    // hbc_AnswerKind
const FIRST_CALL = 2 ** 31;                                             // The host's own call numbers start here.
const MOST_RUNS = 1000;                                                 // The module has room for 1,023 open runs.
const EVENT_BYTES = 40, PROFILE_BYTES = 120, CONTEXT_BYTES = 96, NAME_BYTES = 256;

// The place of each limit in hbc_Profile, in units of 8 bytes, with its default and its highest value.
const LIMITS = {
    maxCalls: [0, 1000, 1e6],
    pendingCalls: [1, 100, 65536],
    steps: [2, 20e6, 1e12],
    memoryBytes: [3, 32 * 2 ** 20, 2 ** 31],
    stackSlots: [4, 65536, 2 ** 20],
    nativeDepth: [5, 600, 600],                                         // More can overflow the stack of the engine around the module.
    dataNodes: [6, 1e6, 2 ** 24],
    dataBytes: [7, 4 * 2 ** 20, 2 ** 28],
    dataDepth: [8, 64, 64],
    sourceBytes: [10, 2 ** 20, 2 ** 24],
    jsonBytes: [12, 4 * 2 ** 20, 2 ** 28],
    checkpointBytes: [14, 8 * 2 ** 20, 2 ** 30],
};
// The place of each flag, in bytes, with its default.
const FLAGS = { exactIntegers: [72, false], codeFromStrings: [104, true], typescript: [105, false], webGlobals: [106, false], intl: [107, true] };
const FAILURES = {
    steps: 'step limit reached',
    memory: 'out of memory',
    call_limit: 'call limit reached',
    stalled: 'the script waits for a promise that nothing will settle',
    timeout: 'time limit reached',
    aborted: 'the host cancelled the run',
    host: 'a function of the host failed',
};
/** What a tool can say about its calls, with the bits that the engine takes for it. */
const MARKS = { read: 1, approve: 2 };
const [HEAD, TAIL] = ['export default async input => (await (async input => {\n', '\n})(input)) ?? null'];

const encoder = new TextEncoder(), decoder = new TextDecoder('utf-8', { ignoreBOM: true });

export class ToolError extends Error {
    name = 'ToolError';
}

/** A state that nothing can go on from. Nothing of its script has run. */
export class StateError extends Error {
    name = 'StateError';
    constructor(reason, message) {
        super(message);
        this.reason = reason;
    }
}

/** From a tool that has done nothing yet and has no answer. */
export class Pause extends Error {
    name = 'Pause';
}

class Result {
    [Symbol.toPrimitive]() { throw new TypeError('run returns { status, value }: check result.status and read result.value'); }
}

export class Done extends Result {
    status = 'done';
    constructor(value, unhandled) {
        super();
        this.value = value;
        this.unhandled = unhandled;
    }
}

export class Paused extends Result {
    status = 'paused';
    get value() { throw new Error('the run paused: there is no value yet'); }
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
    busy = 0;                   // Calls into the module or its state loaders on the stack.
    #count = 0;
    #room = 0;
    #data = 0;
    #seen;

    constructor(module, intl, extras) {
        const on = (id, call) => call(this.runs.get(id));
        const { exports, loadExtras } = start(module, {
            answer: (out, id, tool, at, length, read) => on(id, run => run.answer(out, tool, this.text(at, length), !!read)),
            write: (id, stream, at, length) => on(id, run => stream ? run.write(stream, this.text(at, length)) : run.replied(at >>> 0, length)),
            stop: id => on(id, run => run.stopped()) ? 1 : 0,
            pause: id => on(id, vm => vm.paused()) ? 1 : 0,
            mark: (id, tool, at, length) => on(id, run => run.mark(tool, this.text(at, length))),
            store: (id, at, length) => on(id, run => run.store(this.text(at, length))),
            call: (out, id, which, at, length, again, vm) => on(id, run => run.called(out, which, at >>> 0, length, again, vm)),
            now: id => on(id, run => run.now()),
            zoneOffset: (id, ms) => on(id, run => run.zoneOffset(ms)),
        }, intl, extras);
        this.exports = exports;
        this.loadExtras = loadExtras;
        this.call('__wasm_call_ctors');
        this.fixed = this.call('blood_alloc', EVENT_BYTES + PROFILE_BYTES + CONTEXT_BYTES + NAME_BYTES, 8) >>> 0;
        this.reserve(65536);
    }

    /** An exception in here leaves the memory in any state, so no run may go on. */
    call(name, ...args) {
        this.whole();
        this.busy++;
        try {
            return this.exports[name](...args);
        } catch (error) {
            this.broken = true;
            // The other runs wait for answers that nobody can record any more.
            for (const run of this.runs.values()) run.wake?.();
            throw new Error('the WebAssembly instance failed', { cause: error });
        } finally {
            this.busy--;
        }
    }

    whole() { if (this.broken) throw new Error('the WebAssembly instance of this run failed'); }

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

    /** The host must check these limits before starting a tool, too. */
    lower(limits, profile, [state, length]) {
        this.call('hb_resume_profile', this.names, state, length, profile);
        for (const name of ['pendingCalls', 'jsonBytes', 'sourceBytes']) limits[name] = Number(this.view().getBigUint64(this.names + 8 * LIMITS[name][0], true));
        return this.names;
    }

    /** Read a separate, one-event handle. A cell check must not consume the session's events. */
    check(source, limits, flags, names, session, reject = false) {
        this.loadExtras();
        const spans = session ? this.lend(source) : this.lend(HEAD + source + TAIL, JSON.stringify(names));
        if (spans[1] > limits.sourceBytes) throw new RangeError('the script is longer than sourceBytes');
        const handle = session ? this.call('hb_check_cell', session, ...spans)
            : this.call('hb_check', ...spans, this.profile(limits, flags));
        if (!handle) throw new TypeError('the engine refused the check');
        try {
            const { kind, name, data } = this.next(handle);
            if (kind === FAILED) throw new ScriptError(name, JSON.parse(data));
            const problems = JSON.parse(data);
            if (!session) for (const p of problems) p.line = Math.max(0, p.line - 1);
            const first = reject && problems.find(p => p.severity === 'error');
            if (first) throw Object.assign(new ScriptError('check', first.message, first.line, first.column), { problems });
            return problems;
        } finally {
            this.call('hb_release', handle);
        }
    }

    /** The next event of a run or a session. */
    next(handle, read = true) {
        const event = this.fixed, name = this.names;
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
    /** Where the module reads an hbc_RunContext or an hbc_VmHost. */
    get rest() { return this.fixed + EVENT_BYTES + PROFILE_BYTES; }
    /** Where it writes the name of an event. */
    get names() { return this.rest + CONTEXT_BYTES; }
    view() { return this.#look().view; }
    /** The whole memory, until the next call. */
    memory() { return this.#look().bytes; }
    text(at, length) { return decoder.decode(this.memory().subarray(at >>> 0, (at >>> 0) + length)); }

    /** The buffer of a memory is another one after it has grown. */
    #look() {
        const { buffer } = this.exports.memory;
        return this.#seen?.buffer === buffer ? this.#seen : this.#seen = { buffer, view: new DataView(buffer), bytes: new Uint8Array(buffer) };
    }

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
        this.memory().set(bytes, at);
        // Unlike run(), pending() is synchronous even inside a loader. Do not reuse its caller's buffer.
        let calls;
        if (this.busy) {
            const size = Number(this.call('hb_pending', at, bytes.length, 0, 0));
            const out = this.call('blood_alloc', size + 1, 8) >>> 0;
            this.call('hb_pending', at, bytes.length, out, size);
            calls = this.text(out, size);
            this.call('blood_free', out, size + 1);
        } else calls = this.copy('hb_pending', at, bytes.length);
        this.call('blood_free', at, bytes.length + 1);
        if (!calls) throw new TypeError('this is not a checkpoint that a run can start from');
        return JSON.parse(calls);
    }

    /** Write an hbc_Answer. */
    answer(out, kind, at = 0, length = 0) {
        const view = this.view();
        view.setUint32(out, kind, true);
        view.setUint32(out + 4, at, true);
        view.setBigUint64(out + 8, BigInt(length), true);
    }

    /** The bytes of an hbc_Saving, or its status if there are none. */
    saving(name, handle) {
        for (;;) {
            const [at, room] = this.reserve(0);
            this.call(name, this.fixed, handle, at, room);
            const status = this.view().getUint32(this.fixed, true), length = Number(this.view().getBigUint64(this.fixed + 8, true));
            if (status !== SAVED) return status;
            if (length <= room) return this.memory().slice(at, at + length);
            this.reserve(length);
        }
    }

    /** Copy strings and bytes next to each other. Returns the address and length of each. */
    lend(...texts) {
        const parts = texts.map(text => typeof text === 'string' ? encoder.encode(text) : text);
        // Even a length getter on the caller's Uint8Array must run before we borrow the buffer.
        const lengths = parts.map(part => Number(part.length));
        let [at] = this.reserve(lengths.reduce((sum, length) => sum + length, 0));
        const memory = this.memory();
        return parts.flatMap((part, i) => {
            memory.set(part, at);
            at += lengths[i];
            return [at - lengths[i], lengths[i]];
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
    #portable = new Set();      // Calls that can move to another process without an answer.
    #jobs = new Map();          // What to cancel if the host gives up for good.
    #aborted = false;           // Whether open jobs are cancelled, also one whose start finishes after the run.
    #closed = false;            // The host hears how the run ended, so nothing more goes to its store.
    #paused = false;            // Whether a tool threw a Pause.
    #late = false;              // Whether a tool did not start because the host had asked to suspend.
    #ended = false;             // A pause after Done has only a checkpoint, not a waiting script.
    #waking;                    // The state that this run goes on from.
    #arrived = [];
    #wake = () => {};
    #busy = {};                 // Promises while `store` and `after` work. A failed `after` must not keep answers out of the store.
    #torn = false;              // Whether the store has failed. What comes later would leave a hole in the record.
    #deadline;
    #record;                    // The text of the checkpoint, once the handle is gone.
    #plan;                      // Writes only go into the record, and no tool gets them.

    constructor(engine, limits, flags, tools, { input, log, signal, suspend, timeoutMs = 5000, now, seed, checkpoint = '', approve, answers, skip, store, before, after, ...unknown }, plan = false) {
        for (const name in unknown) throw new TypeError(`unknown option ${name}`);
        this.#tools = tools;
        if (!(timeoutMs >= 0)) throw new RangeError('timeoutMs must be a positive number');
        if (now !== undefined && !(Math.abs(now) <= 8.64e15)) throw new RangeError('now is not a time');
        for (const [name, hook] of Object.entries({ store, before, after })) if (hook !== undefined && typeof hook !== 'function') throw new TypeError(`${name} must be a function`);
        if (plan && store) throw new TypeError('a plan comes back as a whole and takes no store');
        this.#plan = plan;
        const decisions = JSON.stringify({ approve, answers, skip });
        if (decisions !== '{}' && !checkpoint) throw new TypeError('approve, answers and skip need the checkpoint that they are about');
        this.#engine = engine;
        this.#limits = limits;
        this.#flags = flags;
        this.#options = { input, log, signal, suspend, now, seed, checkpoint, decisions: decisions === '{}' ? '' : decisions, store, before, after };
        this.#deadline = performance.now() + timeoutMs;
        this.#id = engine.add(this);
    }

    async complete(script) {
        try {
            let failure;
            try {
                this.start(script);
                const result = await this.finish();
                if (result !== PAUSED) return result;
            } catch (error) {
                if (!(error instanceof ScriptError)) {
                    this.#retract();
                    throw error;
                }
                failure = error;
            }
            return await this.close(failure);
        } finally {
            // Answers can still be on their way into the store, even if the instance has failed.
            if (!this.#closed) await this.#drain();
        }
    }

    async #done(value) {
        this.#ended = true;
        const above = this.linesAbove;
        const unhandled = (this.#ask('hb_unhandled') ?? []).map(({ message, line, column, ...facts }) =>
            new ScriptError('script', message, Math.max(line - above, 0), line > above ? column : 0, facts));
        // A script can forget to await a call. Its tool still starts before the run ends well.
        while (this.#early.size) {
            if (this.#asked) return PAUSED;
            this.#engine.whole();
            if (!this.#arrived.length && !this.stopped()) await this.#arrival();
            if (this.stopped()) throw this.#stopped();
            for (const settled of this.#arrived.splice(0)) this.#reply(settled);
        }
        while (this.#working) await this.stored();
        if (this.#failure || this.#options.signal?.aborted) throw this.#stopped();
        // The script did not need these, but the next run has to make them.
        if (this.#late) return PAUSED;
        this.#closed = true;
        if (!this.#plan) return new Done(value, unhandled);
        this.#engine.whole();
        const checkpoint = this.#checkpoint();
        if (!checkpoint) throw new ScriptError('checkpoint_limit', 'the plan takes more than checkpointBytes');
        const writes = this.#engine.pending(checkpoint).filter(call => call.reason === 'approval');
        return { status: 'planned', writes, value, unhandled, checkpoint };
    }

    start(script) {
        const engine = this.#engine, { input, now = Date.now(), seed = Math.floor(Math.random() * 2 ** 53), checkpoint, decisions, store } = this.#options;
        this.#waking = typeof script !== 'string';
        const clock = BigInt(Math.trunc(now)), random = BigInt.asUintN(64, BigInt(seed));
        const run = this.#tools.some(tool => tool.idempotent || tool.start) ? crypto.randomUUID() : '';
        const spans = engine.lend(this.#waking ? script : this.wrap(script), json(input), JSON.stringify(grants(this.#tools, this.#plan)), checkpoint, decisions, run);
        if (this.#waking) engine.loadExtras(spans[0], spans[1], true);
        if (!this.#waking && spans[1] > this.#limits.sourceBytes) throw new RangeError('the script is longer than sourceBytes');
        if (spans[3] > this.#limits.jsonBytes) throw new RangeError('the input is longer than jsonBytes');

        const profile = engine.profile(this.#limits, this.#flags), context = engine.rest;
        const callbacks = [0, 1, 2, 3, 4].map(which => engine.call('hb_callback', which));
        const view = engine.view();
        view.setBigInt64(context, clock, true);
        view.setBigUint64(context + 8, random, true);
        view.setBigUint64(context + 16, 0n, true);
        callbacks.slice(0, 3).forEach((callback, i) => view.setUint32(context + 24 + 4 * i, callback, true));
        view.setUint32(context + 36, this.#id, true);
        view.setUint32(context + 40, callbacks[3], true);
        view.setUint32(context + 44, store ? callbacks[4] : 0, true);
        view.setUint32(context + 48, spans[6], true);
        view.setBigUint64(context + 56, BigInt(spans[7]), true);
        view.setUint32(context + 64, spans[8], true);
        view.setBigUint64(context + 72, BigInt(spans[9]), true);
        view.setUint32(context + 80, spans[10], true);
        view.setBigUint64(context + 88, BigInt(spans[11]), true);
        if (this.#waking) this.#limits = { ...this.#limits };
        this.#handle = this.#waking ? engine.call('hb_resume', ...spans.slice(0, 2), ...spans.slice(4, 6), engine.lower(this.#limits, profile, spans), context)
            : this.launch(...spans.slice(0, 6), profile, context);
        if (!this.#handle) throw new TypeError('the engine refused the names of the tools or the input');
    }

    check(script) {
        this.#engine.check(script, this.#limits, this.#flags, this.#tools.map(t => t.name), undefined, true);
    }

    /** Only read the script, for the names in it. */
    read(script) {
        this.#engine.loadExtras();
        const spans = this.#engine.lend(HEAD + script + TAIL, JSON.stringify(this.#tools.map(({ name }) => name)));
        if (spans[1] > this.#limits.sourceBytes) throw new RangeError('the script is longer than sourceBytes');
        this.#handle = this.#engine.call('hb_names', ...spans, this.#engine.profile(this.#limits, this.#flags));
        if (!this.#handle) throw new TypeError('the engine refused the names of the tools');
        return this.finish(true);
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
            this.#open--;
            this.#portable.delete(state.call);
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

    answer(out, tool, args, read) {
        const reply = (...answer) => this.#engine.answer(out, ...answer);
        // Without room for another promise the engine throws into the script, and the tool must not run.
        this.#late ||= this.#asked;
        if (this.stopped() || this.#asked || this.#open >= this.#limits.pendingCalls) return reply(LATER);
        const state = { started: false };
        try {
            const payload = JSON.parse(args), values = Array.isArray(payload) ? payload : payload.args;
            if (!Array.isArray(payload)) {
                state.request = payload;
                args = JSON.stringify(values);
            }
            const work = () => this.#work(this.#tools[tool], values, read, state, args);
            const busy = Object.values(this.#busy);
            const value = busy.length ? Promise.all(busy).then(work) : work();
            if (typeof value?.then !== 'function') return reply(RESOLVE, ...this.#lend(value));
            const call = this.#wait(value, read, state);
            if (state.request && !this.#tools[tool].start) this.#portable.add(call);
            reply(STARTED, 0, call);
        } catch (error) {
            if (error instanceof Pause) return reply(STARTED, 0, this.#wait(Promise.reject(error), read, state));
            const text = this.#explain(error, state);
            // If the tool has started, nobody knows whether it did its work. Then the call stays open and nothing more arrives.
            if (text === undefined) state.started ? reply(STARTED, 0, this.#begin(true)) : reply(LATER);
            else reply(FAIL, ...this.#engine.lend(text));
        }
    }

    /** A call of a tool between the two hooks of the host. A write of a plan gets a made-up answer instead. */
    #work(tool, args, read, state, text) {
        const { name, run, preview } = tool;
        const { before, after } = this.#options;
        if (this.#plan && !read) return preview?.(...args);
        // The hooks get arguments of their own, so that the tool always gets the ones in the record.
        const call = () => ({ tool: name, args: JSON.parse(text), read });
        const tell = answer => { if (after) this.#chain('after', () => after({ ...call(), ...answer })); };
        const go = () => {
            // Without the instance nobody could record the answer.
            if (state.over || this.#engine.broken) throw new Error('the run has ended');
            if (this.stopped()) throw new Pause();
            if (this.#asked) {
                this.#late = true;
                throw new Pause();
            }
            state.started = true;
            if (this.#early.delete(state)) this.#wake();
            let value;
            try {
                if (tool.start) value = this.#job(tool, state);
                else if (state.request) {
                    if ('job' in state.request) throw new TypeError(`${name} needs wait for its recorded job`);
                    value = tool.idempotent(state.request.key, ...args);
                } else value = run(...args);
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

    async #job(tool, state) {
        const request = state.request;
        // Even a synchronous start must return through the module before hb_job has a call number.
        const job = await ('job' in request ? request.job : tool.start(request.key, ...request.args));
        const cancel = () => tool.cancel?.(job);
        // If nobody can record the job any more, the next run calls start with the same key.
        const open = () => this.#handle && !this.#closed && !this.#engine.broken;
        if (open() && !('job' in request)) {
            if (!this.#engine.call('hb_job', this.#handle, state.call, ...this.#lend(job))) throw new TypeError('the engine refused the job');
            await this.stored();
        }
        if (this.#aborted) await Promise.allSettled([Promise.resolve().then(cancel)]);
        // Neither a late start nor its cancellation is an answer for `after`.
        if (this.#aborted || !open()) return new Promise(() => {});
        this.#jobs.set(state.call, cancel);
        this.#portable.add(state.call);
        this.#wake();
        // Leave the promise open. Even hb_unsend would say too much: start did run.
        if (this.stopped() || this.#asked) return new Promise(() => {});
        return tool.wait(job);
    }

    /** Keep a call open until the promise settles. Returns its number. */
    #wait(promise, read, state) {
        const call = state.call = this.#begin(read || this.#plan);
        if (!state.started) this.#early.add(state);
        const arrive = settled => {
            if (state.over) return;
            this.#arrived.push({ call, state, ...settled });
            this.#wake();
        };
        Promise.resolve(promise).then(value => arrive({ value }), error => arrive({ error, failed: true }));
        return call;
    }

    /** The number of a call that the script waits for. */
    #begin(read) {
        const call = FIRST_CALL + this.#calls++;
        this.#open++;
        if (!read) this.#writes.add(call);
        return call;
    }

    mark(tool, args) {
        try {
            const marks = this.#tools[tool];
            return Object.keys(MARKS).reduce((bits, key) => says(marks[key], JSON.parse(args)) ? bits | MARKS[key] : bits, 0);
        } catch (error) {
            this.#failure ??= { error };
            return 0;
        }
    }

    /** The host's store gets one text after the other, and a tool starts only after its call is stored. */
    store(text) {
        if (this.#torn) return;
        this.#chain('store', () => this.#options.store(text));
    }

    /** One call of a function of the host waits for the one before. */
    #chain(name, work) {
        const busy = this.#busy;
        const fail = error => {
            this.#failure ??= { error };
            this.#torn ||= name === 'store';
            this.#wake();
        };
        try {
            const value = busy[name] ? busy[name].then(work) : work();
            if (typeof value?.then !== 'function') return;
            const free = () => { if (busy[name] === done) delete busy[name]; };
            const done = Promise.resolve(value).then(free, error => {
                fail(error);
                free();
                throw error;
            });
            done.catch(() => {});
            busy[name] = done;
        } catch (error) {
            fail(error);
        }
    }

    write(stream, text) {
        try {
            this.#options.log?.(text.replace(/\n$/, ''), stream === 2 ? 'stderr' : 'stdout');
        } catch (error) {
            this.#failure ??= { error };
        }
    }

    stopped() {
        return this.#failure !== undefined || this.#options.signal?.aborted === true || this.expired;
    }

    get expired() { return performance.now() > this.#deadline; }

    /** What the script gets to know about an exception of the host's code. Nothing if the run ends with it. */
    #explain(error, state) {
        // Refusing a retry says nothing about the first request.
        if (error instanceof ToolError && (state?.started || !state?.request?.retry)) return String(error.message);
        this.#failure ??= { error };
    }

    /** The address and length of a tool's result as JSON. */
    #lend(value) {
        const span = this.#engine.lend(json(value));
        if (span[1] > this.#limits.jsonBytes) throw new RangeError('a tool returned more than jsonBytes');
        return span;
    }

    async finish(names = false) {
        for (;;) {
            // Before hb_next hands out calls that no tool will get.
            if (this.#failure) throw this.#stopped();
            // hb_next can send held calls, whose answers can replace the buffer for the result.
            // Look without taking a call. A pause has no text, so even this read takes it.
            let event;
            if (this.#options.checkpoint || this.#asked || this.stopped()) {
                const peek = this.#engine.next(this.#handle, false);
                if (peek.kind === CALL) event = { kind: WAITING };
                else if (peek.kind === PAUSED || peek.kind === WAITING) event = peek;
            }
            const { kind, name, data, line, column } = event ?? this.#engine.next(this.#handle);
            if (kind === DONE) return names ? JSON.parse(data) : this.#done(this.value(data, name));
            if (kind === PAUSED) return PAUSED;
            if (kind === FAILED) {
                if (name === 'cancelled') throw this.#stopped();
                const said = JSON.parse(data), { message, ...facts } = typeof said === 'string' ? { message: said } : said;
                // A mistake of the host. No script ran.
                if (name === 'checkpoint') throw new TypeError(message);
                if (name === 'state') throw new StateError(facts.reason, message);
                const above = this.linesAbove;
                throw Object.assign(new ScriptError(name, message, Math.max(line - above, 0), line > above ? column : 0, this.#details()), facts);
            }
            if (kind !== WAITING) throw new Error('the engine lost the run');
            if (!this.#arrived.length && !this.stopped()) {
                if (this.#asked) this.#retract();
                if (this.#asked ? this.#open === this.#portable.size : this.#paused && !this.#open) return PAUSED;
                await this.#arrival();
            }
            if (this.stopped()) {
                if (this.#failure || this.#options.signal?.aborted || !this.#handle) throw this.#stopped();
                this.#retract();
                // The next event says so, unless a cell has its value and waited only for calls that it does not need.
                this.#engine.call('hb_cancel', this.#handle);
                continue;
            }
            for (const settled of this.#arrived.splice(0)) this.#reply(settled);
        }
    }

    /** Even after the script stops, open writes can still tell us what became of them. */
    async close(error) {
        this.#retract();
        await this.#cancel();
        while (this.#writes.size > this.#portable.size && !this.expired && !this.#options.signal?.aborted) {
            this.#engine.whole();
            if (!this.#arrived.length) await this.#arrival();
            for (const settled of this.#arrived.splice(0)) this.#reply(settled);
        }
        const state = !error && !this.#ended && this.#handle && this.#state();
        await this.#drain();
        if (!error) {
            this.#engine.whole();
            if (this.#failure || this.#options.signal?.aborted) error = this.#stopped();
        }
        const checkpoint = this.#checkpoint();
        if (checkpoint === null || !checkpoint && !error && !this.#options.store) {
            error ??= new ScriptError('checkpoint_limit', 'the run cannot pause without a checkpoint');
            error.warning = 'No run can go on from this one: its calls and answers took more than checkpointBytes.';
        }
        const end = error ?? new Paused();
        if (checkpoint) {
            Object.defineProperty(end, 'checkpoint', { value: checkpoint });
            end.pending = this.#engine.pending(checkpoint);
        }
        if (error) throw error;
        if (state) Object.defineProperty(end, 'state', { value: state });
        return end;
    }

    /** Once the host has given up, each open job is cancelled, and only once. */
    async #cancel() {
        if (!this.#options.signal?.aborted) return;
        this.#aborted = true;
        const jobs = [...this.#jobs.values()];
        this.#jobs.clear();
        if (!jobs.length) return;
        const done = Promise.allSettled(jobs.map(async cancel => cancel()));
        const limit = Promise.withResolvers();
        const timer = setTimeout(limit.resolve, Math.min(this.#deadline - performance.now(), 2 ** 31 - 1));
        await Promise.race([done, limit.promise]);
        clearTimeout(timer);
    }

    /** The run in the middle of its script, if it is there. This can give lines to the store. */
    #state() {
        try { this.#engine.loadExtras(); } catch { return undefined; }
        const state = this.#engine.saving('hb_save_state', this.#handle);
        return typeof state === 'number' ? undefined : state;
    }

    /** Whether the host wants to go on later. No tool starts from then on. */
    get #asked() { return this.#options.suspend?.aborted === true; }

    /** The text for the next run. Empty if the host has it, and null if it got too long. */
    #checkpoint() {
        const text = this.#text();
        return text && JSON.parse(text.slice(0, text.indexOf('\n'))).lost ? null : text;
    }

    /** What `store` or `after` still does. */
    get #working() { return Object.values(this.#busy)[0]; }

    /** Resolves when they are done. A start() can add a line before the caller goes on, so an end has to look again. */
    async stored() { while (this.#working) await this.#working.catch(() => {}); }

    /** The host can still give up while its store works. Close before another job can add a line. */
    async #drain() {
        do {
            await this.stored();
            await this.#cancel();
        } while (this.#working);
        this.#closed = true;
    }

    /** Another run has broken the instance. */
    wake() { this.#wake(); }

    #stopped() {
        const { signal } = this.#options;
        if (this.#failure) return new ScriptError('host', '', 0, 0, { cause: this.#failure.error });
        if (signal?.aborted) return new ScriptError('aborted', '', 0, 0, { cause: signal.reason });
        return new ScriptError('timeout');
    }

    /** Resolves when a tool has settled or the run has to stop. */
    async #arrival() {
        const { signal, suspend } = this.#options;
        const wake = Promise.withResolvers();
        this.#wake = wake.resolve;
        // A clock may stand still while a script runs, but not while it waits. One more millisecond, because timers can be early.
        const timer = setTimeout(wake.resolve, Math.min(this.#deadline - performance.now() + 1, 2 ** 31 - 1));
        signal?.addEventListener('abort', wake.resolve);
        suspend?.addEventListener('abort', wake.resolve);
        try {
            await wake.promise;
        } finally {
            clearTimeout(timer);
            signal?.removeEventListener('abort', wake.resolve);
            suspend?.removeEventListener('abort', wake.resolve);
        }
    }

    #reply({ call, state, value, error, failed }) {
        this.#open--;
        this.#portable.delete(call);
        this.#writes.delete(call);
        this.#early.delete(state);
        if (error instanceof Pause) {
            this.#paused = true;
            if (!this.#jobs.has(call)) this.#engine.call('hb_unsend', this.#handle, call);
            return;
        }
        this.#jobs.delete(call);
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
        const text = this.#explain(error, state);
        if (text !== undefined) this.#engine.call('hb_fail', this.#handle, call, ...this.#engine.lend(text));
        else if (!state.started) this.#engine.call('hb_unsend', this.#handle, call);
    }

    /** The kind of the error and the suggestions of a run that failed. */
    #details() { return this.#ask('hb_failure') ?? {}; }

    /** What such a function says about this run as JSON, if it says anything. */
    #ask(name) {
        const engine = this.#engine;
        for (;;) {
            const [at, room] = engine.reserve(0), length = Number(engine.call(name, this.#handle, at, room));
            if (length <= room) return length ? JSON.parse(engine.text(at, length)) : undefined;
            engine.reserve(length);
        }
    }
}

/** What JSON.stringify leaves out becomes null, so that every value has a text. */
const json = value => JSON.stringify(value) ?? 'null';

/** Whether a mark holds for a call. */
const says = (mark, args) => {
    const said = typeof mark === 'function' ? mark(...args) : mark ?? false;
    if (typeof said !== 'boolean') throw new TypeError('readWhen and approve must return true or false');
    return said;
};

function toolList(tools) {
    if (!tools || typeof tools !== 'object' || Array.isArray(tools)) throw new TypeError('tools must be an object; use {} for no tools');
    return Object.freeze(Object.entries(tools).map(([name, tool]) => {
        if (typeof tool === 'function') return Object.freeze({ name, run: tool });
        const { read, write, readWhen, idempotent, start, wait, cancel, approve, preview, ...unknown } = tool ?? {};
        const wrong = key => new TypeError(`the tool ${name} has ${key}; use { read: fn }, { write: fn, readWhen? }, { idempotent: fn } or { start, wait, cancel? }`);
        for (const key in unknown) throw wrong(`an unknown key ${key}`);
        if ([read, write, idempotent, start].filter(f => f !== undefined).length !== 1 || typeof (read ?? write ?? idempotent ?? start) !== 'function') throw wrong('no single tool function');
        if (readWhen !== undefined && (!write || typeof readWhen !== 'function')) throw wrong('an invalid readWhen');
        if (start ? typeof wait !== 'function' || cancel !== undefined && typeof cancel !== 'function' : wait !== undefined || cancel !== undefined) throw wrong('an invalid job');
        if (approve !== undefined && typeof approve !== 'boolean' && typeof approve !== 'function') throw wrong('an invalid approve');
        if (preview !== undefined && typeof preview !== 'function') throw wrong('an invalid preview');
        return Object.freeze({ name, run: (read ?? write)?.bind(tool), preview: preview?.bind(tool),
            read: read ? true : readWhen?.bind(tool), approve: typeof approve === 'function' ? approve.bind(tool) : approve,
            idempotent: idempotent?.bind(tool), start: start?.bind(tool), wait: wait?.bind(tool), cancel: cancel?.bind(tool) });
    }));
}

export function checkCheckpoint(checkpoint, required) {
    if (!required) return '';
    if (typeof checkpoint !== 'string' || !checkpoint) throw new TypeError('checkpoint must be a nonempty string: a missing record could repeat writes');
    return checkpoint;
}

/** The names and marks of tools, as the engine reads them. */
export const grants = (tools, plan = false) => tools.map(({ name, read, approve, idempotent, start }) => ({
    name, read: read === true, keyed: !!(idempotent || start), approve: approve === true, plan, ask: typeof read === 'function' || typeof approve === 'function',
}));

/** The limits and flags of these names, from the options or by default. */
export function settings(options, limits = Object.keys(LIMITS), flags = Object.keys(FLAGS)) {
    for (const name in options) if (!limits.includes(name) && !flags.includes(name)) throw new TypeError(`unknown option ${name}`);
    return [Object.fromEntries(limits.map(name => {
        const [, standard, most] = LIMITS[name], value = options[name] ?? standard;
        if (!Number.isSafeInteger(value) || value < 0 || value > most) throw new RangeError(`${name} must be an integer from 0 to ${most}`);
        return [name, value];
    })), Object.fromEntries(flags.map(name => {
        const { [name]: value = FLAGS[name][1] } = options;
        if (typeof value !== 'boolean') throw new TypeError(`${name} must be true or false`);
        return [name, value];
    }))];
}

export let toolsFor;

export class Sandbox {
    #module;
    #intl;
    #extras;
    #limits;
    #flags;
    #keepBytes;
    #engine;
    #tools;

    static { toolsFor = (box, options, tools) => 'tools' in options ? toolList(tools) : box.#tools; }

    constructor(options = {}) {
        const { module, intl, extras, tools, keepBytes = 64 * 2 ** 20, ...limits } = options;
        this.#tools = toolList('tools' in options ? tools : {});
        this.#module = module;
        this.#intl = intl;
        this.#extras = extras;
        this.#keepBytes = keepBytes;
        [this.#limits, this.#flags] = settings({ ...limits, intl: intl !== false });
    }

    /** The instance for the next run. The runs in an older one keep it until they end. */
    #ready() {
        // A synchronous pending() inside a loader must not evict the run on the stack.
        if (this.#engine?.busy) return this.#engine;
        const engine = this.#engine, grown = engine?.size > this.#keepBytes;
        // The code of a cancelled request never goes on in a Worker, so other runs have to end what it left.
        if (grown || engine?.runs.size >= MOST_RUNS) for (const run of engine.runs.values()) if (run.expired) run.evict();
        // Memory that a module took once never goes back, so an idle instance that has grown makes room for a new one.
        if (!engine || engine.broken || engine.runs.size >= MOST_RUNS || grown && !engine.runs.size) this.#engine = new Engine(this.#module, this.#intl, this.#extras);
        return this.#engine;
    }

    run(script, options = {}) { return this.#use(script, options, 'run'); }

    /** Goes on in the middle of a paused script. */
    resume(state, options = {}) { return this.#use(state, options, 'resume'); }

    /**
     * A dry run: reads are real, and writes only go into the list `writes`. A run from the `checkpoint` of the plan sends
     * the ones that you approve, and stops before any other.
     */
    plan(script, options = {}) { return this.#use(script, options, 'plan'); }

    /** What a session needs. It has an instance of its own, because it can stay for long and its memory never shrinks. */
    parts() { return [new Engine(this.#module, this.#intl, this.#extras), this.#limits, this.#flags]; }

    names(script, options = {}) { return this.#use(script, options, 'names'); }

    async check(script, options = {}) {
        // A check only needs names. It must not run getters on the tools.
        const names = 'tools' in options ? Object.keys(options.tools) : this.#tools.map(t => t.name);
        if (this.#engine?.busy) await null;
        return this.#ready().check(script, this.#limits, this.#flags, names);
    }

    async #use(script, options, mode) {
        const { checkpoint, tools, check, ...rest } = options;
        rest.checkpoint = checkCheckpoint(checkpoint, mode === 'resume' || 'checkpoint' in options);
        if (mode === 'resume') {
            for (const name of ['input', 'seed', 'skip', 'check']) if (name in options) throw new TypeError(`${name} is for a run from the top`);
            if (!(script instanceof Uint8Array)) throw new TypeError('state must be the Uint8Array that a run gave');
        } else if (mode !== 'run' && check !== undefined) throw new TypeError('unknown option check');
        const list = toolsFor(this, options, tools);
        // A tool can start another run. That one waits until the module has left the stack.
        if (this.#engine?.busy) await null;
        const run = new Run(this.#ready(), this.#limits, this.#flags, list, rest, mode === 'plan');
        try {
            if (mode === 'names') return await run.read(script);
            if (mode !== 'resume') script = String(script);
            if (check) run.check(script);
            return await run.complete(script);
        } finally {
            run.release();
        }
    }

    /** The calls in the text of a checkpoint that need a decision. */
    pending(checkpoint) { return this.#ready().pending(checkpoint); }
}
