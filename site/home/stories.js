import { paintCode } from './hl.js';
import { calm } from './wordmark.js';

const $ = selector => document.querySelector(selector);
const ink = '#ff5364';
const shades = ['#332629', '#742135', '#d92146', ink, '#ffada9'];

function animate(selector, draw) {
    const el = $(selector);
    const ctx = el.getContext?.('2d');
    let visible = false, frame, start;
    function tick(now) {
        start ??= now;
        ctx?.clearRect(0, 0, el.width, el.height);
        draw(ctx, calm.matches ? 6.5 : (now - start) / 1000);
        if (!calm.matches) frame = requestAnimationFrame(tick);
    }
    function update() {
        cancelAnimationFrame(frame);
        if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        update();
    }).observe(el);
    calm.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
}

animate('#funnel', (ctx, t) => {
    for (let row = -15; row <= 15; row++) {
        const offset = Math.sin(row * 73) * 30;
        for (let x = 0; x < 540; x += 2) {
            const spread = 0.12 + 3 / (1 + Math.exp((x - 240) / 32));
            const y = 50 + row * spread + Math.sin(x / 47 - t + row / 10) * spread;
            const pulse = (x + 6000 + offset - (t % 60) * 100) % 80;
            ctx.fillStyle = shades[pulse < 6 ? 4 : pulse < 20 ? 3 : pulse < 36 ? 2 : 1];
            ctx.fillRect(x, Math.round(y), pulse < 36 ? 2 : 1, 1);
        }
    }
});

// Pixel-art isometric racks and a snapshot stored between them.
function stack(ctx, x, storage, energy) {
    ctx.save();
    ctx.translate(x, 117);
    const layers = storage ? 3 : 5;
    for (let i = 0; i < layers; i++) {
        ctx.translate(0, -11);
        for (let col = -44; col <= 44; col++) {
            const dy = Math.floor(Math.abs(col) / 2);
            ctx.fillStyle = col < 0 ? '#44212a' : '#261c20';
            ctx.fillRect(col, 21 - dy, 1, 10);
            ctx.fillStyle = '#20161a';
            ctx.fillRect(col, dy - 22, 1, 44 - 2 * dy);
            ctx.fillStyle = '#80505a';
            ctx.fillRect(col, dy - 22, 1, 1);
            ctx.fillRect(col, 22 - dy, 1, 1);
            ctx.fillStyle = col % 3 ? '#231317' : '#a86773';
            if (col > 4 && col < 40) ctx.fillRect(col, 25 - dy, 1, 4);
            ctx.fillStyle = shades[Math.round(energy * 4)];
            if (storage || col < -34 || (col < -5 && col > -22)) ctx.fillRect(col, 26 - dy, 1, 2);
        }
    }
    ctx.scale(1, .5);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = shades[Math.round(energy * 4)];
    for (let i = -17; i <= 17; i += 4) for (let j = -17; j <= 17; j += 4) {
        if (storage || Math.abs(i) > 9 || Math.abs(j) > 9) ctx.fillRect(i, j, 2, 2);
    }
    ctx.restore();
}

const stations = document.querySelectorAll('.stations b');
const smooth = value => {
    const u = Math.min(1, Math.max(0, value));
    return u * u * (3 - 2 * u);
};
animate('#network', (ctx, time) => {
    const t = time % 9;
    const a = smooth((t - 1.2) / 2), b = smooth((t - 4.4) / 2), reset = smooth(t - 8);
    const pos = 90 + 180 * (a + b);
    const labels = [t < 1.2 ? 'Running' : t < 3.2 ? 'Saving' : 'Offline',
        t < 3.2 ? 'Waiting' : t < 4.4 ? 'State saved' : 'Stored',
        t < 4.4 ? 'Waiting' : t < 6.4 ? 'Loading' : 'Resumed'];
    const levels = [1 - a + reset, a - b, b - reset];
    ctx.fillStyle = '#453036';
    for (let y = 0; y < 185; y += 7) for (let x = y % 14; x < 540; x += 14) ctx.fillRect(x, y, 1, 1);
    for (let x = 0; x <= 360; x++) {
        const dy = Math.min(x, 360 - x, 55) / 2;
        ctx.fillStyle = shades[x + 90 < pos && reset < .5 ? 2 : 0];
        ctx.fillRect(90 + x, 119 + Math.floor(dy), 1, 2);
        if (x % 5 === 0) ctx.fillRect(90 + x, 124 + Math.floor(dy), 1, 1);
    }
    stations.forEach((el, i) => {
        if (el.textContent !== labels[i]) el.textContent = labels[i];
        el.style.color = levels[i] > .45 ? ink : 'var(--muted)';
        stack(ctx, 90 + i * 180, i === 1, levels[i]);
    });
    const y = 119 + Math.min(pos - 90, 450 - pos, 55) / 2;
    ctx.globalAlpha = 1 - reset;
    for (let i = -18; i <= 18; i++) for (let j = -12; j <= 12; j++) {
        const r = Math.hypot(i / 17, (j + i * .23) / 9);
        if (r > 1) continue;
        const light = 3.7 - 7 * Math.abs(r - .68) - j * .15 + ((i + j) & 1) * .55;
        ctx.fillStyle = shades[Math.min(4, Math.max(1, Math.floor(light)))];
        ctx.fillRect(Math.round(pos) + i, Math.round(y) + j, 1, 1);
    }
    ctx.globalAlpha = 1;
});

