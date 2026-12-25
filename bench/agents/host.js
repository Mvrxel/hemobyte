// The host of one agent script. tools/first_try.py puts the task, its tools and the script behind this function and gives the
// same text to every engine. It prints one line of JSON: how the script ended, its answer, and every call it made.
(function (task, makeTools, source) {
    "use strict";
    const world = globalThis;
    const show = world.print ?? world.console.log.bind(world.console);
    // The whole run stays inside the queue of promise jobs, where all engines behave the same. When that queue runs empty, some
    // command lines end the process because of a rejection that nobody awaited. The prompt promises that those are discarded.
    const ready = Promise.resolve();
    const later = (run, jobs) => { ready.then(jobs ? () => later(run, jobs - 1) : run); };

    // One clock for all engines. It stands still while code runs, and timers and tools move it.
    const RealDate = Date, begin = RealDate.parse(task.now);
    let time = begin, serial = 0, timers = [], over = false;
    const calls = [], logs = [];
    world.Date = new Proxy(RealDate, {
        construct: (target, args, self) => Reflect.construct(target, args.length ? args : [time], self === world.Date ? target : self),
        apply: () => new RealDate(time).toString(),
        get: (target, key) => key === "now" ? () => time : Reflect.get(target, key),
    });
    RealDate.prototype.constructor = world.Date;
    if (world.Temporal) {
        const at = zone => Temporal.Instant.fromEpochMilliseconds(time).toZonedDateTimeISO(zone ?? "UTC");
        for (const [name, value] of Object.entries({
            instant: () => at().toInstant(), timeZoneId: () => "UTC", zonedDateTimeISO: at,
            plainDateTimeISO: zone => at(zone).toPlainDateTime(), plainDateISO: zone => at(zone).toPlainDate(), plainTimeISO: zone => at(zone).toPlainTime(),
        })) Object.defineProperty(Temporal.Now, name, { value });
    }
    let seed = 1;
    Math.random = () => (seed = seed * 48271 % 2147483647) / 2147483647;

    function wait(run, delay) {
        timers.push({ at: time + Math.max(0, Number(delay) || 0), serial: ++serial, run });
        return serial;
    }
    function next(idle) {
        if (over) return;
        if (!timers.length) return idle ? finish({ end: "stalled" }) : later(() => next(true), 50000);
        const first = timers.reduce((a, b) => b.at < a.at || b.at === a.at && b.serial < a.serial ? b : a);
        timers = timers.filter(t => t !== first);
        time = first.at;
        first.run();
        later(() => next(false), 200);
    }
    world.setTimeout = (run, delay, ...args) => wait(() => run(...args), delay);
    world.clearTimeout = id => { timers = timers.filter(t => t.serial !== id); };
    // The prompt says that there is no console. A script that logs anyway goes on, on every engine.
    const text = v => typeof v === "string" ? v : JSON.stringify(v) ?? String(v);
    const log = (...values) => { logs.push(values.map(text).join(" ")); };
    world.console = { log, info: log, warn: log, error: log, debug: log };

    // Arguments and replies cross as JSON text. A reply takes 20 to 109 ms of the clock, so replies overtake each other.
    const tools = {}, made = makeTools(() => time);
    for (const name of Object.keys(made)) {
        tools[name] = input => new Promise((resolve, reject) => {
            const sent = JSON.stringify(input ?? {});
            calls.push([name, sent]);
            wait(() => {
                let reply;
                try {
                    reply = JSON.stringify(made[name](JSON.parse(sent))) ?? "null";
                } catch (error) {
                    return reject(new Error(error.message));
                }
                resolve(JSON.parse(reply));
            }, 20 + serial * 37 % 90);
        });
    }
    world.tools = tools;

    // The line is plain ASCII, so that no engine's way to print other characters matters.
    function finish(outcome) {
        if (over) return;
        over = true;
        const line = JSON.stringify({ ...outcome, calls, logs, took_ms: time - begin });
        show("OUTCOME " + line.replace(/[^ -~]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")));
    }
    function threw(error) {
        const known = error !== null && typeof error === "object";
        finish({ end: "threw", error: known ? `${error.name}: ${error.message}` : text(error), stack: known ? String(error.stack).slice(0, 600) : "" });
    }

    let main;
    try {
        main = new (async () => {}).constructor(source);
    } catch (error) {
        return finish({ end: "syntax", error: `${error.name}: ${error.message}` });
    }
    main().then(value => { finish({ end: "returned", answer: JSON.stringify(value) ?? "null" }); }).catch(threw);
    later(() => next(false), 200);
})
