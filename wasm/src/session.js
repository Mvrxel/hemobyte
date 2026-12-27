// A sandbox that stays: one cell of source after another runs in the same VM. The rules are in
// examples/c_host/src/cells.blood and engine/src/agent_cells.blood.
import { Run, Sandbox as Base, grants, toolList } from './sandbox.js';

const FAILED = 3;                                                       // hbc_Kind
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

    constructor(engine, session, limits, flags, options) {
        super(engine, limits, flags, options);
        this.#engine = engine;
        this.#session = session;
    }

    wrap(source) { return source; }
    get linesAbove() { return 0; }
    launch(at, length, ...rest) {
        if (!this.#engine.call('hb_run_cell', this.#session, at, length, rest.at(-1))) throw new Error('the engine refused the cell');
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
        this.decline();
        return super.close(error);
    }
}

export class Session {
    #engine;
    #limits;
    #flags;
    #options;                   // What all cells have in common.
    #handle;
    #running = false;

    constructor([engine, limits, flags], { tools = {}, seed = Math.floor(Math.random() * 2 ** 53), saved, ...unknown } = {}) {
        for (const name in unknown) throw new TypeError(`unknown option ${name}`);
        if (saved !== undefined && typeof saved !== 'string') throw new TypeError('saved must be the string that save() gave');
        this.#engine = engine;
        this.#limits = limits;
        this.#flags = flags;
        this.#options = { tools: { ...tools }, seed };
        const names = JSON.stringify(grants(toolList(tools)));
        this.#handle = saved === undefined
            ? engine.call('hb_open_session', ...engine.lend(names), engine.profile(limits, flags))
            : engine.call('hb_restore_session', ...engine.lend(saved, names), engine.profile(limits, flags));
        if (!this.#handle) throw new TypeError('the engine refused the names of the tools');
        const { kind, data } = engine.next(this.#handle);
        if (kind === FAILED) throw new Error(`cannot restore the session: ${JSON.parse(data)}`);
    }

    async check(source) {
        if (!this.#handle) throw new Error('the session is closed');
        if (this.#running) throw new Error('the session is still running another cell');
        // A loader called by the parser must not start another cell on this instance.
        this.#running = true;
        try {
            return this.#engine.check(String(source), this.#limits, this.#flags, undefined, this.#handle);
        } finally {
            this.#running = false;
        }
    }

    async run(source, { log, unhandled, signal, timeoutMs, now, checkpoint, approve, answers, skip, before, after, check, ...unknown } = {}) {
        for (const name in unknown) throw new TypeError(`unknown option ${name}`);
        if (!this.#handle) throw new Error('the session is closed');
        if (this.#running) throw new Error('the session is still running another cell');
        const options = { ...this.#options, log, unhandled, signal, timeoutMs, now, checkpoint, approve, answers, skip, before, after };
        const cell = new Cell(this.#engine, this.#handle, this.#limits, this.#flags, options);
        this.#running = true;
        try {
            source = String(source);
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

    save() {
        if (!this.#handle) throw new Error('the session is closed');
        if (this.#running) throw new Error('cannot save the session: it is still running a cell');
        const saved = this.#engine.saving('hb_save_session', this.#handle);
        if (saved === TOO_LARGE) throw new Error('cannot save the session: its cells, calls and answers took more than checkpointBytes');
        if (typeof saved === 'number') throw new Error('the engine lost the session');
        return new TextDecoder('utf-8', { ignoreBOM: true }).decode(saved);
    }

    close() {
        if (this.#running) throw new Error('the session is still running a cell');
        if (this.#handle && !this.#engine.broken) this.#engine.call('hb_release', this.#handle);
        this.#handle = this.#engine = undefined;
    }
}

export class Sandbox extends Base {
    session(options) { return new Session(this.parts(), options); }
}
