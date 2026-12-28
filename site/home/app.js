import WORD from './word.json';
import { paintCode } from './hl.js';
import { SCN, TH, calm } from './wordmark.js';
import { fallback as FALLBACK } from './cells.js';
import cells from './cells.js?raw';
import agent from './ci.txt?raw';
import { connect } from './connect.js';
import Worker from './engine.js?worker';

const $ = (id) => document.getElementById(id);
const samples = $('samples').dataset;
const engine = connect(new Worker());

// 1. Hero: the script in the editor returns one tone per cell; the page only dithers it.
{
    const src = $('src'),
        stat = $('heroStat'),
        stage = $('stage'),
        cv = stage.firstElementChild,
        x = cv.getContext('2d'),
        ORIGINAL = cells.slice(cells.indexOf('\n') + 1, cells.lastIndexOf('return frame'));
    const INK = [
        [10, 9, 9],
        [60, 9, 18],
        [133, 18, 36],
        [220, 32, 60],
        [255, 107, 112],
    ];
    src.value = ORIGINAL;
    let W = 0,
        H = 0,
        s = 3,
        t = 6,
        busy = false,
        ok = false,
        broken = false,
        seen = true,
        times = [],
        shown = 0,
        gen = 0;
    const layout = () => {
        const dpr = devicePixelRatio || 1,
            phone = innerWidth <= 820,
            stacked = innerWidth <= 1180,
            copy = document.querySelector('.copy').getBoundingClientRect();
        if (!stacked) stage.style.left = copy.right + 20 + 'px';
        else stage.style.left = '';
        const slot = document.querySelector('.slot').clientWidth * dpr;
        s = Math.max(1, phone ? Math.floor(slot / WORD.w) : Math.round((slot / WORD.w) * 0.98));
        const w = Math.floor((stage.clientWidth * dpr) / s),
            h = Math.floor((stage.clientHeight * dpr) / s);
        if (w === W && h === H) return false;
        W = w;
        H = h;
        cv.width = W;
        cv.height = H;
        cv.style.width = (W * s) / dpr + 'px';
        cv.style.height = (H * s) / dpr + 'px';
        return true;
    };
    // Where the browser refuses WebAssembly, the page's own JavaScript draws the original script, and says so.
    let own = null;
    const stuck = () => {
        own = true;
        src.readOnly = true;
        $('reset').hidden = true;
        stat.className = 'stat';
        stat.textContent = 'The WebAssembly engine couldn’t load. The browser is drawing the original cells instead.';
    };
    const load = async () => {
        if (own) {
            own = FALLBACK(W, H);
            ok = true;
            return draw(0);
        }
        const call = await engine,
            g = ++gen,
            r = await call('load', `const W=${W},H=${H};` + src.value);
        if (g !== gen) return;
        broken = !!r.error;
        if (r.error) {
            stat.className = 'stat bad';
            stat.textContent = r.error;
        } else {
            ok = true;
            times = [];
            shown = 0;
            await draw(0);
        }
    };
    const draw = async (d) => {
        if (busy || !ok || !W) return;
        busy = true;
        const w = W,
            h = H,
            r = own ? { px: own((t += d)) } : await (await engine)('frame', (t += d), w * h);
        busy = false;
        if (r.error !== undefined) {
            ok = false;
            stat.className = 'stat bad';
            stat.textContent = r.error;
            return;
        }
        if (w !== W || h !== H) return;
        const im = x.createImageData(w, h);
        for (let y = 0, i = 0; y < h; y++) {
            const fade = Math.min(1, Math.max(0, (y - (innerWidth > 1180 ? 20 : 0)) / 16), (h - y) / 20);
            for (let a = 0; a < w; a++, i++) {
                const v = (r.px[i] / 255) * 4 * fade * Math.min(1, a / 14),
                    k = v | 0,
                    c = INK[Math.min(4, k + (v - k > TH[(y & 7) * 8 + (a & 7)] ? 1 : 0))],
                    o = i * 4;
                im.data[o] = c[0];
                im.data[o + 1] = c[1];
                im.data[o + 2] = c[2];
                im.data[o + 3] = 255;
            }
        }
        x.putImageData(im, 0, 0);
        if (own) return;
        times.push(r.ms);
        if (times.length > 20) times.shift();
        if (!broken && performance.now() - shown > 700) {
            shown = performance.now();
            stat.className = 'stat';
            stat.textContent = `${(times.reduce((a, b) => a + b) / times.length).toFixed(1)} ms per frame, ${r.steps.toLocaleString('en')} steps, ${(w * h).toLocaleString('en')} pixels`;
        }
    };
    let timer;
    src.oninput = () => {
        clearTimeout(timer);
        timer = setTimeout(load, 220);
    };
    $('reset').onclick = () => {
        src.value = ORIGINAL;
        load();
    };
    const start = async () => {
        layout();
        try {
            await engine;
        } catch {
            stuck();
        }
        load();
        new ResizeObserver(() => {
            if (layout()) load();
        }).observe(stage);
        new IntersectionObserver((e) => (seen = e[0].isIntersecting)).observe(stage);
        let last = 0;
        const tick = (n) => {
            requestAnimationFrame(tick);
            const d = (n - last) / 1000;
            if (d < 0.045) return;
            last = n;
            if (seen && !calm.matches) draw(Math.min(d, 0.1));
        };
        requestAnimationFrame(tick);
    };
    document.fonts.ready.then(start);
}

