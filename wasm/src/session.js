// A sandbox that stays: one cell of source after another runs in the same VM. The rules are in
// examples/c_host/src/cells.blood and engine/src/agent_cells.blood.
import { Run, Sandbox as Base, grants, toolList } from './sandbox.js';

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

    constructor(engine, session, limits, flags, options) {
        super(engine, limits, flags, options);
        this.#engine = engine;
        this.#session = session;
    }

    wrap(source) { return source; }
    get linesAbove() { return 0; }
    launch(at, length, ...rest) {
        if (!this.#engine.call('hb_run_cell', this.#session, at, length, rest.at(-1))) throw new Error('the engine refused the cell');
        return this.#session;
    }
    value(data, name) { return !name ? JSON.parse(data) : name === 'undefined' ? undefined : new Opaque(name, JSON.parse(data)); }
    /** The session goes on, but not this cell. If it has ended, this does nothing. */
    drop() { this.#engine.call('hb_cancel', this.#session); }
    /** Answers that still come belong into the record, but the script must not go on after its error. */
    close(error) {
        this.drop();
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

    constructor([engine, limits, flags], { tools = {}, seed = Math.floor(Math.random() * 2 ** 53), ...unknown } = {}) {
        for (const name in unknown) throw new TypeError(`unknown option ${name}`);
        this.#engine = engine;
        this.#limits = limits;
        this.#flags = flags;
        this.#options = { tools: { ...tools }, seed };
        this.#handle = engine.call('hb_open_session', ...engine.lend(JSON.stringify(grants(toolList(tools)))), engine.profile(limits, flags));
        if (!this.#handle) throw new TypeError('the engine refused the names of the tools');
    }

    async run(source, { log, signal, timeoutMs, now, checkpoint, approve, answers, skip, before, after, ...unknown } = {}) {
        for (const name in unknown) throw new TypeError(`unknown option ${name}`);
        if (!this.#handle) throw new Error('the session is closed');
        if (this.#running) throw new Error('the session is still running another cell');
        const options = { ...this.#options, log, signal, timeoutMs, now, checkpoint, approve, answers, skip, before, after };
        const cell = new Cell(this.#engine, this.#handle, this.#limits, this.#flags, options);
        this.#running = true;
        try {
            return await cell.complete(source);
        } finally {
            cell.release();
            this.#running = false;
        }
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
