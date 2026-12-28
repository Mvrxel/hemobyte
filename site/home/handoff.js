import { connect } from './connect.js';
import Worker from './engine.js?worker';
import { paintCode } from './hl.js';
import HARNESS from './harness.mjs?raw';
import source from './agent.txt?raw';
import repair from './repair.txt?raw';
import { thresholds } from './dither.js';
const $ = (s) => document.querySelector(s);
const fmt = (n) => n.toLocaleString('en-US');
const set = (s, text) => ($(s).textContent = text);
let step = 0,
    focus = 0,
    transferStart = 0;
const canvas = $('#field'),
    { width: w, height: h } = canvas,
    ctx = canvas.getContext('2d'),
    pixels = ctx.createImageData(w, h);
const palette = [
    [10, 9, 9],
    [86, 9, 28],
    [170, 11, 41],
    [240, 25, 60],
    [255, 85, 96],
    [255, 152, 138],
    [255, 237, 219],
];
const { sin, cos, exp, abs, floor, PI } = Math;
function dot(x, y, level) {
    const i = (y * w + x) * 4,
        ink = palette[Math.min(6, Math.max(0, floor(level * 6 + thresholds[(x % 8) + 8 * (y % 8)])))];
    pixels.data[i] = ink[0];
    pixels.data[i + 1] = ink[1];
    pixels.data[i + 2] = ink[2];
    pixels.data[i + 3] = 255;
}
// Precompute the ribbon cross-section and pulse envelope, keeping per-pixel math out of the frame loop.
const cross = Float32Array.from({ length: 4096 }, (_, i) => exp(-((i / 1024) ** 2)));
const pulse = Float32Array.from({ length: 1024 }, (_, i) => (0.5 + 0.5 * cos((2 * PI * i) / 1024)) ** 4);
const phases = Int32Array.from({ length: 256 }, (_, i) => floor(sin((i - 128) * 72) * 3072));
function flow(t) {
    const s = motion.matches ? 0.5 : Math.max(0, Math.min(1, (performance.now() - transferStart) / 3200));
    const travel = s * s * (3 - 2 * s);
    const reset = step === 0 && transferStart > 0 ? Math.max(0, 1 - s * 4) : 0;
    focus = motion.matches ? 0.5 : step === 1 ? travel : step === 0 ? 0 : 1;
    for (let x = 0; x < w; x++) {
        const u = x / w,
            bend = cos(u * PI),
            width = 9 + 31 * bend * bend;
        const center = h / 2 + sin(8 * u - t * 0.91) * 8 + sin(13 * u + t * 0.54) * 4;
        const energy =
            0.48 + 0.58 * ((1 - reset) * exp(-((u - focus) ** 2) * 14) + reset * exp(-((u - 1) ** 2) * 14));
        const flare = (1 - reset) * exp(-((u - focus) ** 2) * 820) + reset * exp(-((u - 1) ** 2) * 820);
        const phase = floor(1024 * (u * 2.5 - t * 0.48));
        for (let y = 0; y < h; y++) {
            const v = (y - center) / width,
                k = v * 9,
                lane = Math.round(k);
            const line = cross[floor(abs(k - lane) * 3550)];
            const light = pulse[(phase + phases[128 + lane]) & 1023];
            const density = cross[Math.min(4095, floor(abs(v) * 1140))];
            dot(x, y, density * (energy * (0.14 + line * (0.42 + light * 0.78)) + 0.49 * flare));
        }
    }
}
let raf,
    visible = false,
    last = -100;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
function draw(now) {
    if (!visible || document.hidden) return;
    if (!motion.matches) raf = requestAnimationFrame(draw);
    if (now - last < 15) return;
    last = now;
    flow(motion.matches ? 1 : now / 1000);
    ctx.putImageData(pixels, 0, 0);
}
function refresh() {
    cancelAnimationFrame(raf);
    last = -100;
    draw(performance.now());
}
new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    refresh();
}).observe(canvas);
motion.onchange = refresh;
document.addEventListener('visibilitychange', refresh);
function handoff() {
    $('#source').innerHTML = paintCode(source, 'js');
    $('#harness').innerHTML = paintCode(HARNESS, 'js');
    $('#repair pre').innerHTML = repair.trim().split('\n').map((line, i) => {
        const html = paintCode(line, 'js').replace('note.ID', 'note.<mark>ID</mark>');
        return `<span data-line="${i + 1}">${html}</span>`;
    }).join('\n');
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    let playing = false,
        onscreen = false,
        finished = false,
        timer;
    function status(selector, label) {
        const el = $(selector);
        el.textContent = label;
        if (!motion.matches)
            el.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
    }
    function autoplay() {
        clearTimeout(timer);
        if (!playing && onscreen && !document.hidden && (!finished || !motion.matches))
            timer = setTimeout(play, finished ? 4200 : 0);
    }
    async function play() {
        playing = true;
        let worker;
        try {
            step = 0;
            transferStart = finished ? performance.now() : 0;
            refresh();
            $('#proof').dataset.stage = 'reading';
            status('#left', 'Running');
            status('#right', 'Waiting');
            worker = new Worker({ name: 'A' });

            const a = await connect(worker);
            const { reads, state, checkpoint } = await a('handoff', source, null);
            set('#reads', `A: ${reads} · B: 0`);
            await wait(2300);
            worker.terminate();
            set('#snapshot', fmt(state.byteLength) + ' B');
            set('#checkpoint', fmt(new TextEncoder().encode(checkpoint).length) + ' B');
            step = 1;
            transferStart = performance.now();
            refresh();
            $('#proof').dataset.stage = 'saved';
            status('#left', 'Saved at await');
            await wait(3200);
            $('#proof').dataset.stage = 'resuming';
            worker = new Worker({ name: 'B' });
            const b = await connect(worker);
            const result = await b('handoff', null, { state, checkpoint });
            worker.terminate();
            step = 3;
            refresh();
            set('#reads', `A: ${reads} · B: ${result.reads}`);
            status('#left', 'Stopped');
            status('#right', 'Resumed at await');
            set('#held', JSON.stringify(result.answer));
            $('#proof').dataset.stage = 'done';
            finished = true;
            playing = false;
            autoplay();
        } catch (e) {
            worker?.terminate();
            set('#left', 'Demo stopped');
            set('#held', e.message);
            $('#proof').dataset.stage = 'error';
        }
    }
    new IntersectionObserver(([e]) => {
        onscreen = e.isIntersecting;
        autoplay();
    }).observe($('#proof'));
    async function example(section) {
        const worker = new Worker({ name: section.id });
        try {
            const call = await connect(worker);
            if (section.id === 'repair') {
                const totals = await call('repair', repair);
                section.dispatchEvent(new CustomEvent('measured', { detail: totals }));
                return;
            }
            const { input, output, answer } = await call('volume');
            set('#inputSize', fmt(input) + ' B');
            set('#outputSize', fmt(output) + ' B');
            set('#answer', JSON.stringify(answer));
        } catch (error) {
            if (section.id === 'repair') {
                set('#diagnostic', 'Demo stopped');
                set('#comparison', error.message);
            } else set('#answer', error.message);
        } finally {
            worker.terminate();
        }
    }
    const measure = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            measure.unobserve(entry.target);
            example(entry.target);
        }
    });
    measure.observe($('#volume'));
    measure.observe($('#repair'));
    motion.addEventListener('change', autoplay);
    document.addEventListener('visibilitychange', autoplay);
}
handoff();