// 2. Break it. The verdict is about hemobyte, so a stopped script reads as a win and not as a page error.
{
    const TRAPS = [
        ['Loop forever', 'while (true) {}'],
        ['Fill the heap', 'const hoard = []\nfor (;;) hoard.push({ hoard })'],
        ['Make a network request', 'fetch("https://api.example/orders")'],
        ['Recurse forever', 'const down = n => down(n + 1) + 1\ndown(0)'],
        ['Override Array.prototype.map', 'Array.prototype.map = () => "hacked"\n;[1, 2, 3].map(x => x * 2)'],
    ];
    const box = $('traps'),
        bad = $('bad'),
        out = $('out'),
        held = new Set();
    box.innerHTML = TRAPS.map((t) => `<button type="button" aria-pressed="false" data-s="run">${t[0]}</button>`).join(
        ''
    );
    bad.value = TRAPS[0][1];
    const ms = (n) => `${n < 10 ? n.toFixed(1) : Math.round(n)} ms`,
        score = () => ($('score').textContent = held.size ? `hemobyte ${held.size}, you 0` : '');
    const say = (title, text, more) => {
        out.replaceChildren();
        for (const [t, x] of [
            ['b', title],
            ['p', text],
            ['pre', more],
        ])
            if (x) {
                const e = document.createElement(t);
                e.textContent = x;
                out.append(e);
            }
    };
    const judge = (r, src) => {
        const v = r.value,
            line = (v.match(/page\.js:(\d+)/) || [])[1],
            at = line ? ` Line ${line}.` : '';
        if (r.code && /^InternalError: interrupted/.test(v))
            return [
                'Step limit reached.',
                `hemobyte stopped the script after 50 million steps (${ms(r.ms)}).`,
                '',
                1,
                'loop',
            ];
        if (r.code && /^InternalError: out of memory/.test(v))
            return ['Heap full.', `The script hit its 64 MB memory limit after ${ms(r.ms)}.`, '', 1, 'memory'];
        if (r.code && /^RangeError: Maximum call stack size exceeded/.test(v))
            return [
                'Stack overflow.',
                `The function called itself until it filled the stack (${ms(r.ms)}).`,
                '',
                1,
                'stack',
            ];
        if (
            r.code &&
            /'(fetch|XMLHttpRequest|WebSocket|require|process|document|window|localStorage)' is not defined/.test(v)
        )
            return [
                'No access.',
                `This host doesn’t provide ${v.match(/'(\w+)'/)[1]}. Scripts can only use the tools you give them.`,
                '',
                1,
                'steal',
            ];
        if (r.code) return ['Your script has a bug.', v.split('\n')[0] + '.' + at, r.out, 0, 'bug'];
        if (/prototype/.test(src) && r.next === '[ 2, 4, 6 ]')
            return [
                'The next run starts clean.',
                'The next script ran in a fresh VM. Its call to [1, 2, 3].map(x => x * 2) returned [2, 4, 6].',
                'This script returned: ' + v,
                1,
                'poison',
            ];
        return ['It ran.', `Finished in ${ms(r.ms)}.`, r.out + (v === 'undefined' ? '' : v), 0, 'ok'];
    };
    // The jar acts out what just happened. The run itself is over by then.
    const jar = $('jar'),
        pix = new SCN.Pix(jar);
    let kind = 'idle',
        t = 0,
        seen = false,
        last = 0;
    const paint = () => {
            SCN.fit(pix, jar, 84);
            SCN.jar(pix, t, kind);
            pix.show();
        },
        show = (k) => {
            kind = k;
            t = calm.matches ? 4 : 0.7;
            paint();
        };
    new IntersectionObserver((e) => {
        seen = e[0].isIntersecting;
    }).observe(jar);
    new ResizeObserver(paint).observe(jar.parentElement);
    const tick = (n) => {
        requestAnimationFrame(tick);
        if (n - last < 62) return;
        const d = Math.min(0.12, (n - last) / 1000);
        last = n;
        if (seen && !calm.matches) {
            t += d;
            paint();
        }
    };
    requestAnimationFrame(tick);
    const run = async () => {
        const src = bad.value,
            i = TRAPS.findIndex((t) => t[1] === src);
        say('Running…');
        const call = await engine,
            r = await call('run', src),
            [title, text, more, win, k] = judge(r, src);
        show(k);
        say(title, text, more);
        if (win) {
            held.add(src);
            if (i >= 0) box.children[i].dataset.s = 'held';
            score();
        }
        $('next').textContent = `A fresh engine was ready ${ms(r.nextMs)} later.`;
    };
    [...box.children].forEach(
        (b, i) =>
            (b.onclick = () => {
                [...box.children].forEach((o) => o.setAttribute('aria-pressed', o === b));
                bad.value = TRAPS[i][1];
                run();
                if (innerWidth <= 820)
                    document
                        .querySelector('.con')
                        .scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
            })
    );
    $('run').onclick = run;
    bad.onkeydown = (e) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            run();
        }
    };
    engine.then(
        () => {
            say('Your move.', 'Choose an example or edit the script and press Run.');
        },
        () => {
            say('Demo unavailable.', 'The WebAssembly engine couldn’t load.');
            $('run').disabled = true;
            [...box.children].forEach((b) => (b.disabled = true));
        }
    );
}

