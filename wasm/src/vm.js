// One VM in an instance of its own: evaluate, call, and functions of the host. examples/c_host/src/vm.blood is its other
// side, and wire.blood next to it has the format of all values.
import { Engine, StateError, settings } from './sandbox.js';

const LATER = 0, RETURN = 1, THROW = 2, STARTED = 6;                    // hbc_AnswerKind
const VALUE = 0, THROWN = 1, STOPPED = 2, BUSY = 3, PARKED = 4;         // hbc_VmStatus
const [EVAL, GET, SET, CALL, NEW, FUNCTION, JOBS, FREE, JSON_TEXT, BYTES, PROMISE, COLLECT, GLOBAL, DEFER, SETTLE, KEEP, REDEFER, UNHANDLED, GO, GIVE_UP, MAY_WAIT,
    EVAL_CELL, DROP_CELL, CELL, CELLS, VARIABLES, VARIABLE, REACHES, TAKE_OUT, PUT_BACK, HOLDS, ERROR_INFO] = Array(32).keys();
const NAMES = { [EVAL]: 'eval', [EVAL_CELL]: 'evalCell', [GET]: 'get', [SET]: 'set', [CALL]: 'call', [NEW]: 'construct', [JOBS]: 'runJobs', [SETTLE]: 'settle',
    [TAKE_OUT]: 'takeOut', [PUT_BACK]: 'putBack' };
const WAIT = Symbol('wait'), ANSWER = 0xffffffff;
const [W_UNDEFINED, W_NULL, W_FALSE, W_TRUE, W_NUMBER, W_TEXT, W_UNITS, W_BIGINT, W_BYTES, W_JSON, W_REF, W_ERROR] = Array(12).keys();
const TYPES = ['object', 'symbol', 'function', 'array', 'promise'];
const STATES = [undefined, 'pending', 'fulfilled', 'rejected'];
const LIMITS = ['steps', 'memoryBytes', 'stackSlots', 'nativeDepth'], FLAGS = ['codeFromStrings', 'typescript', 'webGlobals', 'intl'];
const MOST_JOBS = 2 ** 32 - 1;
const UNPORTABLE = 8;                                                   // hbc_SaveStatus
const REFUSED = {                                                       // hbc_LoadStatus from 1 on
    damaged: 'this is not a state that a VM gave, or it is damaged',
    engine: 'another version of hemobyte saved this state',
    limits: 'the VM needs more memory or Intl, or is not an idle template with these flags',
};
const STATE = Symbol('state');

const encoder = new TextEncoder(), decoder = new TextDecoder('utf-8', { ignoreBOM: true });

/** The script threw. `name`, `message` and `stack` are what the script sees, and `value` is what it threw. */
export class GuestError extends Error {
    constructor(value, name, message, stack) {
        super(message ?? (value instanceof Ref ? 'the script threw an object' : String(value)));
        this.name = name ?? 'Error';
        this.stack = `${this.name}${this.message && `: ${this.message}`}\n${stack ?? ''}`.trimEnd();
        Object.defineProperty(this, 'value', { value });
    }
}

/** The script had to stop: `interrupt` said so, its steps ran out, or it used a feature that the engine lacks. */
export class StopError extends Error {
    name = 'StopError';
}

let perform, handleOf;

/** An object, function or symbol that stays in the VM until `free`, or until the VM is gone. */
export class Ref {
    #vm;
    #handle;

    constructor(vm, handle, type) {
        this.#vm = vm;
        this.#handle = handle;
        this.type = type;
    }