$('#repair').addEventListener('measured', ({ target, detail: totals }) => {
    const mark = $('#repair mark');
    const compare = $('#compare');
    const captions = {
        broken: 'Line 4 posted the comment. Line 5 looked for ID instead of id. The checkpoint holds all four results.',
        saved: 'The fixed script starts at line 1. Hemobyte reuses the four matching results from its checkpoint.',
        fresh: 'Without a checkpoint, the script sends all four requests again and posts a second comment.',
    };
    let elapsed = 0, offset = 0;
    function display(phase) {
        if (target.dataset.phase === phase) return;
        target.dataset.phase = phase;
        const { calls, comments } = totals[phase];
        mark.textContent = phase === 'broken' ? 'ID' : 'id';
        $('#runs').textContent = phase === 'broken' ? '1' : '2';
        $('#requests').textContent = calls;
        $('#writes').textContent = comments;
        $('#diagnostic').textContent = phase === 'broken' ? 'TypeError on line 5' : phase === 'fresh' ? 'Without checkpoint' : `${calls} results reused`;
        $('#comparison').textContent = captions[phase];
        compare.textContent = phase === 'fresh' ? 'Back to checkpoint demo' : 'Compare a fresh run';
        if (!calm.matches) mark.animate([{ backgroundColor: '#ba344e' }, { backgroundColor: '#59152a' }], 340);
    }
    compare.disabled = false;
    compare.onclick = () => {
        offset = elapsed - 3;
        display(target.dataset.phase === 'fresh' ? 'saved' : 'fresh');
    };
    animate('#repair', (_, t) => {
        elapsed = t;
        if (target.dataset.phase === 'fresh') return;
        display(calm.matches || (t - offset) % 7 >= 3 ? 'saved' : 'broken');
    });
});

const matrix = $('#matrix');
const cells = [...matrix.children];
let selected = $('#matrix [aria-pressed=true]'), scripts;
function show(cell) {
    selected.tabIndex = -1;
    selected.setAttribute('aria-pressed', 'false');
    selected = cell;
    cell.tabIndex = 0;
    cell.setAttribute('aria-pressed', 'true');
    const { id, warm, cold } = cell.dataset;
    $('#task').textContent = id;
    $('#times').textContent = warm ? `Warm ${warm} ms · Fresh CLI ${cold} ms` : 'Matched Node · outside shared timing set';
    if (!scripts) return;
    $('#request').textContent = scripts[id].request;
    $('#script').innerHTML = paintCode(scripts[id].code, 'js');
    $('#script').scrollTop = 0;
}
const load = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    load.disconnect();
    matrix.classList.add('visible');
    try {
        scripts = await (await fetch('/scripts.json')).json();
        show(selected);
    } catch {
        $('#request').textContent = 'Script sources unavailable. See method and raw data below.';
        $('.sample details').hidden = true;
    }
});
load.observe(matrix);
for (const cell of cells) {
    cell.onpointerenter = event => { if (event.pointerType === 'mouse') show(cell); };
    cell.onclick = () => show(cell);
    cell.onkeydown = event => {
        const cols = getComputedStyle(matrix).gridTemplateColumns.split(' ').length;
        const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[event.key];
        if (!delta) return;
        event.preventDefault();
        show(cells[(cells.indexOf(cell) + delta + cells.length) % cells.length]);
        selected.focus();
    };
}

const tabs = document.querySelectorAll('#install .views button');
for (const tab of tabs) {
    const pre = $(`#${tab.getAttribute('aria-controls')} pre`);
    pre.innerHTML = paintCode(pre.textContent, pre.dataset.lang);
    tab.onclick = () => {
        for (const option of tabs) {
            option.setAttribute('aria-pressed', String(option === tab));
            $(`#${option.getAttribute('aria-controls')}`).hidden = option !== tab;
        }
    };
}
