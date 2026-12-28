// What a Vm has to do. Nothing here may need Node.
import { fails, same } from './check.mjs';

const broken = (work, expected, what) => fails((async () => work())(), expected, what);

export const vmCases = ({ GuestError, Ref, StopError, Vm, core, modules }) => ({
    async 'vm: a failed callback drops work queued before it, also after goOn'() {
        for (const hook of ['log', 'now', 'zoneOffset', 'interrupt', 'pause']) {
            let active = false;
            const fail = () => { if (active) throw Error('boom'); return 0; };
            const vm = new Vm({ intl: false, steps: 100000, [hook === 'zoneOffset' ? 'now' : hook]: fail });
            // The zone normally comes from Intl. Use the same guarded callback as the clock to inject a failure.
            if (hook === 'zoneOffset') vm.zoneOffset = () => vm.now();
            vm.global.set('arm', vm.hostFunction('arm', () => { active = true; }));
            vm.global.set('ask', vm.hostFunction('ask', () => vm.wait()));
            vm.eval('let x = 0');
            const call = { log: 'console.log(1)', now: 'Date.now()', zoneOffset: 'new Date(0).getTimezoneOffset()' }[hook] ?? 'while(true){}';
            for (const wait of [false, true]) {
                const run = () => vm.eval(`Promise.resolve().then(() => x=42); ${wait ? 'ask();' : ''} arm(); ${call}; x++`);
                if (wait) run();
                await broken(wait ? () => vm.goOn(() => 1) : run, { message: 'boom' });
                active = false;
                vm.runJobs();
                same(vm.eval('x'), 0);
            }
        }
    },

    async 'vm: interrupted input is retryable without withdrawing a turn'() {
        const big = 1n << 8000n;
        for (const op of ['get', 'set', 'call', 'construct', 'bindings', 'resolve', 'reject', 'resolveParked', 'answer', 'throw']) {
            let stop = false;
            const vm = new Vm({ interrupt: () => stop });
            try {
                const gate = vm.deferred(), global = vm.global;
                global.set('ask', vm.hostFunction('ask', () => vm.wait()));
                const f = vm.eval('let hits = 0; function F(a,b) { hits++; } F');
                const cell = vm.evalCell('try { await gate; 1 } catch { 2 }', { bindings: { gate: gate.promise } });
                vm.eval('Promise.reject(9); Promise.resolve().then(() => hits++)');
                if (['resolveParked', 'answer', 'throw'].includes(op)) vm.evalCell('try { !!ask() } catch (e) { !!e }');
                const run = {
                    get: () => global.get(big), set: () => global.set('v', big),
                    call: () => f.call(undefined, { a: 1 }, big), construct: () => f.construct({ a: 1 }, big),
                    bindings: () => vm.evalCell('hits++; !!v', { bindings: { v: big } }),
                    resolve: () => gate.resolve(big), reject: () => gate.reject(big), resolveParked: () => gate.resolve(big),
                    answer: () => vm.goOn(() => big), throw: () => vm.goOn(() => { throw big; }),
                }[op];
                const waiting = vm.waiting;
                stop = true;
                await broken(run, { name: 'StopError' }, op);
                stop = false;
                same([vm.waiting, gate.promise.outcome().state], [waiting, 'pending'], op);
                const result = run();
                if (op === 'answer' || op === 'throw') same(result.outcome().value, true, op);
                if (op === 'resolveParked') same(vm.goOn(() => 1).outcome().value, true);
                if (op === 'set') same(global.get('v') === big, true);
                if (!['resolve', 'reject', 'resolveParked'].includes(op)) gate.resolve(0);
                vm.runJobs();
                same(cell.promise.outcome().value, op === 'reject' ? 2 : 1, op);
                same(vm.eval('hits'), ['call', 'construct', 'bindings'].includes(op) ? 2 : 1, op);
                same(vm.unhandled(), [{ reason: 9, cell: 0 }], op);
            } finally { vm.free(); }
        }
    },

    async 'vm: stopping a cell preserves ordinary callbacks and rejections'() {
        for (const op of ['evalCell', 'runJobs', 'goOn']) {
            let stop = false;
            const vm = new Vm({ interrupt: () => stop });
            try {
                vm.global.set('ask', vm.hostFunction('ask', () => vm.wait()));
                if (op === 'runJobs') vm.evalCell('await 0; for (;;);');
                vm.eval('let x = 0; Promise.reject(9); Promise.resolve().then(() => x++)');
                if (op === 'goOn') vm.evalCell('ask(); for (;;);');
                stop = true;
                const run = { evalCell: () => vm.evalCell('for (;;);'), runJobs: () => vm.runJobs(), goOn: () => vm.goOn(() => 0) };
                await broken(run[op], { name: 'StopError' }, op);
                stop = false;
                vm.runJobs();
                same([vm.cells, vm.eval('x'), vm.unhandled()], [[], 1, [{ reason: 9, cell: 0 }]], op);
            } finally { vm.free(); }
        }
    },

    async 'vm: stopping work outside cells leaves their jobs, waits and rejections alone'() {
        for (const why of ['log', 'interrupt', 'steps', 'giveUp', 'job', 'call', 'getter']) {
            let active = false;
            const vm = new Vm({ intl: false, steps: 5000, log() { throw Error('boom'); }, interrupt: () => active && why === 'interrupt' });
            const gate = vm.deferred(), loop = vm.eval('let x=0; () => { while(true){} }');
            vm.global.set('ask', vm.hostFunction('ask', () => vm.wait()));
            if (why === 'job') vm.eval('Promise.resolve().then(() => console.log(1))');
            const a = vm.evalCell('Promise.reject(9); await 0; 7');
            const b = vm.evalCell('await gate; 8', { bindings: { gate: gate.promise } });
            const c = vm.evalCell('let ia=new Int32Array(new SharedArrayBuffer(4)); await Atomics.waitAsync(ia,0,0).value; 9');
            vm.eval('Promise.reject(2); Promise.resolve().then(() => x=42)');
            active = true;
            if (why === 'giveUp') { vm.eval('ask()'); vm.giveUp(); }
            else {
                const run = () => {
                    if (why === 'job') return vm.runJobs();
                    if (why === 'call') return loop.call(null);
                    if (why === 'getter') return vm.eval('throw { get message() { while(true){} } }');
                    return vm.eval(why === 'steps' ? 'while(true){}' : 'console.log(1)');
                };
                await broken(run, why === 'log' || why === 'job' ? { message: 'boom' } : { name: 'StopError' });
            }
            active = false;
            gate.resolve();
            same(vm.eval('Atomics.notify(ia,0)'), 1);
            vm.runJobs();
            same([a, b, c].map(t => t.promise.outcome().value), [7, 8, 9]);
            same([vm.cells, vm.eval('x'), vm.unhandled()], [[], 0, [{ reason: 9, cell: a.cell }]]);
        }
    },

    async 'vm: a failed host callback stops the cell there, even in a job of a settled cell'() {
        for (const hook of ['log', 'now', 'interrupt', 'pause']) {
            let fail = false;
            const vm = new Vm({ intl: false, [hook]() { if (fail) throw Error('boom'); return 0; } });
            const gate = vm.deferred(), bindings = { gate: gate.promise };
            vm.eval('let x = 0');
            const other = vm.evalCell('await gate; 7', { bindings });
            const call = hook === 'log' ? 'console.log(1)' : 'Date.now()';
            for (const prefix of ['', 'await 0;']) {
                const run = () => vm.evalCell(`${prefix} ${call}; x++; await gate; x = 42`, { bindings });
                if (prefix) run();
                fail = true;
                await broken(prefix ? () => vm.runJobs() : run, { message: 'boom' });
                fail = false;
                same([vm.cells, vm.eval('x')], [[other.cell], 0]);
            }
            const settled = vm.evalCell(`Promise.resolve().then(() => { ${call}; x++ }); gate.then(() => x++); 9`, { bindings });
            same(settled.promise.outcome().value, 9);
            fail = true;
            await broken(() => vm.runJobs(), { message: 'boom' });
            fail = false;
            gate.resolve(1);
            vm.runJobs();
            same([vm.eval('x'), other.promise.outcome().value], [0, 7]);
        }
    },

    async 'vm: a failed callback stops eval, a nested eval and goOn'() {
        const vm = new Vm({ log() { throw Error('boom'); } });
        vm.eval('let x = 0');
        vm.global.set('ask', vm.hostFunction('ask', () => vm.wait()));
        vm.global.set('inner', vm.hostFunction('inner', () => { try { vm.eval('console.log(1); x++'); } catch {} }));
        await broken(() => vm.eval('console.log(1); x++'), { message: 'boom' });
        await broken(() => vm.evalCell('inner(); x++'), { message: 'boom' });
        vm.evalCell('ask(); console.log(1); x++');
        await broken(() => vm.goOn(() => 1), { message: 'boom' });
        same([vm.cells, vm.eval('x')], [[], 0]);
    },

    async 'vm: a cell can spend the last byte and still return its promise'() {
        for (const wait of [false, true]) {
            const vm = new Vm({ intl: false, memoryBytes: 500000 });
            if (wait) vm.global.set('ask', vm.hostFunction('ask', () => vm.wait()));
            const cell = vm.evalCell(`${wait ? 'ask();' : ''} globalThis.x = 1; Promise.resolve().then(() => x = 2); { let a = []; for (;;) a.push({}); }`);
            const promise = wait ? vm.goOn(() => 1) : cell.promise;
            vm.collect();
            same([cell.cell, promise.outcome().state, vm.global.get('x')], [1, 'rejected', 1]);
            vm.runJobs();
            same(vm.global.get('x'), 2);
        }
    },

    async 'vm: a host function cannot drop a cell'() {
        const vm = new Vm();
        vm.global.set('drop', vm.hostFunction('drop', () => vm.dropCell(1)));
        const a = vm.evalCell('await 0; 7');
        await broken(() => vm.eval('drop()'), { message: 'this operation cannot run in a host function' });
        vm.runJobs();
        same(a.promise.outcome().value, 7);
    },

    async 'vm: trimming a changed string leaves the saved VM its own text'() {
        const vm = new Vm(), keys = new Map(), store = new Map();
        async function trim() {
            const live = vm.reaches();
            for (const { name, length, out } of vm.variables()) {
                if (out || length < 16384 || live === true || live.includes(name)) continue;
                const value = vm.variable(name), key = crypto.randomUUID();
                await store.set(key, value);
                if (vm.takeOut(name, value)) keys.set(name, key);
            }
        }
        vm.evalCell(`let a = 'A'.repeat(20000); 0`);
        await trim();
        const state = vm.save(), saved = new Map(keys);
        same(vm.putBack('a', await store.get(keys.get('a'))), true);
        vm.evalCell(`a = 'B'.repeat(20000); 0`);
        await trim();
        const next = Vm.load(state).vm;
        same([store.size, next.putBack('a', await store.get(saved.get('a')))], [2, true]);
        same(next.evalCell('a').promise.outcome().value, 'A'.repeat(20000));
    },

    async 'vm: idle global strings keep their place across cells and a cold start'() {
        for (const cold of [false, true]) {
            let vm = new Vm();
            const pages = 'p'.repeat(65536);
            same(vm.evalCell('Object.keys(globalThis)').promise.outcome().value.json(), []);
            const first = vm.evalCell(`globalThis.n=1; globalThis.pages='p'.repeat(65536)`).promise;
            same(first.outcome().value, pages);
            first.free();
            same(vm.evalCell('n += 1; [n, typeof missing]').promise.outcome().value.json(), [2, 'undefined']);
            same(vm.evalCell('1').promise.outcome().value, 1);
            same(vm.reaches().includes('pages'), false);
            same(vm.variable('pages', true), pages);
            same(vm.takeOut('pages', pages, true), true);
            if (cold) {
                const state = vm.save();
                same(state.length < pages.length, true);
                vm = Vm.load(state).vm;
            }
            same(vm.variables(), [{ name: 'pages', length: pages.length, out: true, global: true }]);
            const source = '[typeof missing, globalThis.n += 1, n, pages.length, Object.keys(globalThis)]';
            same(vm.reaches(source).includes('pages'), true);
            same(vm.putBack('pages', pages, true), true);
            same(vm.evalCell(source).promise.outcome().value.json(), ['undefined', 3, 3, pages.length, ['n', 'pages']]);
            vm.evalCell(`let pages='short'; 0`);
            same([vm.variable('pages'), vm.variable('pages', true)], ['short', pages]);
        }
    },

    async 'vm: idle strings leave and come back, while host handles alone do not keep a value in use'() {
        const vm = new Vm(), text = 'x\ud800';
        vm.evalCell(`let pages='x\\ud800', read=()=>pages, body={}; 0`);
        same(vm.variables(), [{ name: 'pages', length: 2, out: false }]);
        same([vm.variable('pages'), vm.takeOut('pages', 'xy'), vm.takeOut('pages', text)], [text, false, true]);
        const { vm: next } = Vm.load(vm.save());
        same(next.variables(), [{ name: 'pages', length: 2, out: true }]);
        same([next.variable('pages'), next.reaches('read()').includes('pages'), next.reaches('eval')], [undefined, true, true]);
        const result = next.evalCell('read()').promise.outcome();
        const info = result.value.errorInfo();
        same([result.state, info.name, info.message.includes('not in memory'), info.stack.includes('cell.js')], ['rejected', 'ReferenceError', true, true]);
        same([next.putBack('pages', text), next.putBack('pages', 'y'), next.eval('read()')], [true, false, text]);
        const body = next.eval('body'), sym = next.eval('body.key = Symbol()');
        same(next.holds([body, sym]), [true, true]);
        next.eval('body = null');
        same(next.holds([body, sym]), [false, false]);
        const gate = next.deferred();
        next.eval('(async (gate, body) => { await gate; return body })').call(null, gate.promise, body);
        same(next.holds([body]), [true]);
        gate.resolve();
        next.runJobs();
        same(next.holds([body]), [false]);
        const trap = next.eval('({ get message() { pages = "wrong" } })');
        same([trap.errorInfo().message, next.variable('pages')], [undefined, text]);
        next.global.set('stop', next.hostFunction('stop', () => next.wait()));
        next.eval('stop(); read()');
        same([next.variable('pages'), next.reaches().includes('pages'), next.holds([body])], [text, true, [false]]);
        await broken(() => next.takeOut('pages', text), { message: /stands still/ });
        await broken(() => next.putBack('pages', text), { message: /stands still/ });
        same(next.goOn(() => 0), text);
    },

    async 'vm: a host deferred keeps the cell awaiting it and its private binding reachable'() {
        const vm = new Vm({ intl: false }), gate = vm.deferred(), body = vm.eval('({x:42})');
        vm.evalCell('let n=0; await gate; n=body.x', { bindings: { gate: gate.promise, body } }).promise.free();
        vm.collect();
        same(vm.holds([body]), [true]);
        gate.resolve();
        vm.runJobs();
        same([vm.eval('n'), vm.holds([body])], [42, [false]]);
    },

    async 'vm: two cells wait together, with shared names and private bindings, also after load'() {
        const vm = new Vm(), gate = vm.deferred();
        const a = vm.evalCell('let n = 1; await ready; n += amount; label + n', { bindings: { ready: gate.promise, amount: 2, label: 'a' } });
        vm.eval(`Object.defineProperty(SyntaxError.prototype, 'stack', { get() { n++; } })`);
        await broken(() => vm.evalCell('n++; let n', { name: 'bad.js' }), { name: 'SyntaxError', message: /still running/, stack: /bad\.js:1:10/ });
        same([vm.cells, vm.eval('n'), vm.currentCell], [[1], 1, 0]);
        const b = vm.evalCell('await ready; n += amount; label + n', { bindings: { ready: gate.promise, amount: 4, label: 'b' } });
        same([a.cell, b.cell, vm.cells], [1, 2, [1, 2]]);
        const { vm: next, refs } = Vm.load(vm.save({ a: a.promise, b: b.promise, ready: gate.promise }));
        same(next.cells, [1, 2]);
        next.deferred(refs.ready).resolve();
        next.runJobs();
        same([refs.a.outcome().value, refs.b.outcome().value, next.cells, next.eval('typeof amount')], ['a3', 'b7', [], 'undefined']);
        vm.dropCell(a.cell);
        gate.resolve();
        vm.runJobs();
        same([a.promise.outcome().state, b.promise.outcome().value, vm.evalCell('let n = 7; n').cell], ['pending', 'b5', 1]);
    },

    async 'vm: calls, polls and unhandled rejections know the cell of a job'() {
        const stops = [], pauses = [], seen = [];
        const vm = new Vm({ interrupt: () => stops.push(vm.currentCell), pause: () => pauses.push(vm.currentCell) });
        vm.global.set('who', vm.hostFunction('who', () => {
            seen.push(vm.currentCell);
            try { vm.evalCell('1'); } catch (e) { return e.message; }
        }));
        vm.evalCell('await 0; Promise.reject(11); who()');
        const b = vm.evalCell('await 0; Promise.reject(22); who()');
        stops.length = pauses.length = 0;
        vm.runJobs();
        same([seen, [...new Set(stops)], [...new Set(pauses)]], [[1, 2], [1, 2], [1, 2]]);
        same(b.promise.outcome().value, 'this operation cannot run in a host function');
        same(vm.unhandled(), [{ reason: 11, cell: 1 }, { reason: 22, cell: 2 }]);
    },

    async 'vm: a standing cell returns its promise on goOn or gives up alone'() {
        const vm = new Vm();
        vm.global.set('ask', vm.hostFunction('ask', () => vm.wait()));
        const a = vm.evalCell('await 0; 3'), b = vm.evalCell('ask() + 40');
        same([b.cell, b.promise, vm.currentCell, vm.waiting], [2, undefined, 2, 'answer']);
        await broken(() => vm.evalCell('0'), { message: /evalCell: the script stands still/ });
        const { vm: next } = Vm.load(vm.save());
        next.dropCell(1);
        same([next.waiting, next.currentCell, next.cells], ['answer', 2, [2]]);
        same(next.goOn(() => next.currentCell).outcome(), { state: 'fulfilled', value: 42 });
        vm.dropCell(2);
        same([vm.waiting, vm.currentCell, vm.cells], [undefined, 0, [1]]);
        vm.runJobs();
        same(a.promise.outcome().value, 3);
    },

    async 'vm: a halt in one cell leaves the other ready to go on'() {
        for (const [source, interrupt] of [['while (true) {}', false], ['await 0; while (true) {}', false], ['await 0; 1', true]]) {
            let stop = false;
            const vm = new Vm({ steps: 2000, interrupt: () => stop && vm.currentCell === 2 });
            const a = vm.evalCell('let wake; await new Promise(r => wake = r); 3');
            await broken(() => {
                vm.evalCell(source);
                stop = interrupt;
                if (interrupt) vm.eval('wake()'); // A job behind the one that stops must stay queued.
                vm.runJobs();
            }, { name: 'StopError' });
            same(vm.cells, [1]);
            if (!interrupt) vm.eval('wake()');
            vm.runJobs();
            same(a.promise.outcome().value, 3);
        }
    },

    async 'vm: a host function can answer later, also in a second VM'() {
        const vm = new Vm(), seen = [], point = vm.eval('({ x: 40 })');
        let later = false;
        vm.global.set('ask', vm.hostFunction('ask', () => {
            seen.push(vm.mayWait);
            return later ? vm.wait() : point;
        }));
        const f = vm.eval('() => ask().x + 2'), now = f.call();
        same([now, vm.mayWait], [42, false]);
        later = true;
        same(f.call(), undefined);
        same(vm.waiting, 'answer');
        const { vm: next, refs } = Vm.load(vm.save({ point }));
        same(next.waiting, 'answer');
        same(next.goOn(() => refs.point), now);
        same(next.eval('1 + 2'), 3);
        vm.collect();
        same(vm.goOn(() => point), now);
        same(point.get('x'), 40);
        vm.eval('try { ask() } catch (e) { e.message }');
        same(vm.goOn(() => { throw new Error('no'); }), 'no');
        await broken(() => vm.eval('[1].map(ask)'), { name: 'TypeError', message: /cannot wait here/ });
        same(seen, [true, true, true, false]);
        same(vm.waiting, undefined);
    },

    async 'vm: a pause refuses even jobs and settlement before converting their arguments'() {
        let pause = false;
        const vm = new Vm({ pause: () => pause }), f = vm.eval('(function F() {})'), d = vm.deferred();
        vm.global.set('ask', vm.hostFunction('ask', () => vm.wait()));
        same(vm.eval('var n = 0; try { ask() } finally { n++ }'), undefined);
        const refused = {
            eval: () => vm.eval('n++'), get: () => vm.global.get('n'), set: () => vm.global.set('n', 8),
            call: () => f.call(), construct: () => f.construct(),
        };
        for (const kind of ['answer', 'pause']) {
            if (kind === 'pause') {
                vm.giveUp();
                pause = true;
                vm.eval('for (;;);');
                pause = false;
                Object.assign(refused, { runJobs: () => vm.runJobs(), settle: () => d.resolve(1) });
            }
            same(vm.waiting, kind);
            for (const [name, work] of Object.entries(refused)) await broken(work, { message: `${name}: the script stands still: goOn or giveUp first` });
        }
        const bad = () => { throw new Error('converted'); };
        await broken(() => vm.eval({ toString: bad }), { message: /eval: the script stands still/ });
        await broken(() => vm.runJobs({ valueOf: bad }), { message: /runJobs: the script stands still/ });
        await broken(() => d.resolve({ toJSON: bad }), { message: /settle: the script stands still/ });
        same(d.promise.outcome().state, 'pending');
        same(vm.waiting, 'pause');
        vm.giveUp();
        same(vm.waiting, undefined);
        same(vm.eval('n'), 0);
        await broken(() => d.resolve({ toJSON: () => vm.eval('ask()') }), { message: /settle: the script stands still/ });
        vm.giveUp();
        d.resolve(2);
        same(d.promise.outcome().value, 2);
        vm.eval('ask()');
        same(vm.waiting, 'answer');
        vm.free();
        same(vm.waiting, undefined);
    },

    async 'vm: a constructor waits for the promise in its arguments'() {
        const vm = new Vm();
        let pending, add;
        vm.global.set('sum', vm.hostFunction('sum', (p, n) => {
            if (!vm.mayWait) throw Error('cannot wait');
            pending = p;
            add = n;
            return vm.wait();
        }));
        vm.eval('class Sum { constructor(a,b) { this.total = sum(a,b) } } new Sum((async () => { await null; return 1 })(), 2).total + 1');
        same([vm.waiting, pending.outcome().state], ['answer', 'pending']);
        same(vm.runJobs(), false);
        same([vm.waiting, pending.outcome().value], ['answer', 1]);
        same(vm.goOn(() => pending.outcome().value + add), 4);
    },

    async 'vm: a nested promise settles across a save and a second wait'() {
        const vm = new Vm(), d = vm.deferred(), held = [];
        let pending, n;
        vm.global.set('later', vm.hostFunction('later', x => { n = x; return d.promise; }));
        vm.global.set('keep', vm.hostFunction('keep', obj => {
            pending = obj.get('n');
            return vm.wait();
        }));
        vm.eval('let order = []; try { keep({ f: () => 1, n: later(1) }); order.push(1); keep({}) } catch (e) { order.push(e.message) } finally { order.push(3) }');
        same(vm.runJobs(), false);
        const { vm: next, refs } = Vm.load(vm.save({ pending }), { functions: () => () => next.wait() });
        next.deferred(refs.pending).resolve(n + 1);
        same(next.runJobs(), false);
        same(next.goOn(() => { held.push({ n: refs.pending.outcome().value }); }), undefined);
        same(held, [{ n: 2 }]);
        same(next.waiting, 'answer');
        const failure = next.deferred();
        failure.reject(new Error('no'));
        next.goOn(() => { throw failure.promise.outcome().value; });
        same(next.eval('order').json(), [1, 'no', 3]);
        same(pending.outcome().state, 'pending');
        vm.giveUp();
        same(vm.eval('order').json(), []);
    },

    async 'vm: a then getter and jobs can call the host but cannot wait or pause again'() {
        let pause = false;
        const vm = new Vm({ pause: () => pause }), d = vm.deferred(), events = [];
        vm.global.set('ask', vm.hostFunction('ask', () => vm.wait()));
        vm.global.set('check', vm.hostFunction('check', where => {
            vm.collect();
            events.push([where, vm.mayWait, vm.currentCell, vm.eval('++n')]);
            for (const op of [() => vm.goOn(() => 0), () => vm.giveUp(), () => vm.runJobs(), () => vm.save()]) {
                try { op(); events.push('not refused'); } catch {}
            }
        }));
        const thenable = vm.eval(`var n=0; ({get then(){check('get'); return ok=>{check('then');ok(9)}}})`);
        const other = vm.evalCell(`await gate; for(let i=0;i<3000;i++); check('job'); try { ask() } catch(e) { e.name }`, { bindings: { gate: d.promise } });
        const waiting = vm.evalCell('ask() + n');
        pause = true;
        d.resolve(thenable);
        same([vm.waiting, vm.currentCell, vm.runJobs(1), vm.runJobs()], ['answer', waiting.cell, true, false]);
        same(events, [['get', false, 0, 1], ['then', false, 0, 2], ['job', false, other.cell, 3]]);
        same([vm.cells, vm.currentCell, other.promise.outcome().value], [[waiting.cell], waiting.cell, 'TypeError']);
        pause = false;
        same(vm.goOn(() => 39).outcome().value, 42);
    },

    async 'vm: a stop while waiting ends only the work of the owner that ran'() {
        for (const reason of ['steps', 'log', 'interrupt']) for (const owner of ['same', 'other', 'none']) {
            let stop = false;
            const vm = new Vm({ steps: 3000, interrupt: () => stop, log() { throw Error('log failed'); } });
            vm.global.set('ask', vm.hostFunction('ask', () => vm.wait()));
            const job = `Promise.resolve().then(() => { ${reason === 'steps' ? 'while(true){}' : 'print(1)'} });`;
            if (owner === 'other') vm.evalCell(job + 'await new Promise(()=>{})');
            if (owner === 'none') vm.eval(job + 'ask()');
            else vm.evalCell((owner === 'same' ? job : '') + 'ask()');
            stop = reason === 'interrupt';
            await broken(() => vm.runJobs(), reason === 'log' ? { message: 'log failed' } : { name: 'StopError' });
            stop = false;
            if (owner === 'other') {
                same([vm.waiting, vm.currentCell, vm.cells], ['answer', 2, [2]]);
                if (reason === 'steps') vm.dropCell(2);
                else same(vm.goOn(() => 42).outcome().value, 42);
            }
            same([vm.waiting, vm.currentCell, vm.cells], [undefined, 0, []]);
        }
    },

    async 'vm: a halt in the then getter belongs to no cell'() {
        for (const cell of [false, true]) {
            const vm = new Vm({ log() { throw Error('no log'); } }), d = vm.deferred();
            vm.global.set('ask', vm.hostFunction('ask', () => vm.wait()));
            const thenable = vm.eval('({get then() { print(1) }})');
            if (cell) vm.evalCell('ask()');
            else vm.eval('ask()');
            await broken(() => d.resolve(thenable), { message: 'no log' });
            same(vm.waiting, cell ? 'answer' : undefined);
            if (cell) same(vm.goOn(() => 42).outcome().value, 42);
        }
    },

    async 'vm: other jobs leave the place of an answer that throws unchanged'() {
        const answer = () => { throw new Error('boom'); };
        const run = later => {
            const vm = new Vm();
            vm.global.set('ask', vm.hostFunction('ask', () => later ? vm.wait() : answer()));
            try {
                vm.eval('Promise.resolve().then(() => 1);\nfunction f(){ ask() }\nf()', 'where.js');
                vm.runJobs();
                vm.goOn(answer);
            } catch (e) { return e.stack; }
        };
        const now = run(false);
        same(now.includes('where.js:2:'), true);
        same(run(true), now);
    },

    async 'vm: reading JSON while waiting leaves room for the answer'() {
        const vm = new Vm({ memoryBytes: 500000 });
        vm.global.set('ask', vm.hostFunction('ask', () => vm.wait()));
        const obj = vm.eval(`const s = 'x'.repeat(100000); var obj = { s: s+s }; let fill = new Uint8Array(130000); obj`);
        vm.eval('try { ask()+1 } catch (e) { e.message }');
        same(obj.json().s.length, 200000);
        same(vm.goOn(() => 41), 42);
    },

    async 'vm: answering now or later gives no more steps'() {
        for (const later of [false, true]) for (const mode of ['value', 'eval', 'call']) {
            const vm = new Vm({ steps: 10 }), f = vm.eval('() => 1');
            const answer = () => mode === 'eval' ? vm.eval('1') : mode === 'call' ? f.call() : 1;
            let calls = 0;
            vm.global.set('ask', vm.hostFunction('ask', () => { calls++; return later ? vm.wait() : answer(); }));
            await broken(() => {
                vm.eval('ask();'.repeat(40) + '42');
                while (vm.waiting) vm.goOn(answer);
            }, { name: 'StopError' }, mode);
            same(calls > 0 && calls <= 10, true, `${mode}: ${calls} calls`);
            vm.free();
        }
    },

    async 'vm: going on finishes just the job that asked'() {
        const vm = new Vm();
        vm.global.set('ask', vm.hostFunction('ask', () => vm.wait()));
        vm.eval('let order = []; Promise.resolve().then(() => order.push(ask())).then(() => order.push(2))');
        same(vm.runJobs(), undefined);
        same(vm.waiting, 'answer');
        same(vm.goOn(() => vm.eval('1')), undefined);
        same(vm.eval('order').json(), [1]);
        same(vm.runJobs(), false);
        same(vm.eval('order').json(), [1, 2]);
    },

    async 'vm: a pause in a loop gives no more steps'() {
        const run = async mode => {
            let polls = 0, vm = new Vm({ steps: 5000, pause: () => mode !== 'never' && ++polls === 3 });
            const loop = () => vm.eval('var i = 0; while (i < 8000) i++');
            if (mode === 'never') await broken(loop, { name: 'StopError' });
            else {
                same(loop(), undefined);
                same(vm.waiting, 'pause');
                if (mode === 'load') vm = Vm.load(vm.save(), { steps: 5000 }).vm;
                same(vm.waiting, 'pause');
                vm.collect();
                await broken(() => vm.goOn(), { name: 'StopError' });
            }
            return vm.eval('i');
        };
        const steps = await run('never');
        same(await run('pause'), steps);
        same(await run('load'), steps);
    },

    async 'vm: values cross in both directions'() {
        const vm = new Vm(), same2 = vm.hostFunction('same', value => value);
        const values = [undefined, null, true, false, 0, -0, 1.5, NaN, -Infinity, '', 'é🩸\u0000', '\ud800x', '😀\ud800', '\ud800😀x', 'a😀\udc00'.repeat(9e3), 2n ** 70n, -1n, 'x'.repeat(3e5)];
        for (const value of values) for (const got of [vm.eval('x => x').call(undefined, value), same2.call(undefined, value)]) {
            if (!Object.is(got, value)) throw new Error(`${String(value).slice(0, 20)} came back as ${String(got).slice(0, 20)}`);
        }
        const kinds = vm.eval('(...all) => all.map(x => Object.prototype.toString.call(x) + (x.name ?? x.length ?? "")).join()');
        same(kinds.call(undefined, { a: 1 }, [1, 2], new Uint8Array(3), new RangeError('no')), '[object Object],[object Array]2,[object Uint8Array]3,[object Error]RangeError');
        same(vm.eval('(...all) => all.every(e => e.constructor.name === e.name)').call(undefined, ...[TypeError, SyntaxError, ReferenceError, EvalError, URIError].map(Kind => new Kind('no'))), true);
        for (const text of ['\ud800', 'é😀\udfff']) same(vm.eval(`'${text}'`), text);
        same(['({})', '[]', '(() => {})', 'Promise.resolve()', 'Symbol()'].map(source => vm.eval(source).type), ['object', 'array', 'function', 'promise', 'symbol']);
        same(vm.eval('({ a: [1, { b: "é" }], c: undefined })').json(), { a: [1, { b: 'é' }] });
        same([...vm.eval('new Uint16Array([1, 258]).subarray(1)').bytes()], [2, 1]);
        await broken(() => vm.eval('x => x').call(undefined, () => {}), { name: 'TypeError', message: /hostFunction/ });
        await broken(() => new Vm().global.set('x', vm.eval('({})')), { name: 'TypeError', message: /another VM/ });
        await broken(() => vm.eval('({ get x() { return 1 } })').json(), { name: 'TypeError' });
        const cycle = vm.eval(`let ran = 0; const a = []; a.push(a);
            Object.defineProperty(TypeError.prototype, 'name', { get() { ran++; return 'oops' } }); a`);
        await broken(() => cycle.json(), { name: 'Error', message: /circular reference/ });
        same(vm.eval('ran'), 0);
    },

    async 'vm: scripts share one global scope, and objects stay until they are freed'() {
        const vm = new Vm();
        vm.eval('let count = 1; const add = n => count += n; var seen = [];');
        same(vm.eval('add(2); count'), 3);
        const Point = vm.eval('(class Point { constructor(x) { this.x = x } get twice() { return 2 * this.x } })'), point = Point.construct(21);
        same([point.get('x'), point.get('twice'), vm.global.get('Math').get('max').call(undefined, 1, 5)], [21, 42, 5]);
        point.set('x', { deep: true });
        vm.global.set('point', point);
        same(vm.eval('point.x.deep && point instanceof Object'), true);
        const symbol = vm.eval('Symbol("key")');
        point.set(symbol, 7);
        same(point.get(symbol), 7);
        point.free();
        await broken(() => point.get('x'), { name: 'TypeError', message: /already freed/ });
        same(vm.eval('point.x.deep'), true);
        const before = vm.collect(), large = vm.eval('new Uint8Array(1e6)');
        same(vm.collect() > before + 9e5, true);
        large.free();
        same(vm.collect() < before + 1e5, true);
        vm.free();
        await broken(() => vm.eval('1'), { message: 'the VM is closed' });
    },

    async 'vm: exceptions keep their identity on the way through the host'() {
        const vm = new Vm();
        await broken(() => vm.eval('null.x', 'cell.js'), { name: 'TypeError', message: /null/, stack: /cell\.js:1/ });
        await broken(() => vm.eval('let x = ;', 'bad.js'), { name: 'SyntaxError', stack: /bad\.js/ });
        await broken(() => vm.eval('throw 5'), { name: 'Error', message: '5', value: 5 });
        await broken(() => vm.eval('throw { get name() { throw 1 }, message: 2 }'), { message: 'the script threw an object' });
        await broken(() => vm.eval('throw new class extends Error { get name() { return "Mine" } }'), { name: 'Mine' });
        vm.global.set('bad', vm.hostFunction('bad', () => { throw new RangeError('host says no') }));
        same(vm.eval('try { bad() } catch (e) { [e instanceof RangeError, e.message, bad.name].join() }'), 'true,host says no,bad');
        vm.global.set('through', vm.hostFunction('through', f => f.call()));
        same(vm.eval('const thrown = {}; try { through(() => { throw thrown }) } catch (e) { e === thrown }'), true);
        await broken(() => vm.eval('through(() => { throw new TypeError("inner") })'), { name: 'TypeError', message: 'inner' });
        const error = await (async () => vm.eval('throw new Error("x")'))().catch(error => error);
        same([error instanceof GuestError, error.value instanceof Ref, error.value.get('message')], [true, true, 'x']);
        class Task extends Promise { get [Symbol.toStringTag]() { return 'Task'; } }
        for (const odd of [() => () => {}, async () => 1, async () => { throw new Error('nobody waits for this') }, () => Task.reject(new Error('nor for this'))]) {
            vm.global.set('odd', vm.hostFunction('odd', odd));
            same(vm.eval('try { odd() } catch (e) { e.name }'), 'TypeError');
        }
        same(vm.hostFunction('tagged', () => ({ [Symbol.toStringTag]: 'Promise', a: 1 })).call().json(), { a: 1 });
        vm.global.set('nothing', vm.hostFunction('nothing', function () { throw this }));
        same(vm.eval('try { nothing() } catch (e) { typeof e }'), 'undefined');
    },

    async 'vm: functions of the host can use the VM while a script waits'() {
        const vm = new Vm(), order = [];
        vm.global.set('visit', vm.hostFunction('visit', (n, f) => {
            order.push(n);
            if (n) vm.global.get('visit').call(undefined, n - 1, f);
            return f.call(undefined, n) + vm.eval('typeof visit').length;
        }));
        same(vm.eval('let sum = 0; Promise.resolve().then(() => sum += 100); [visit(3, n => sum += n), sum].join()'), '14,6');
        same(order, [3, 2, 1, 0]);
        vm.runJobs();
        same(vm.eval('sum'), 106);
        vm.global.set('jobs', vm.hostFunction('jobs', () => vm.runJobs()));
        await broken(() => vm.eval('jobs()'), { name: 'Error', message: /while a script waits/ });
        await broken(() => { vm.global.set('close', vm.hostFunction('close', () => vm.free())); vm.eval('close()'); }, { message: /still running/ });
        // Neither stack may overflow.
        let deep;
        for (const back of [f => f.call(), () => deep.eval('down()'), () => deep.global.get('down').call()]) {
            deep = new Vm();
            deep.global.set('again', deep.hostFunction('again', back));
            same(deep.eval('let depth = 0; var down = () => { depth++; again(down) }; try { down() } catch (e) { e.name + e.message }'), 'RangeErrorMaximum call stack size exceeded');
            same([deep.eval('depth >= 90'), deep.eval('1 + 1')], [true, 2]);
        }
    },

    async 'vm: jobs run in slices, and the host settles promises'() {
        const vm = new Vm();
        vm.eval('const log = []; (async () => { for (let i = 0; i < 5; i++) { log.push(i); await 0 } })(); const show = () => log.join()');
        const steps = [];
        while (vm.runJobs(1)) steps.push(vm.eval('show()'));
        same(steps.at(0), '0,1');
        same(vm.eval('show()'), '0,1,2,3,4');
        same(vm.runJobs(), false);
        const [good, bad] = [vm.deferred(), vm.deferred()];
        vm.global.set('good', good.promise), vm.global.set('bad', bad.promise);
        const result = vm.eval('Promise.allSettled([good, bad])');
        same([good.promise.outcome().state, vm.eval('1n') === 1n, vm.eval('({})').outcome()], ['pending', true, undefined]);
        good.resolve({ rows: [1] }), good.resolve(2), bad.reject(new TypeError('no'));
        vm.runJobs();
        const { state, value } = result.outcome();
        same([state, value.json()[0], value.get(1).get('reason').get('name')], ['fulfilled', { status: 'fulfilled', value: { rows: [1] } }, 'TypeError']);
        same(bad.promise.outcome().value.get('message'), 'no');
        vm.eval('Promise.resolve().then(() => { throw 1 }); Promise.resolve().then(() => log.push("next"))');
        vm.runJobs();
        same(vm.eval('log.at(-1)'), 'next');
        vm.eval('for (let i = 0; i < 3; i++) Promise.resolve().then(() => { log.push(i); throw 1 })');
        same([vm.runJobs(2), vm.eval('log.slice(-2).join()'), vm.runJobs(1), vm.runJobs(0), vm.eval('log.at(-1)')], [true, '0,1', false, false, 2]);
        // Resolving looks up `then`, which can settle the promise again, and the host may let go of its own handle before.
        const twice = vm.deferred();
        vm.global.set('twice', twice.promise), twice.promise.free();
        vm.global.set('again', vm.hostFunction('again', () => twice.reject(2)));
        await broken(() => twice.resolve(() => {}), { name: 'TypeError' });
        twice.resolve(vm.eval('({ get then() { again() }, first: true })'));
        const settled = vm.eval('twice.then(x => x.first, () => "rejected")');
        vm.runJobs();
        same(settled.outcome().value, true);
    },

    async 'vm: unhandled gives reasons once, without running jobs or reading properties'() {
        const vm = new Vm();
        vm.eval(`let ran = 0;
            const first = Promise.reject(42), late = Promise.reject(2), error = new Error('no');
            Object.defineProperty(error, 'message', { get() { ran++; return 'no' } });
            Promise.reject(error);
            late.catch(() => ran++)`);
        const reasons = vm.unhandled();
        same([reasons.length, reasons[0], reasons[1].reason instanceof Ref, vm.eval('ran')], [2, { reason: 42, cell: 0 }, true, 0]);
        same(vm.eval('e => e === error').call(undefined, reasons[1].reason), true);
        same(vm.unhandled(), []);
        vm.eval('first.catch(n => ran += n)');
        vm.runJobs();
        same(vm.eval('ran'), 43);
        vm.global.set('take', vm.hostFunction('take', () => vm.unhandled()[0].reason));
        same(vm.eval('Promise.reject("inside"); take()'), 'inside');
    },

    async 'vm: unhandled takes a hundred at a time and saves the rest'() {
        const vm = new Vm();
        vm.eval('for (let i = 0; i < 103; i++) Promise.reject(i)');
        same(vm.unhandled(), Array.from({ length: 100 }, (_, reason) => ({ reason, cell: 0 })));
        const { vm: next } = Vm.load(vm.save());
        next.collect();
        same(next.unhandled(), [100, 101, 102].map(reason => ({ reason, cell: 0 })));
        same(next.unhandled(), []);
        next.eval(`const s = 'x'.repeat(100000), rope = s + s;
            for (let i = 0; i < 13; i++) Promise.reject(rope)`);
        same(Array.from({ length: 4 }, () => next.unhandled().length), [6, 6, 1, 0]);
    },

    async 'vm: a getter that runs out of steps leaves no handle to the error'() {
        const vm = new Vm({ steps: 1e5 });
        await broken(() => vm.eval(`throw new class extends Error {
            get name() { globalThis.leaked = new WeakRef(this); for (;;); }
        }`), { name: 'StopError' });
        vm.eval('0'); // End the turn that kept the target alive.
        vm.collect();
        same(vm.eval('leaked.deref()'), undefined);
    },

    async 'vm: reading rejected strings in a host function leaves the script its memory'() {
        const vm = new Vm({ memoryBytes: 500000 });
        vm.global.set('take', vm.hostFunction('take', () => vm.unhandled().map(r => r.reason.length).join()));
        same(vm.eval(`const s = 'x'.repeat(35000), kept = [];
            for (let i = 0; i < 5; i++) kept.push(Promise.reject((s+s)+(s+s)));
            const lengths = take(); new ArrayBuffer(50000); lengths`), '140000,140000,140000,140000,140000');
    },

    async 'vm: unhandled frees lost handles and keeps the entire undelivered batch'() {
        const vm = new Vm({ memoryBytes: 500000 });
        const p = vm.eval(`let ran = 0;
            Object.defineProperty(InternalError.prototype, 'name', { get() { ran++; return 'oops' } });
            Promise.reject(new Uint8Array(100000)); Promise.reject({ n: 1 }); Promise.reject(2);
            Promise.resolve({})`);
        const fill = vm.eval('new Uint8Array(265000)');
        const rejected = vm.eval('Promise.reject({ n: 3 })');
        // Leave one handle for the first reason, but none for the second.
        vm.collect();
        let last;
        await broken(() => { for (;;) last = p.outcome().value }, { name: 'InternalError', message: 'out of memory' });
        await broken(() => rejected.outcome(), { name: 'InternalError', message: 'out of memory' });
        const before = vm.collect();
        last.free();
        const error = await (async () => vm.unhandled())().catch(e => e);
        same([error.name, error.message], ['Error', 'out of memory']);
        // The returned handle went to the error, but the list still owns the first reason.
        error.value.free();
        p.outcome().value.free();
        same(vm.collect() > before - 90000, true);
        fill.free();
        vm.collect();
        same(vm.eval('ran'), 0);
        const rest = vm.unhandled().map(r => r.reason);
        same([rest.length, rest[0].bytes().length, rest[1].get('n'), rest[2], rest[3]?.get('n')], [4, 100000, 1, 2, 3]);
        for (const reason of rest) reason.free?.();
        same(vm.collect() < before - 355000, true);
    },

    async 'vm: a script stops when the host says so or its limits end'() {
        let asked = 0;
        const vm = new Vm({ interrupt: () => ++asked > 50 });
        const error = await (async () => vm.eval('try { for (;;); } finally { globalThis.after = 1 }'))().catch(error => error);
        same([error instanceof StopError, error.name], [true, 'StopError']);
        asked = -1e9;
        same(vm.eval('typeof after'), 'undefined');
        asked = -1e9;
        vm.eval('for (let i = 0; i < 1024 * 1000; i++);');
        same(Math.round((asked + 1e9) / 100), 10, 'a question for 1,024 steps');
        // Calls of the host do not use up the turns of `interrupt`.
        asked = 0;
        vm.global.set('one', vm.hostFunction('one', () => 1));
        same(vm.eval('let sum = 0; for (let i = 0; i < 500; i++) sum += one(); sum'), 500);
        same(asked < 40, true, `asked ${asked} times`);
        await broken(() => new Vm({ interrupt: () => { throw new Error('a bug') } }).eval('for (;;);'), { name: 'Error', message: 'a bug' });
        await broken(() => new Vm({ steps: 1e5 }).eval('for (;;);'), { name: 'StopError' });
        // A function of the host that catches the stop of what it ran does not save the script around it.
        for (const [source, expected] of [['for (;;);', { name: 'StopError' }], ['late()', { name: 'Error', message: 'a bug' }]]) {
            let late = false;
            const vm = new Vm({ steps: 1e5, now: () => { if (late) throw new Error('a bug'); return 0 } });
            vm.global.set('late', vm.hostFunction('late', () => { late = true; vm.eval('Date.now()') }));
            vm.global.set('hide', vm.hostFunction('hide', () => { try { vm.eval(source) } catch {} return 5 }));
            await broken(() => vm.eval('hide(); globalThis.after = 1'), expected, source);
            late = false;
            same(vm.eval('typeof after'), 'undefined', source);
        }
        let calls = 0;
        const failed = new Vm({ log: () => { throw new Error('a bug') } });
        failed.global.set('one', failed.hostFunction('one', () => { calls++; }));
        await broken(() => failed.eval('console.log(1); one()'), { name: 'Error', message: 'a bug' });
        same(calls, 0, 'calls of the host after it threw');
        const source = `throw new class extends Error {
            get name() { globalThis.leaked = new WeakRef(this); console.log(1) }
        }`;
        failed.global.set('inside', failed.hostFunction('inside', () => failed.eval(source)));
        for (const script of [source, 'inside()']) {
            await broken(() => failed.eval(script), { name: 'Error', message: 'a bug' });
            failed.eval('0');
            failed.collect();
            same(failed.eval('leaked.deref()'), undefined, script);
        }
        const stopped = new Vm({ steps: 1e5 }), loop = stopped.eval('n => { while (n--); return 1 }');
        for (let i = 0; i < 5; i++) same(loop.call(undefined, 6e4), 1, 'each call has all steps');
        let evals = 0;
        stopped.global.set('one', stopped.hostFunction('one', () => (evals++ < 1e5 ? stopped.eval('1') : 'never stops')));
        await broken(() => stopped.eval('while (one() === 1);'), { name: 'StopError' }, 'a loop that lets the host evaluate');
        stopped.global.set('inner', stopped.hostFunction('inner', () => stopped.eval('for (;;);')));
        await broken(() => stopped.eval('try { inner() } catch { 1 }'), { name: 'StopError' }, 'a stop below a function of the host');
        await broken(() => new Vm({ memoryBytes: 1e6 }).eval('const all = []; for (;;) all.push("x".repeat(1000) + all.length)'), { name: 'InternalError', message: 'out of memory' });
        same(new Vm().eval('const f = n => f(n + 1); try { f(0) } catch (e) { e instanceof RangeError && e.message }'), 'Maximum call stack size exceeded');
        same(new Vm().eval('let depth = 0; const g = () => { depth++; [1].map(g) }; try { g() } catch {} depth >= 250'), true);
        await broken(() => new Vm({ codeFromStrings: false }).eval('eval("1")'), { name: 'EvalError' });
        same(new Vm({ typescript: true }).eval('const n: number = 1; n'), 1);
        for (const options of [{ step: 1 }, { nativeDepth: 601 }, { interrupt: 1 }, { timeZone: 'Nowhere/Else' }, { maxCalls: 1 }]) await broken(() => new Vm(options), { name: /TypeError|RangeError/ }, Object.keys(options)[0]);
    },

    async 'vm: the host has the clock, the zone, the seed and the console'() {
        const lines = [], zoned = new Vm({ timeZone: 'Europe/Berlin', now: () => 1719835200123, log: (line, stream) => lines.push([stream, line]) });
        same(zoned.eval('const d = new Date(); [d.getHours(), d.getUTCHours(), d.getTimezoneOffset(), new Date(2024, 0, 1).toISOString(), Temporal.Now.timeZoneId(), Intl.DateTimeFormat().resolvedOptions().timeZone].join()'),
            '14,12,-120,2023-12-31T23:00:00.000Z,Europe/Berlin,Europe/Berlin');
        zoned.eval('console.log("a", { b: 1 }); console.error("c")');
        same(lines, [['stdout', 'a { b: 1 }'], ['stderr', 'c']]);
        same(new Vm({ now: () => 0 }).eval('[String(new Date()), typeof console, typeof print].join()'), 'Thu Jan 01 1970 00:00:00 GMT+0000,undefined,undefined');
        // What V8 says with this zone. Its clocks changed at 23:50:39 in 1911, and its last day ends after that of UTC.
        const minutes = new Vm({ timeZone: 'America/St_Johns' });
        same(minutes.eval(`['30:59', '31:00', '30:59'].map(time => new Date('2007-03-11T03:' + time + 'Z').getHours()).join()`), '0,1,0', 'clocks that change at 00:01');
        const paris = new Vm({ timeZone: 'Europe/Paris', now: () => 0 });
        for (const [source, expected] of Object.entries({
            '[38, 39].map(s => new Date(`1911-03-10T23:50:${s}Z`).getSeconds()).join()': '59,39', 'new Date(275760, 8, 13).getTime()': 8639999992800000,
            'new Date(8.64e15).getHours()': 2, 'String(new Date(8.64e15))': 'Sat Sep 13 275760 02:00:00 GMT+0200', 'new Date("+275760-09-13T02:00").getTime()': 8.64e15,
            'Date.parse("+275760-09-13T02:01")': NaN, 'new Date(0).setHours(1e10)': NaN, 'new Date(8.64e15 + 1).getHours()': NaN, 'new Date(8.64e15).setHours(2, 0, 0, 1)': NaN,
            'new Date(-8.64e15).toISOString()': '-271821-04-20T00:00:00.000Z', 'new Date(-8.64e15).getDate()': 20, '[new Date(2024, 2, 31, 2, 30), new Date(2024, 9, 27, 2, 30)].map(d => d.toISOString()).join()': '2024-03-31T01:30:00.000Z,2024-10-27T00:30:00.000Z',
        })) same(paris.eval(source), expected, source);
        const draw = seed => new Vm({ seed }).eval('[Math.random(), Math.random()].join()');
        same([draw(7) === draw(7), draw(0) === draw(1), draw(0) === draw(0)], [true, false, true]);
    },

    async 'vm: a script can do without Intl'() {
        const vm = new Vm({ intl: false });
        same(vm.eval('typeof Intl + typeof Temporal + "b".localeCompare("a")'), 'undefinedundefined1');
        await broken(() => vm.eval('new Date(0).toLocaleString()'), { name: 'TypeError', message: /this host has no Intl/ });
        const alone = new core.Vm({ ...modules(), intl: () => { throw new Error('nothing needs it') } });
        same(alone.eval('"b".localeCompare("a")'), 1);
        // As a sandbox does that freezes everything a script can reach.
        same(alone.eval(`const seen = new Set(), todo = [Intl, Temporal];
            for (const value of todo) if (Object(value) === value && !seen.has(value)) {
                seen.add(value);
                todo.push(Object.getPrototypeOf(value), ...Object.values(Object.getOwnPropertyDescriptors(value)).flatMap(d => [d.value, d.get, d.set]));
                Object.freeze(value);
            }
            [typeof Intl, Object.isFrozen(Temporal.PlainDate.prototype.with), seen.size > 250].join()`), 'object,true,true');
        const { cause } = await (async () => alone.eval('new Intl.NumberFormat("de")'))().catch(error => error);
        same([cause.message, cause.cause.message], ['intl.wasm could not be loaded', 'nothing needs it']);
    },

    async 'vm: a missing module prevents saving and loading but does not stop the VM'() {
        const options = { ...modules(), extras: () => { throw new Error('no room') } };
        const failure = { name: 'Error', message: 'extras.wasm could not be loaded', cause: { message: 'no room' } };
        const vm = new core.Vm(options);
        vm.eval('globalThis.x = 41');
        await broken(() => vm.save(), failure);
        same(vm.eval('++x'), 42);
        const saved = new Vm().save();
        await broken(() => core.Vm.load(saved, options), failure);
        same(vm.eval('x'), 42);
    },

    async 'vm: the loaded state needs room for the global handle too'() {
        const original = new Vm();
        original.eval('let bytes = new Uint8Array(100000); 0');
        const state = original.save();
        // Find the boundary without assuming a particular size for the built-ins.
        let low = 100000, high = 500000;
        while (low + 1 < high) {
            const memoryBytes = Math.floor((low + high) / 2);
            try {
                Vm.load(state, { memoryBytes, seed: 1 }).vm.free();
                high = memoryBytes;
            } catch (error) {
                same([error.name, error.reason], ['StateError', 'limits'], String(memoryBytes));
                low = memoryBytes;
            }
        }
        for (const seed of [undefined, 1]) {
            await broken(() => Vm.load(state, { memoryBytes: low, seed }), { name: 'StateError', reason: 'limits' });
            Vm.load(state, { memoryBytes: high, seed }).vm.free();
        }
        const failure = new GuestError('setter');
        class CustomVm extends Vm { set global(value) { throw failure } }
        await broken(() => CustomVm.load(state), { value: 'setter' });
    },

    async 'vm: a seed starts independent runs from the same frozen template'() {
        const original = new Vm({ seed: 3, webGlobals: true, now: () => 5000 });
        original.global.set('ask', original.hostFunction('ask', () => 0));
        // Visit prototypes and both halves of accessors without invoking them. Return a description we can
        // compare after loading, including whether two properties still point at the same object.
        const describe = original.eval(`(freeze => {
            const ids = new Map(), objects = [], rows = [];
            function id(value) {
                if (Object(value) !== value) return String(value);
                if (!ids.has(value)) { ids.set(value, objects.length); objects.push(value) }
                return ids.get(value);
            }
            id(Array); id(Object.getPrototypeOf([][Symbol.iterator]()));
            for (const object of objects) {
                if (freeze) Object.freeze(object);
                const props = Reflect.ownKeys(object).map(key => {
                    const d = Object.getOwnPropertyDescriptor(object, key);
                    return [String(key), d.enumerable, d.configurable, d.writable, id(d.value), id(d.get), id(d.set)];
                });
                rows.push([id(Object.getPrototypeOf(object)), Object.isExtensible(object), props]);
            }
            return JSON.stringify(rows);
        })`);
        const expected = describe.call(undefined, true);
        const count = original.eval('Math.random(); let n = 0; () => ++n + ask()');
        const state = original.save({ describe, count });
        let now = 100, stop = false;
        const a = Vm.load(state, { seed: 0, webGlobals: true, now: () => now, functions: () => () => 10, interrupt: () => stop });
        now = 101; // The first call starts the clock, not the load.
        same(a.refs.describe.call(undefined, false), expected);
        now += 7;
        same(a.refs.count.call(), 11);
        a.vm.eval('globalThis.x = 1; Reflect.set(Array.prototype, "x", 2); Promise.resolve().then(() => ++x)');
        const b = Vm.load(state, { seed: 8n, webGlobals: true, now: () => 20, timeZone: 'America/Los_Angeles', functions: () => () => 20 });
        same(b.refs.count.call(), 21);
        same(b.vm.eval('[typeof x, typeof [].x, Date.now(), performance.now(), new Date(0).getTimezoneOffset()]').json(), ['undefined', 'undefined', 20, 0, 480]);
        same(a.vm.eval('[x, Date.now(), performance.now(), new Date(0).getTimezoneOffset()]').json(), [1, 108, 7, 0]);
        for (const [vm, seed] of [[a.vm, 0], [b.vm, 8n]]) {
            const draw = '[Math.random(), Math.random()].join()';
            same(vm.eval(draw), new Vm({ seed }).eval(draw));
        }
        stop = true;
        await broken(() => a.vm.eval('for (;;) {}'), { name: 'StopError' });
        same(b.refs.count.call(), 22);
    },

    async 'vm: a template cannot carry unhandled rejections into another run'() {
        for (const cell of [0, 1]) {
            const vm = new Vm();
            if (cell) vm.evalCell('throw "old"');
            else vm.eval('Promise.reject("old")');
            vm.runJobs();
            const state = vm.save();
            await broken(() => Vm.load(state, { seed: 0 }), { name: 'StateError', reason: 'limits' });
            const next = Vm.load(state).vm;
            same(next.unhandled(), [{ reason: 'old', cell }]);
            same(Vm.load(next.save(), { seed: 0 }).vm.unhandled(), []);
        }
    },

    async 'vm: refuse a bad or busy template before binding a host function'() {
        const vm = new Vm({ steps: 100000 });
        vm.global.set('ask', vm.hostFunction('ask', () => vm.wait()));
        const state = vm.save();
        let bound = 0;
        const refuse = (bytes, options = {}, reason = 'limits') => broken(
            () => Vm.load(bytes, { seed: 7, functions: () => { bound++ }, ...options }), { name: 'StateError', reason });
        await refuse(state.slice(0, -1), {}, 'damaged');
        for (const flags of [{ webGlobals: true }, { intl: false }, { typescript: true }, { codeFromStrings: false }, { memoryBytes: 50000 }]) await refuse(state, flags);
        const loop = 'for (let i = 0; i < 200000; i++); 42';
        await broken(() => Vm.load(state, { seed: 0, steps: 1000 }).vm.eval(loop), { name: 'StopError' });
        same(Vm.load(state, { seed: 0, steps: 1000000 }).vm.eval(loop), 42);
        vm.eval('Promise.resolve().then(() => 1)');
        await refuse(vm.save());
        vm.runJobs();
        vm.eval('Math.random(); ask(); Math.random()');
        const parked = vm.save();
        await refuse(parked);
        same(bound, 0);
        same(Vm.load(parked).vm.goOn(() => 1), vm.goOn(() => 1));
    },

    async 'vm: a saved VM goes on in another one'() {
        const lines = [], log = line => lines.push(line);
        const vm = new Vm({ seed: 3, now: () => 5000, webGlobals: true, log }), calls = [];
        vm.global.set('ask', vm.hostFunction('ask', n => { calls.push(['old', n]); return n + 1 }));
        const { promise, resolve } = vm.deferred(), done = vm.deferred();
        vm.global.set('later', promise);
        const count = vm.eval(`class Counter { #n = 0; up() { return this.#n += ask(1) } }
            const counter = new Counter(), text = 'zażółć \ud83d'; counter.up(); Math.random();
            let got; later.then(value => got = [value, counter.up(), text.length]); Promise.resolve().then(() => print('a job'));
            () => counter.up()`), symbol = vm.eval('Symbol("key")');
        same(count.call(), 4);
        const state = vm.save({ count, later: promise, symbol, done: done.promise });
        const load = (bytes, options) => Vm.load(bytes, { now: () => 6000, webGlobals: true, log, functions: name => n => { calls.push([name, n]); return n + 1 }, ...options });
        const { vm: next, refs } = load(state), { vm: twin } = load(new Uint8Array(new Uint8Array([0, ...state]).subarray(1)));
        // Both go on alike, and the first one is as it was.
        for (const [at, other, finish] of [[vm, 'old', resolve], [next, 'ask', next.deferred(refs.later).resolve]]) {
            finish('here');
            same(at.runJobs(), false);
            same([at.eval('got').json(), calls.at(-1)], [['here', 6, 8], [other, 1]]);
        }
        same(lines, ['a job', 'a job']);
        same([next, twin, vm].map(at => at.eval('Math.random()')).every((n, _, all) => n === all[0]), true);
        same([refs.count.call(), refs.count.type, refs.symbol.type, refs.done.outcome().state, next.eval('performance.now()')], [8, 'function', 'symbol', 'pending', 1000]);
        same(next.eval('new Intl.NumberFormat("de").format(1234.5)'), '1.234,5');
        // A handle of the old VM that nobody named is gone, and a new one can be made.
        same(next.eval('({ a: 1 })').json(), { a: 1 });
        const again = load(next.save({ count: refs.count }));
        same(again.refs.count.call(), 10);
        await broken(() => again.vm.save({ count }), { name: 'TypeError', message: /another VM/ });
        const inside = new Vm();
        inside.global.set('save', inside.hostFunction('save', () => { inside.save() }));
        await broken(() => inside.eval('save()'), { message: 'the VM is still running a script' });
        // Nothing that is damaged or too large gets in.
        for (let i = 0; i < state.length; i += 61) await broken(() => load(state.with(i, state[i] ^ 4)), { name: 'StateError', reason: 'damaged' }, `byte ${i}`);
        for (const end of [0, 7, 40, state.length - 1]) await broken(() => load(state.slice(0, end)), { name: 'StateError', reason: 'damaged' });
        await broken(() => load(state, { memoryBytes: 50_000 }), { name: 'StateError', reason: 'limits' });
        await broken(() => Vm.load('text'), { name: 'TypeError' });
        // As the slice of a Buffer does.
        class Shared extends Uint8Array { slice(...range) { return this.subarray(...range) } }
        same(load(new Shared(Uint8Array.from([...Array(10), ...state]).buffer, 10)).vm.eval('1'), 1);
        // A seed counts even if nobody has drawn yet.
        const drawn = new Vm({ seed: 123 });
        same(load(drawn.save()).vm.eval('Math.random()'), drawn.eval('Math.random()'));
    },

    async 'vm: a promise of the host is settled once, also after a restore'() {
        const vm = new Vm(), a = vm.deferred(), b = vm.deferred();
        vm.global.set('a', a.promise);
        vm.eval('let got = []; a.then(value => got.push(value))');
        a.resolve(b.promise);
        vm.runJobs();
        const { vm: next, refs } = Vm.load(vm.save({ a: a.promise, b: b.promise }));
        for (const [at, first, second] of [[vm, a, b], [next, next.deferred(refs.a), next.deferred(refs.b)]]) {
            first.resolve(5);       // It already waits for the other one.
            at.runJobs();
            if (at === next) refs.b.free();
            second.resolve(10);
            next.runJobs();
            at.runJobs();
            same(at.eval('got').json(), [10]);
        }
        const twice = next.deferred(), again = next.deferred(twice.promise);
        again.reject(1);
        twice.resolve(2);
        same(twice.promise.outcome(), { state: 'rejected', value: 1 });
        await broken(() => next.deferred(next.eval('Promise.resolve()')), { name: 'TypeError', message: /did not make this promise/ });
        for (const nothing of [null, false, 0]) await broken(() => next.deferred(nothing), { name: 'TypeError' });
        await broken(() => next.deferred(refs.b), { name: 'TypeError', message: /already freed/ });
        await broken(() => new Vm().deferred(next.global), { name: 'TypeError', message: /another VM/ });
        await broken(() => next.deferred(next.global), { name: 'TypeError', message: /did not make this promise/ });
    },

    async 'vm: structuredClone copies a graph, not a tree'() {
        same(new Vm().eval('typeof structuredClone'), 'undefined');
        const vm = new Vm({ webGlobals: true });
        vm.eval(`const a = [,1,,], bytes = new Uint8Array([4,5,6]), rx = /x/gi;
            rx.lastIndex = 3;
            const obj = { a, bytes, rx, view: new DataView(bytes.buffer,1), map:new Map([[a,new Set([a])]]),
                e:new TypeError('bad',{cause:a}), get z(){ return a }, [Symbol()]:1 };
            obj.self = obj; const b = structuredClone(obj); bytes[1]=8`);
        const { vm: next } = Vm.load(vm.save(), { webGlobals: true });
        same(next.eval(`[b.self===b,b!==obj,b.a!==a,b.a.length,0 in b.a,b.a[1],2 in b.a,b.z===b.a,
            b.bytes.buffer===b.view.buffer,b.view.getUint8(0),b.map.get(b.a).has(b.a),
            b.e instanceof TypeError,b.e.message,b.e.cause===b.a,b.rx,b.rx.lastIndex].join()`),
            'true,true,true,3,false,1,false,true,true,5,true,true,bad,true,/x/gi,0');
        same(next.eval(`structuredClone([new Date(123),Object(1),Object(true),Object('s'),Object(7n),-0,undefined])
            .map(x=>Object.is(x,-0)?'-0':x?.valueOf()).join()`), '123,1,true,s,7,-0,');
        same(next.eval(`[()=>1, Symbol(), Promise.resolve(), new WeakMap(), new Proxy({},{})].map(x=>{
            try { structuredClone(x) } catch(e) { return e instanceof DOMException && e.name==='DataCloneError' && e.code===25 }
        }).every(Boolean)`), true);
        same(next.eval(`try { structuredClone(0,{transfer:[]}) } catch(e) { e.name }`), 'TypeError');
        same(next.eval(`class NotFound extends TypeError {}
            let reads = 0;
            const renamed = Object.defineProperty(new Error(), 'name', {get(){reads++;return 'RangeError'}});
            const other = Object.assign(new TypeError(), {name:'NotFound'});
            const dom = structuredClone(new DOMException('late','AbortError'));
            [structuredClone(new NotFound()) instanceof TypeError, structuredClone(renamed) instanceof RangeError,
             reads, structuredClone(other).constructor === Error, dom instanceof DOMException, dom.name, dom.message, dom.code].join()`),
            'true,true,1,true,true,AbortError,late,20');
    },

    async 'vm: UTF-8 streams can stop inside a character'() {
        same(new Vm().eval('[typeof TextEncoder,typeof TextDecoder].join()'), 'undefined,undefined');
        const options = { intl: false, webGlobals: true };
        const vm = new Vm(options);
        same(vm.eval(`const e = new TextEncoder(), d = new TextDecoder(' UTF8 '), a = new Uint8Array(5);
            e.encode('x\\ud800🌳').join()`), '120,239,191,189,240,159,140,179');
        same(vm.eval(`e.encodeInto('x🌳b',a)`).json(), {read:3,written:5});
        same(vm.eval(`e.encodeInto('x🌳b',a.subarray(1))`).json(), {read:1,written:1});
        same(vm.eval(`a.join()`), '120,120,159,140,179');
        same(vm.eval(`const decode = (...a) => d.decode(new Uint8Array(a), {stream:true}); decode(239,187)`), '');
        same(vm.eval('decode(191,240,159)'), '');
        const { vm: next } = Vm.load(vm.save(), options);
        same(next.eval(`decode(140,179)+d.decode()`), '🌳');
        same(next.eval(`[[224,128,128],[193,97],[240,144,128],[237,160,128],[239,187,191,97]]
            .map(a=>d.decode(new Uint8Array(a).buffer)).join()`), '���,�a,�,���,a');
        same(next.eval(`new TextDecoder('utf-8',{ignoreBOM:true}).decode(new DataView(e.encode('\\ufeffa').buffer))`), '\ufeffa');
        same(next.eval(`try { new TextDecoder(undefined,{fatal:true}).decode(new Uint8Array([194])) } catch(e){e.name}`), 'TypeError');
        same(next.eval(`try { new TextDecoder('latin1') } catch(e){ e.name + ':' + e.message }`), 'RangeError:TextDecoder supports only UTF-8');
        same(next.eval(`const fatal = new TextDecoder('utf-8',{fatal:true});
            [true,false].map(stream=>{
                fatal.decode(e.encode('a'),{stream:true});
                try { fatal.decode(new Uint8Array([255]),{stream}) } catch {}
                return fatal.decode(e.encode('\\ufeffC'));
            }).join()`), 'C,C');
        same(next.eval(`const buf = new ArrayBuffer(4), view = new DataView(buf), bytes = new Uint8Array(buf);
            buf.transfer(); [d.decode(buf),d.decode(view),d.decode(bytes),e.encodeInto('abc',bytes)]`).json(),
            ['', '', '', {read:0,written:0}]);
        same(next.eval(`[e,d].map(x=>{try {structuredClone(x)} catch(err) {return err.message}}).join()`),
            'cannot clone a TextEncoder,cannot clone a TextDecoder');
        same(new Vm({...options, memoryBytes:32*1024**2, steps:10000000}).eval(
            `new TextEncoder().encode('x'.repeat(8*1024*1024)).length`), 8*1024*1024);
    },

    async 'vm: a cloned value, decoder and UUID sequence survive a pause'() {
        same(new Vm().eval('typeof crypto'), 'undefined');
        const options = { webGlobals: true, seed: 12, intl: false };
        const vm = new Vm(options);
        same(vm.eval('typeof crypto.getRandomValues'), 'undefined');
        vm.global.set('stop', vm.hostFunction('stop', () => vm.wait()));
        vm.eval(`const id = crypto.randomUUID(), d = new TextDecoder(), bytes = structuredClone(new Uint8Array([172]));
            d.decode(new Uint8Array([226,130]),{stream:true}); stop(); [id, d.decode(bytes), crypto.randomUUID()].join()`);
        const state = vm.save();
        await broken(() => Vm.load(state, options), { name: 'StateError', reason: 'limits' });
        const { vm: next } = Vm.load(state, { webGlobals: true, intl: false });
        const result = next.goOn(() => 0);
        same(vm.goOn(() => 0), result);
        const [first, value, second] = result.split(',');
        same([value, first !== second], ['€', true]);
        for (const id of [first,second]) same(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/.test(id), true);
    },

    async 'vm: URL resolves a base and keeps its components on restore'() {
        same(new Vm().eval('typeof URL'), 'undefined');
        const options = { intl: false, webGlobals: true };
        const vm = new Vm(options);
        const parse = vm.eval('URL.parse');
        for (const [input, base, href] of [
            ['../%2e/a b?one=1#x', 'https://EXAMPLE.org:443/a/b/c', 'https://example.org/a/a%20b?one=1#x'],
            ['http://user:p@ss@0x7f.1:80', undefined, 'http://user:p%40ss@127.0.0.1/'],
            ['http://[::ffff:192.0.2.128]/', undefined, 'http://[::ffff:c000:280]/'],
            ['file://localhost/c|/../foo', undefined, 'file:///c:/foo'],
            ['https://XN--FA-HIA.DE/?#', undefined, 'https://xn--fa-hia.de/?#'],
            ['http://[::1::2]', undefined, null], ['https://example.org:65536', undefined, null],
        ]) {
            const url = parse.call(undefined, input, base);
            same(url === null ? null : url.get('href'), href, input);
            url?.free();
        }
        same(vm.eval(`try { new URL('https://é.test') } catch(e) { e instanceof TypeError && /ASCII/.test(e.message) }`), true);
        vm.eval(`const u = new URL('https://a:b@EXAMPLE.org:8000/a?b#c')`);
        const { vm: next } = Vm.load(vm.save(), options);
        same(next.eval(`[u instanceof URL,u.origin,u.host,u.username,u.password,u.pathname,u.search,u.hash,JSON.stringify(u)].join()`),
            'true,https://example.org:8000,example.org:8000,a,b,/a,?b,#c,"https://a:b@example.org:8000/a?b#c"');
        same(next.eval(`URL.canParse('xyz','https://example.org') && !URL.canParse('xyz')`), true);
        same(next.eval('u').json(), 'https://a:b@example.org:8000/a?b#c');
        const changed = next.eval(`let calls = 0; u.toJSON = () => ++calls; u`);
        await broken(() => changed.json(), { name: 'TypeError', message: /toJSON/ });
        same(next.eval('calls'), 0);
        same(next.eval(`const t = new URL('http://h/p?q#f'), params = t.searchParams;
            t.search='\\n'; const empty=t.href; t.search='\\n?a=1'; const query=t.href;
            t.hash='\\t'; const blank=t.href; t.hash='\\n#a'; [empty, query, [...params], blank, t.href]`).json(),
            ['http://h/p?#f','http://h/p??a=1#f',[['?a','1']],'http://h/p??a=1#','http://h/p??a=1##a']);
        await broken(() => new Vm({ ...options, steps: 5000 }).eval(`new URL('https://example.org/'+'a'.repeat(100000))`), {message:/interrupted/});
        let left = Infinity;
        const stop = new Vm({ ...options, interrupt: () => --left === 0 });
        stop.eval(`const u=new URL('http://h/?a=1'), p=u.searchParams`);
        for (const poll of [1,2]) {
            stop.global.set('arm', stop.hostFunction('arm', () => { left = poll; }));
            await broken(() => stop.eval(`arm(); u.search='?b=2'`), {message:/interrupted/});
            same(stop.eval('[u.href,String(p)].join()'), 'http://h/?a=1,a=1');
        }
    },

    async 'vm: URL and its live search parameters keep a half-read iterator'() {
        const options = { intl: false, webGlobals: true };
        const vm = new Vm(options);
        same(new Vm().eval('typeof URLSearchParams'), 'undefined');
        same(vm.eval(`const u = new URL('http://example.org/?z=3&a=1&a=2'), p = u.searchParams;
            p.sort(); const it = p.entries(); it.next().value.join()`), 'a,1');
        same(vm.eval(`[u,p].map(x=>{try {structuredClone(x)} catch(err) {return err.message}}).join()`),
            'cannot clone a URL,cannot clone a URLSearchParams');
        const { vm: next } = Vm.load(vm.save(), options);
        same(next.eval(`p.append('x', ' +'); [p===u.searchParams, [...it], u.href]`).json(),
            [true, [['a','2'],['z','3'],['x',' +']], 'http://example.org/?a=1&a=2&z=3&x=+%2B']);
        same(next.eval(`u.search = 'b=x&b=y&b=z'; p.delete('b','y'); [p.size,p.getAll('b'),p.has('b','x'),p.has('b','y')]`).json(), [2,['x','z'],true,false]);
        same(next.eval(`u.href='https://example.net/?q=a+b';u.host='EXAMPLE.COM:443';u.pathname='a/../c d';
            p.set('q',p.get('q')+'!'); [p===u.searchParams,u.href].join()`), 'true,https://example.com/c%20d?q=a+b%21');
        same(next.eval(`const copy = new URLSearchParams(p), pairs = new URLSearchParams([['a','1'],['a','2']]);
            const seen=[];pairs.forEach((v,k,self)=>{seen.push(k+v); if(v==='1')self.append('b','3')});
            [String(copy),String(new URLSearchParams({x:'~'})),seen,[...pairs.keys()],[...pairs.values()]]`).json(),
            ['q=a+b%21','x=%7E',['a1','a2','b3'],['a','a','b'],['1','2','3']]);
        same(next.eval(`[['ab','cd'],[['a','b'],'cd'],{[Symbol()]:1}].every(input=>{
            try { new URLSearchParams(input) } catch(e) { return e instanceof TypeError }
        })`), true);
        same(next.eval(`String(new URLSearchParams({'\\ud800':1,b:2,'\\ud801':3}))`), '%EF%BF%BD=3&b=2');
        same(next.eval(`const log = [], record = new Proxy({get a(){delete this.c;return 1}, b:2, c:3}, {
            getOwnPropertyDescriptor(t,k){log.push('desc '+k);return Reflect.getOwnPropertyDescriptor(t,k)},
            get(t,k){if(typeof k==='string')log.push('get '+k);return t[k]}
        }); [String(new URLSearchParams(record)),log.join()]`).json(), ['a=1&b=2','desc a,get a,desc b,get b,desc c']);
        for (const script of [`new URL('https://example.org/').search = s`, `new URLSearchParams(s)`, `p.append('x',s)`]) {
            const source = `const s='x'.repeat(100000), p=new URLSearchParams(); ${script}; 1`;
            await broken(() => new Vm({ ...options, steps: 5000 }).eval(source), {message:/interrupted/});
            await broken(() => new Vm({ ...options, memoryBytes: 400000 }).eval(source), {message:/out of memory/});
            same(new Vm({ ...options, memoryBytes: 4000000 }).eval(source), 1);
        }
    },

    async 'vm: the web globals are there on request'() {
        const plain = new Vm().eval('[typeof queueMicrotask, typeof atob, typeof btoa, typeof performance, typeof DOMException].join()');
        same(plain, 'undefined,undefined,undefined,undefined,undefined');
        let now = 1000;
        for (const log of [undefined, () => {}]) {
            now = 1000;
            const late = new Vm({ webGlobals: true, now: () => now, log });
            now = 1001;
            same(late.eval('performance.now()'), 1);
        }
        now = 1000;
        const vm = new Vm({ webGlobals: true, now: () => now });
        same(vm.eval('[btoa("a\\xff"), atob(" YWI = "), atob("YWI").length, performance.now()].join("|")'), 'Yf8=|ab|2|0');
        now = 1010.5;
        same(vm.eval('performance.now()'), 10.5);
        now = 5;
        same(vm.eval('performance.now()'), 10.5, 'a clock that runs backwards');
        same(vm.eval(`const tell = f => { try { f() } catch (e) { return [e instanceof DOMException, e instanceof Error, e.name, e.code].join() } };
            [tell(() => btoa("木")), tell(() => atob("a"))].join(";")`), 'true,true,InvalidCharacterError,5;true,true,InvalidCharacterError,5');
        same(vm.eval('const e = new DOMException("late", "AbortError"); [e.name, e.message, e.code, String(e)].join()'), 'AbortError,late,20,AbortError: late');
        same(vm.eval('e.code = 1; [e.code, Object.prototype.toString.call(e), Object.keys(e).length].join()'), '20,[object DOMException],0');
        same(vm.eval('[atob, btoa, queueMicrotask].map(f => { try { f() } catch (e) { return e.name } }).join() + btoa(undefined)'), 'TypeError,TypeError,TypeErrordW5kZWZpbmVk');
        vm.eval('const order = []; Promise.resolve().then(() => order.push(1)); queueMicrotask(() => order.push(2)); order.push(0)');
        vm.runJobs();
        same(vm.eval('order.join()'), '0,1,2');
        same(vm.eval('try { queueMicrotask(1) } catch (e) { e.name }'), 'TypeError');
    },
});