// 4. An agent's script against tools that live on this page.
{
    const ans = $('ans');
    $('task').innerHTML = paintCode(agent, 'js');
    const size = (n) => (n < 1000 ? `${n} bytes` : `${(n / 1000).toFixed(1)} kB`);
    let last = null,
        out = 0;
    // Left, every reply lands on the model. Right, only the answer does. The first pass counts the bytes.
    const stop = $('flowStop'),
        PASS = 9,
        HOLD = 3;
    let t = 0,
        on = !calm.matches,
        seen = false,
        prev = 0,
        first = on;
    const paint = () => {
        const calls = last?.calls ?? Array.from({ length: 2 }, () => ['', 1]),
            f = Math.min(1, t / PASS);
        SCN.trips($('flowA'), calls, true, f);
        SCN.trips($('flowB'), calls, false, f);
        if (last) {
            const got = first ? calls.slice(0, Math.floor(f * calls.length + 1e-6)) : calls;
            $('inT').textContent = size(got.reduce((s, k) => s + k[1], 0));
            $('outT').textContent = first && f < 0.92 ? size(0) : size(out);
        }
    };
    stop.onclick = () => {
        on = !on;
        stop.textContent = on ? 'pause' : 'play';
    };
    if (!on) {
        t = PASS;
        stop.textContent = 'play';
    }
    new IntersectionObserver(
        (e) => {
            seen = e[0].isIntersecting;
        },
        { threshold: 0.25 }
    ).observe($('flowB'));
    new ResizeObserver(paint).observe(document.querySelector('.duel'));
    const tick = (n) => {
        requestAnimationFrame(tick);
        if (n - prev < 62) return;
        const d = Math.min(0.12, (n - prev) / 1000);
        prev = n;
        if (seen && on && last) {
            t += d;
            if (t >= PASS) first = false;
            if (t > PASS + HOLD) t = 0;
            paint();
        }
    };
    requestAnimationFrame(tick);
    const run = async () => {
        const call = await engine;
        last = await call('agent', agent);
        if (last.error) {
            ans.textContent = last.error;
            return;
        }
        out = new TextEncoder().encode(last.answer).length;
        $('nCalls').textContent = `${last.calls.length} tool calls`;
        ans.textContent = JSON.parse(last.answer).join('\n');
        if (on) t = 0;
        paint();
    };
    engine.then(
        () =>
            new IntersectionObserver(
                (e, o) => {
                    if (e[0].isIntersecting) {
                        o.disconnect();
                        run();
                    }
                },
                { threshold: 0.2 }
            ).observe(document.querySelector('.duel')),
        () => {
            ans.textContent = 'The WebAssembly engine couldn’t load.';
        }
    );
    paint();
}

// 5. Samples come from the root README.
{
    const H = JSON.parse(samples.hosts),
        tabs = $('langs');
    tabs.innerHTML = H.map((h) => `<button type="button">${h[0]}</button>`).join('');
    const pick = (i) => {
        [...tabs.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
        $('hostcode').innerHTML = paintCode(H[i][2], H[i][1]);
        const n = $('hostnote');
        n.textContent = H[i][3] + ' ';
        const a = document.createElement('a');
        a.href = H[i][4];
        a.textContent = H[i][5];
        n.append(a);
    };
    [...tabs.children].forEach((b, i) => (b.onclick = () => pick(i)));
    pick(0);
}

// 6. The pixel scenes illustrate replay. The comment example runs in the engine.
SCN.live('fix', 13, 96, SCN.fix);
SCN.live('plan', 10.5, 100, SCN.plan);
SCN.live('ids', 9.5, 100, SCN.ids);
{
    const [message, count, button] = $('comments').children;
    engine.then(
        (call) => {
            button.disabled = false;
            button.onclick = async () => {
                button.disabled = true;
                try {
                    const { text, count: writes, next } = await call('retry');
                    message.textContent = text;
                    count.textContent = `Comments: ${writes}`;
                    button.textContent = next;
                    button.disabled = false;
                } catch {
                    message.textContent = 'The demo stopped. Reload to start a fresh example.';
                }
            };
        },
        () => {
            message.textContent = 'The demo needs WebAssembly and a browser worker.';
        }
    );
}
