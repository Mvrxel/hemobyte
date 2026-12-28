// A sandbox that stays: one cell of source after another runs in the same VM. The rules are in
// examples/c_host/src/cells.blood and engine/src/agent_cells.blood.
import { Run, Sandbox as Base, StateError, checkCheckpoint, grants, toolsFor } from './sandbox.js';

const FAILED = 3, WAITING = 4;                                          // hbc_Kind
const TOO_LARGE = 3;                                                    // hbc_SaveStatus

/** The value of a cell that JSON cannot hold, such as a function: its `typeof`, and what `console.log` would show. */
export class Opaque {
    constructor(type, text) {
        this.type = type;
        this.text = text;
    }
}

class Cell extends Run {
    #engine;
    #session;
    #launched = false;

    constructor(engine, session, limits, flags, tools, options, resume) {
        super(engine, limits, flags, tools, options);
        this.#engine = engine;
        this.#session = session;
        this.resume = resume;
    }

    wrap(source) { return source; }
    get linesAbove() { return 0; }
    launch(at, length, ...rest) {
        const started = this.resume ? this.resume(rest.at(-1)) : this.#engine.call('hb_run_cell', this.#session, at, length, rest.at(-1));
        if (!started) throw new Error('the engine refused the cell');
        this.#launched = true;
        return this.#session;
    }
    value(data, name) { return !name ? JSON.parse(data) : name === 'undefined' ? undefined : new Opaque(name, JSON.parse(data)); }
    /** The session goes on, but not this cell. If it has ended, this does nothing. */
    drop() { this.#engine.call('hb_cancel', this.#session); }
    decline() {
        if (!this.#launched || this.#engine.broken) return;
        this.#launched = false;
        this.#engine.call('hb_decline', this.#session);
    }
    /** Answers that still come belong into the record, but the script must not go on after its error. */
    close(error) {
        if (error) this.decline();
        return super.close(error);
    }
}

export class Session {
    #engine;
    #limits;
    #flags;
    #tools;
    #seed;
    #handle;
    #running = false;
    #waiting;

    constructor([engine, limits, flags], tools, { seed = Math.floor(Math.random() * 2 ** 53), saved, state, ...unknown }) {
        for (const name in unknown) throw new TypeError(`unknown option ${name}`);
        if (saved !== undefined && typeof saved !== 'string') throw new TypeError('saved must be the string that save() gave');
        if (state !== undefined && (!(state instanceof Uint8Array) || saved !== undefined)) throw new TypeError('give state as a Uint8Array instead of saved');
        this.#engine = engine;
        this.#limits = limits;
        this.#flags = flags;
        this.#tools = tools;
        this.#seed = seed;
        const names = JSON.stringify(grants(tools));
        const profile = engine.profile(limits, flags);
        if (state) {
            const spans = engine.lend(state, names);
            engine.loadExtras(spans[0], spans[1], true);
            this.#limits = { ...limits };
            this.#handle = engine.call('hb_resume_session', ...spans, engine.lower(this.#limits, profile, spans));
        } else this.#handle = saved === undefined
            ? engine.call('hb_open_session', ...engine.lend(names), profile)
            : engine.call('hb_restore_session', ...engine.lend(saved, names), profile);
        if (!this.#handle) throw new TypeError('the engine refused the names of the tools');
        const { kind, data } = engine.next(this.#handle);
        if (kind === FAILED) {
            this.close();
            const error = JSON.parse(data);
            if (state) throw new StateError(error.reason, error.message);
            throw new Error(`cannot restore the session: ${error}`);
        }
        this.#waiting = kind === WAITING;
    }

    #ready(waiting = false) {
        if (!this.#handle) throw new Error('the session is closed');
        if (this.#running) throw new Error('the session is still running another cell');
        if (this.#waiting !== waiting) throw new Error(waiting ? 'no cell is waiting' : 'resume or drop the waiting cell first');
    }

    async check(source) {
        this.#ready();
        // A loader called by the parser must not start another cell on this instance.
        this.#running = true;
        try {
            return this.#engine.check(String(source), this.#limits, this.#flags, undefined, this.#handle);
        } finally {
            this.#running = false;
        }
    }

    async run(source, options = {}) {
        this.#ready();
        if (typeof source !== 'string') throw new TypeError('a cell needs source text');
        return this.#cell(source, options);
    }

    async resume(options = {}) {
        this.#ready(true);
        return this.#cell('', options);
    }

    drop() {
        this.#ready(true);
        if (!this.#engine.call('hb_cancel', this.#handle)) throw new Error('the engine lost the cell');
        this.#waiting = false;
    }

    async #cell(source, options) {
        const { checkpoint, check, ...rest } = options;
        rest.checkpoint = checkCheckpoint(checkpoint, this.#waiting || 'checkpoint' in options);
        for (const name of ['input', 'tools', 'seed']) if (name in options) throw new TypeError(`unknown option ${name}`);
        if (this.#waiting && ('check' in options || 'skip' in options)) throw new TypeError('check and skip are for a run from the top');
        rest.seed = this.#seed;
        const cell = new Cell(this.#engine, this.#handle, this.#limits, this.#flags, this.#tools, rest, this.#waiting && (context => {
            this.#waiting = !this.#engine.call('hb_resume_cell', this.#handle, context);
            return !this.#waiting;
        }));
        this.#running = true;
        try {
            if (check) this.#engine.check(source, this.#limits, this.#flags, undefined, this.#handle, true);
            return await cell.complete(source);
        } catch (error) {
            cell.decline();
            throw error;
        } finally {
            cell.release();
            this.#running = false;
        }
    }

    snapshot() {
        this.#ready();
        this.#running = true;
        try {
            this.#engine.loadExtras();
            const state = this.#engine.saving('hb_save_state', this.#handle);
            if (typeof state === 'number') throw new Error('cannot take a snapshot of this session');
            return state;
        } finally {
            this.#running = false;
        }
    }

    save() {
        if (this.#running) throw new Error('cannot save the session: it is still running a cell');
        this.#ready();
        const saved = this.#engine.saving('hb_save_session', this.#handle);
        if (saved === TOO_LARGE) throw new Error('cannot save the session: its cells, calls and answers took more than checkpointBytes');
        if (typeof saved === 'number') throw new Error('cannot repeat this session from text; use snapshot()');
        return new TextDecoder('utf-8', { ignoreBOM: true }).decode(saved);
    }

    close() {
        if (this.#running) throw new Error('the session is still running a cell');
        if (this.#handle && !this.#engine.broken) this.#engine.call('hb_release', this.#handle);
        this.#handle = this.#engine = undefined;
    }
}

export class Sandbox extends Base {
    session(options = {}) {
        const { tools, ...rest } = options;
        const list = toolsFor(this, options, tools);
        return new Session(this.parts(), list, rest);
    }
}