    static {
        handleOf = (ref, vm) => {
            if (ref.#vm !== vm) throw new TypeError('this value belongs to another VM');
            return ref.#handle;
        };
    }

    get(key) { return perform(this.#vm, GET, this.#handle, [key])[0]; }
    set(key, value) { perform(this.#vm, SET, this.#handle, [key, value]); }
    call(self, ...args) { return perform(this.#vm, CALL, this.#handle, [self, ...args])[0]; }
    construct(...args) { return perform(this.#vm, NEW, this.#handle, args)[0]; }
    /** A copy as JSON has it. Runs no code of the script. */
    json() { return JSON.parse(perform(this.#vm, JSON_TEXT, this.#handle)[0]); }
    /** A copy of the bytes in an ArrayBuffer, a typed array or a DataView. */
    bytes() { return perform(this.#vm, BYTES, this.#handle)[0]; }
    errorInfo() {
        const [name, message, stack] = perform(this.#vm, ERROR_INFO, this.#handle);
        return { name, message, stack };
    }
    /** What became of a promise. Nothing for any other value. */
    outcome() {
        const [state, value] = perform(this.#vm, PROMISE, this.#handle);
        return state ? { state: STATES[state], value } : undefined;
    }
    free() { perform(this.#vm, FREE, this.#handle); }
    [Symbol.dispose ?? Symbol('dispose')]() { this.free(); }
}

export class Vm {
    #engine;
    #id;
    #handle;
    #again;                     // During a function of the host, what does the work of hb_vm_do.
    #reply;
    #waiting;
    #answer;
    #functions = [];
    #names = [];                // Of these functions.
    #host;
    #end;                       // What ends every script that runs now: a StopError, or an exception of the host's code.

    constructor({ module, intl, extras, seed, now = Date.now, timeZone = 'UTC', interrupt, pause, log, [STATE]: state, ...options } = {}) {
        for (const [name, hook] of Object.entries({ now, interrupt, pause, log })) if (hook !== undefined && typeof hook !== 'function') throw new TypeError(`${name} must be a function`);
        const [limits, flags] = settings({ steps: 1e12, ...options, intl: intl !== false }, LIMITS, FLAGS);
        const engine = this.#engine = new Engine(module, intl, extras);
        this.#host = { now, zoneOffset: offsets(timeZone) };
        this.#id = engine.add(this);
        const profile = engine.profile(limits, flags), host = engine.rest;
        const [write, stop, call, clock, offset, ask, failed] = [1, 2, 5, 6, 7, 8, 9].map(which => engine.call('hb_callback', which));
        const zone = engine.call('blood_alloc', timeZone.length, 1) >>> 0, view = engine.view();
        encoder.encodeInto(timeZone, engine.memory().subarray(zone));
        [call, write, stop, clock, offset, this.#id].forEach((word, i) => view.setUint32(host + 4 * i, word, true));
        const fresh = seed !== undefined;
        if (!fresh) seed = Math.floor(Math.random() * 2 ** 53);
        view.setBigUint64(host + 24, BigInt.asUintN(64, BigInt(seed)), true);
        view.setUint32(host + 32, zone, true);
        view.setBigUint64(host + 40, BigInt(timeZone.length), true);
        view.setUint32(host + 48, pause ? ask : 0, true);
        view.setUint32(host + 52, failed, true);
        view.setUint8(host + 56, state && fresh ? 1 : 0);
        if (state) this.#handle = this.#load(state, profile, host);
        else this.#handle = engine.call('hb_vm_new', profile, host);
        if (!this.#handle) throw new Error('the engine could not start a VM');
        let global;
        try {
            global = this.#do(GLOBAL)[0];
        } catch (error) {
            // GLOBAL runs no script. Only retaining the wrapper's handle can throw.
            if (state && error instanceof GuestError) throw new StateError('limits', REFUSED.limits);
            throw error;
        }
        this.global = global;
        // New VMs start the clock here. A template starts it on the first script or call.
        if (!state) this.eval(log ? '' : 'delete globalThis.console; delete globalThis.print');
        else if (!fresh) this.#waiting = this.#do(MAY_WAIT)[1];
        Object.assign(this.#host, { interrupt, pause, log });
    }

    static { perform = (vm, ...args) => vm.#do(...args); }

    /** Runs a script and returns its completion value, as an indirect `eval` would. */
    eval(source, name = 'script.js') { return this.#do(EVAL, 0n, [source, name], true)[0]; }

    evalCell(source, options = {}) {
        this.#checkWaiting(EVAL_CELL);
        if (this.#engine?.busy) throw new Error('this operation cannot run in a host function');
        const { name = 'cell.js', bindings = {} } = options;
        const [cell, promise] = this.#do(EVAL_CELL, 0n, [source, name, ...Object.entries(bindings).flat()], true);
        return { cell, promise };
    }

    get currentCell() { return this.#do(CELL)[0]; }
    get cells() { return this.#do(CELLS); }
    variables() {
        const values = this.#do(VARIABLES), variables = [];
        for (let i = 0; i < values.length; i += 4) {
            const item = { name: values[i], length: values[i + 1], out: values[i + 2] };
            if (values[i + 3]) item.global = true;
            variables.push(item);
        }
        return variables;
    }
    variable(name, global = false) { return this.#do(VARIABLE, global ? 1n : 0n, [name])[0]; }
    reaches(source) {
        const names = this.#do(REACHES, 0n, source === undefined ? [] : [source], true);
        return names[0] === true ? true : names;
    }
    takeOut(name, value, global = false) { return this.#do(TAKE_OUT, global ? 1n : 0n, [name, value])[0]; }
    putBack(name, value, global = false) { return this.#do(PUT_BACK, global ? 1n : 0n, [name, value])[0]; }
    holds(refs) { return this.#do(HOLDS, 0n, Array.from(refs, ref => { handleOf(ref, this); return ref; })); }

    dropCell(cell) {
        if (this.#engine?.busy) throw new Error('this operation cannot run in a host function');
        if (!Number.isInteger(cell) || cell < 1 || cell > 255) return;
        const waiting = this.#waiting && this.currentCell === cell;
        this.#do(DROP_CELL, BigInt(cell));
        if (waiting) this.#waiting = undefined;
    }

    get mayWait() { return !!this.#again && this.#do(MAY_WAIT)[0]; }
    get waiting() { return this.#waiting; }
    wait() {
        if (!this.#again) throw new TypeError('return wait() from a host function');
        return WAIT;
    }

    goOn(answer) {
        if (!this.#waiting) throw new Error('no script is waiting');
        if (this.#engine.busy) throw new Error('the VM is still running a script');
        if (this.#waiting === 'answer' ? typeof answer !== 'function' : answer !== undefined) {
            throw new TypeError(this.#waiting === 'answer' ? 'goOn needs an answer function' : 'a pause takes no answer');
        }
        this.#engine.loadExtras();
        this.#waiting = undefined;
        this.#answer = answer;
        try { return this.#do(GO, BigInt(ANSWER))[0]; }
        finally { this.#answer = undefined; }
    }

    giveUp() {
        if (this.#waiting && this.#engine.busy) throw new Error('the VM is still running a script');
        if (this.#waiting) this.#do(GIVE_UP);
        this.#waiting = undefined;
    }

    /**
     * A function that runs `call` while the script waits. It can call back into the VM. What it throws, the script can catch.
     * It stays with the VM until the VM is gone.
     */
    hostFunction(name, call) {
        if (typeof call !== 'function') throw new TypeError('call must be a function');
        this.#names.push(String(name));
        return this.#do(FUNCTION, BigInt(this.#functions.push(call) - 1), [String(name)], true)[0];
    }

    /**
     * A promise for the script, and the two functions that settle it. What waits for it runs with the next jobs. With a
     * promise that `deferred` made before the VM was saved, new functions for that one. The first use of any of them counts.
     */
    deferred(old) {
        const again = old !== undefined, [made, own] = again ? this.#do(REDEFER, handleOf(old, this)) : this.#do(DEFER), promise = again ? old : made, handle = handleOf(own, this);
        if (again) made.free();
        const receipt = { accepted: false };
        let busy = false;
        const settle = ok => value => {
            if (busy || receipt.accepted) return;
            busy = true;                // A `then` that the engine looks up can already come back here.
            try {
                this.#do(SETTLE, handle, [ok, value], false, receipt);
                own.free();
            } finally { busy = false; }
        };
        return { promise, resolve: settle(true), reject: settle(false) };
    }

    /** The whole VM as bytes, which goes on unchanged. `refs` names the values that `load` gives back. */
    save(refs = {}) {
        if (!this.#engine) throw new Error('the VM is closed');
        if (this.#engine.busy) throw new Error('the VM is still running a script');
        const kept = Object.entries(refs).map(([name, ref]) => [name, String(handleOf(ref, this)), ref.type]);
        this.#engine.loadExtras();
        const state = this.#engine.saving('hb_vm_save', this.#handle);
        if (typeof state === 'number') throw new Error(state === UNPORTABLE ? 'the VM shares memory with another thread' : 'the VM cannot be saved');
        const head = encoder.encode(JSON.stringify({ names: this.#names, kept })), bytes = new Uint8Array(8 + head.length + state.length);
        new Uint32Array(bytes.buffer, 0, 2).set([head.length, checksum(head)]);
        bytes.set(head, 8);
        bytes.set(state, 8 + head.length);
        return bytes;
    }

    /**
     * Goes on with a VM that `save` wrote, also in another process, and returns it with its `refs`. The options are those of a
     * new one. `functions` gets the name of each function that `hostFunction` made, in the same order, and returns its `call`.
     */
    static load(bytes, { functions = () => () => { throw new Error('this function is gone') }, ...options } = {}) {
        const damaged = () => new StateError('damaged', REFUSED.damaged);
        if (!(bytes instanceof Uint8Array)) throw new TypeError('the state of a VM is a Uint8Array');
        const copy = Uint8Array.from(bytes);        // The slice of a Buffer shares its memory.
        if (copy.length < 8) throw damaged();
        const [size, sum] = new Uint32Array(copy.buffer, 0, 2), head = copy.subarray(8, 8 + size);
        if (head.length !== size || checksum(head) !== sum) throw damaged();
        const { names, kept } = JSON.parse(decoder.decode(head));
        const vm = new this({ ...options, [STATE]: copy.subarray(8 + size) });
        vm.#names = names;
        vm.#functions = names.map((name, i) => functions(name, i));
        const refs = kept.map(([name, handle, type]) => [name, new Ref(vm, BigInt(handle), type)]);
        vm.#do(KEEP, 0n, [vm.global, ...refs.map(([, ref]) => ref)]);
        return { vm, refs: Object.fromEntries(refs) };
    }

    #load(state, profile, host) {
        const engine = this.#engine, at = engine.call('blood_alloc', state.length, 8) >>> 0;
        engine.memory().set(state, at);
        engine.loadExtras(at, state.length);
        engine.call('hb_vm_load', engine.fixed, at, state.length, profile, host);
        engine.call('blood_free', at, state.length);
        const reason = Object.keys(REFUSED)[engine.view().getUint32(engine.fixed, true) - 1];
        if (reason) throw new StateError(reason, REFUSED[reason]);
        return engine.view().getBigUint64(engine.fixed + 8, true);
    }

    /** Runs up to `most` jobs of promises. Returns whether there are more. What a job throws goes nowhere. */
    runJobs(most = MOST_JOBS) {
        if (this.#again) throw new Error('jobs cannot run while a script waits for the host');
        return this.#do(JOBS, most)[0];
    }

    /** Takes up to 100 unhandled rejection reasons, oldest first, without running jobs. */
    unhandled() {
        const values = this.#do(UNHANDLED), rejections = [];
        for (let i = 0; i < values.length; i += 2) rejections.push({ reason: values[i + 1], cell: values[i] });
        return rejections;
    }

    /** Collects garbage and returns how many bytes the values of the VM take. */
    collect() { return this.#do(COLLECT)[0]; }

    /** Lets go of the VM with its memory. */
    free() {
        if (this.#engine?.busy) throw new Error('the VM is still running a script');
        this.#engine = undefined;
        this.#waiting = undefined;
    }
    [Symbol.dispose ?? Symbol('dispose')]() { this.free(); }

    #checkWaiting(op, started = false) {
        if (!this.#waiting || this.#again || !NAMES[op]) return;
        if (!started && this.#waiting === 'answer' && (op === JOBS || op === SETTLE)) return;
        throw new Error(`${NAMES[op]}: the script stands still: goOn or giveUp first`);
    }

    #do(op, id = 0n, values = [], texts = false, receipt) {
        this.#checkWaiting(op);
        const engine = this.#engine;
        if (!engine) throw new Error('the VM is closed');
        const again = this.#again;
        // Only a host function has consumed the outer arguments and can lend the buffer again.
        // Polls and loaders can still ask for currentCell, which sends no arguments.
        if (engine.busy && values.length && !again) throw new Error('the VM is busy');
        // A function of the host cannot hide from the script around it that it has to stop.
        if (again && this.#end) throw this.#end.error;
        // The six variable operations have their own entry points in extras. Load before borrowing the buffer.
        if (op >= VARIABLES && op <= HOLDS) engine.loadExtras();
        const waiting = this.#waiting;
        if (op === JOBS) id = BigInt(Math.min(id, MOST_JOBS));
        const [at, length] = this.#write(values, texts);
        // Converting an argument could itself have started a waiting script.
        if (waiting !== this.#waiting) this.#checkWaiting(op, true);
        let status;
        if (again) {
            this.#again = undefined;
            try { status = engine.call('hb_again', ...again, op, id, at, BigInt(length)); }
            finally { this.#again = again; }
        } else status = engine.call('hb_vm_do', this.#handle, op, id, at, length);
        const result = this.#reply;
        if (status === STOPPED && result[1] === false) {
            if (op === GO) this.#waiting = 'answer';
            const error = this.#end?.error ?? new StopError(result[0]);
            this.#end = undefined;
            throw error;
        }
        if (receipt) receipt.accepted = status === VALUE || status === STOPPED;
        if (status === STOPPED) this.#end ??= { error: new StopError(result[0]) };
        const end = this.#end;
        if (end) {
            // The caller gets the host error instead of this reply. FREE runs no script.
            this.#end = undefined;
            try {
                if (receipt?.accepted) this.#do(FREE, id);
                if (status === PARKED) this.#do(GIVE_UP);
                // A stopped job also ends a waiting call of the same cell, but not one of another cell.
                if (!again && waiting && (op === JOBS || op === SETTLE)) this.#waiting = this.#do(MAY_WAIT)[1];
                if (status !== BUSY) for (const value of result) if (value instanceof Ref) this.#do(FREE, handleOf(value, this));
            } finally {
                if (again) this.#end = end;
                throw end.error;
            }
        }
        if (status === BUSY) throw new Error('the VM is busy');
        if (status === PARKED) {
            this.#waiting = result[0];
            return result.slice(1);
        }
        if (status === THROWN) throw new GuestError(...result);
        return result;
    }

    // The module calls these while it runs, so nothing may escape from them.

    replied(at, length) { this.#reply = this.#read(at, length); }

    called(out, which, at, length, again, vm) {
        if (this.#end) return this.#engine.answer(out, LATER);
        const answer = (which >>> 0) === ANSWER;
        const engine = this.#engine, outer = this.#again, call = answer ? this.#answer : this.#functions[which];
        this.#again = [again, vm];
        let kind = RETURN, value;
        try {
            const reply = call(...this.#read(at, length));
            if (reply === WAIT && answer) throw new TypeError('an answer cannot wait');
            if (reply === WAIT) { kind = STARTED; value = []; }
            else value = this.#write([reply]);
        } catch (error) {
            if (engine.broken) this.#end ??= { error };
            kind = THROW;
            if (!this.#end) value = this.#thrown(error);
        } finally {
            this.#again = outer;
        }
        if (this.#end) engine.answer(out, LATER);
        else engine.answer(out, kind, ...value);
    }

    #thrown(error) {
        try {
            return this.#write([error instanceof GuestError ? error.value : error]);
        } catch {
            return this.#write([new TypeError('the host threw a value that cannot go into the VM')]);
        }
    }

    write(stream, text) { this.#try(() => this.#host.log?.(text.replace(/\n$/, ''), stream === 2 ? 'stderr' : 'stdout')); }
    stopped() { return this.#try(() => this.#host.interrupt?.() === true, true) ?? true; }
    paused() { return this.#try(() => this.#host.pause?.() === true) ?? true; }
    zoneOffset(ms) { return this.#try(() => this.#host.zoneOffset(ms)) ?? 0; }
    now() { return this.#try(() => +this.#host.now()) ?? 0; }

    #try(work, interrupt = false) {
        if (this.#end) return;
        try {
            return work();
        } catch (error) {
            this.#end = { error };
            if (!interrupt) this.#engine.call('hb_callback_failed');
        }
    }

    /** Source and names stand without a tag. After source and name come pairs of binding name and value. */
    #write(values, texts = false) {
        // This can run code of the host, which may use the VM. The rest cannot.
        let most = 0;
        const parts = values.map((value, i) => {
            const text = texts && (i === 1 || i % 2 === 0);
            if (text) value = String(value);
            const part = text ? new Text(value.isWellFormed() ? value : wtf8(value), null) : this.#part(value);
            most += part instanceof Text ? 5 + part.most : 16;
            return part;
        });
        const [start] = this.#engine.reserve(most), memory = this.#engine.memory(), view = this.#engine.view();
        let at = start;
        for (const part of parts) {
            if (part instanceof Text) {
                if (part.tag !== null) memory[at++] = part.tag;
                const size = part.write(memory, at + 4);
                view.setUint32(at, part.tag === W_UNITS ? size / 2 : size, true);
                at += 4 + size;
            } else if (typeof part === 'number') {
                memory[at] = W_NUMBER;
                view.setFloat64(at + 1, part, true);
                at += 9;
            } else if (typeof part === 'bigint') {
                memory[at] = W_REF;
                view.setBigUint64(at + 1, part, true);
                at += 9;
            } else memory[at++] = part === undefined ? W_UNDEFINED : part === null ? W_NULL : part ? W_TRUE : W_FALSE;
        }
        return [start, at - start];
    }

    /** A value as #write takes it. The handle of a Ref is a BigInt. */
    #part(value) {
        switch (typeof value) {
            case 'undefined': case 'boolean': case 'number': return value;
            case 'string': return value.isWellFormed() ? new Text(value) : new Text(Uint16Array.from({ length: value.length }, (_, i) => value.charCodeAt(i)), W_UNITS);
            case 'bigint': return new Text(String(value), W_BIGINT);
            case 'object':
                if (value === null) return value;
                if (value instanceof Ref) return handleOf(value, this);
                if (value instanceof Uint8Array) return new Text(value, W_BYTES);
                if (isPromise(value)) throw new TypeError('a promise of the host cannot go into the VM: use deferred');
                if (value instanceof Error) return new Text(JSON.stringify([String(value.name), String(value.message)]), W_ERROR);
                return new Text(JSON.stringify(value) ?? 'null', W_JSON);
        }
        throw new TypeError(`a ${typeof value} cannot go into the VM${typeof value === 'function' ? ': make one with hostFunction' : ''}`);
    }

    #read(at, length) {
        const memory = this.#engine.memory(), view = this.#engine.view(), values = [], end = at + length;
        const block = (width = 1) => {
            const start = at + 4;
            at = start + width * view.getUint32(at, true);
            return memory.subarray(start, at);
        };
        while (at < end) {
            switch (memory[at++]) {
                case W_UNDEFINED: values.push(undefined); break;
                case W_NULL: values.push(null); break;
                case W_FALSE: values.push(false); break;
                case W_TRUE: values.push(true); break;
                case W_NUMBER: values.push(view.getFloat64(at, true)); at += 8; break;
                case W_TEXT: values.push(decoder.decode(block())); break;
                case W_UNITS: values.push(units(block(2))); break;
                case W_BIGINT: values.push(BigInt(decoder.decode(block()))); break;
                case W_BYTES: values.push(block().slice()); break;
                case W_REF: values.push(new Ref(this, view.getBigUint64(at, true), TYPES[memory[at + 8]])); at += 9; break;
                default: throw new Error('the engine sent a value of an unknown kind');
            }
        }
        return values;
    }
}

/** Finds damage, as the hash in the rest of a state does. */
const checksum = bytes => bytes.reduce((sum, byte) => Math.imul(sum ^ byte, 0x01000193), 0x811c9dc5) >>> 0;

const { then } = Promise.prototype;

/** Also for one of a subclass or another realm. It gets a handler, because nobody waits for it and a rejection without one can end the process. */
function isPromise(value) {
    if ([Object.prototype, Array.prototype, null].includes(Object.getPrototypeOf(value))) return false;
    try {
        then.call(value, undefined, () => {});
        return true;
    } catch {
        return false;
    }
}

/** How many milliseconds the clocks of a zone are ahead of UTC at a time, by the rules that the host has. */
function offsets(timeZone) {
    if (timeZone === 'UTC') return () => 0;
    const format = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' });
    const read = ms => {
        // Such as GMT, GMT+05:30 or GMT-00:01:15.
        const [, sign, ...parts] = /GMT(?:([+-])(\d+):(\d+)(?::(\d+))?)?/.exec(format.format(ms));
        return sign ? (sign === '-' ? -1000 : 1000) * parts.reduce((sum, part) => 60 * sum + Number(part ?? 0), 0) : 0;
    };
    let start = NaN, known;
    return ms => {
        if (ms >= start && ms < start + 9e5) return known;
        // Clocks can change at any second, but not twice in a quarter of an hour.
        const quarter = Math.floor(ms / 9e5) * 9e5, offset = read(quarter);
        if (offset !== read(Math.min(quarter + 9e5 - 1, 8.64e15))) return read(ms);
        start = quarter;
        return known = offset;
    };
}

/** Text or bytes that go into the VM after their length. */
class Text {
    constructor(data, tag = W_TEXT) {
        // A long string would reserve three times the room that it most often needs.
        this.data = typeof data === 'string' && data.length > 1e5 ? encoder.encode(data) : data;
        this.tag = tag;
    }
    // A binding can be a subclass with a byteLength getter that calls back into this VM.
    get most() { return typeof this.data === 'string' ? 3 * this.data.length : Reflect.get(Uint8Array.prototype, 'byteLength', this.data); }
    write(memory, at) {
        if (typeof this.data === 'string') return encoder.encodeInto(this.data, memory.subarray(at, at + this.most)).written;
        memory.set(this.data instanceof Uint16Array ? new Uint8Array(this.data.buffer) : this.data, at);
        return this.most;
    }
}

/** Source as the lexer takes it: UTF-8, in which half a surrogate pair has three bytes. */
function wtf8(text) {
    return Uint8Array.from([...text].flatMap(character => {
        const point = character.codePointAt(0);
        return character.isWellFormed() ? [...encoder.encode(character)] : [0xed, 0x80 | point >> 6 & 63, 0x80 | point & 63];
    }));
}

/** A string with half a surrogate pair, from its UTF-16 code units. */
function units(bytes) {
    const units = new Uint16Array(bytes.slice().buffer);
    let text = '';
    for (let i = 0; i < units.length; i += 4096) text += String.fromCharCode(...units.subarray(i, i + 4096));
    return text;
}
