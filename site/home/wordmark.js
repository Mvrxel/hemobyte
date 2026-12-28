import WORD from './word.json';
import { scenes } from './scenes.js';
import { thresholds as TH } from './dither.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export { TH };
export const SCN = scenes(TH, calm);

const canvas = document.getElementById('lit');
const p = new SCN.Pix(canvas);
const { C } = SCN;
const { w, h, rows } = WORD;
p.size(w, h);
let t = 0;
let last = 0;
let frame;
let reduced = calm.matches;
function draw(now) {
    if (!reduced) frame = requestAnimationFrame(draw);
    if (now - last < 62 && !reduced) return;
    t = reduced ? 9 : t + Math.min(0.12, (now - last) / 1000);
    last = now;
    p.b.fill(C.k);
    const full = SCN.cl(t / 3.2);
    const level = h * (1 - full * 1.12);
    rows.forEach((row, y) => {
        for (let x = 0; x < w; x++) {
            if (row[x] !== '1') continue;
            const top = level + Math.sin(x * 0.09 + t * 2.2) * 1.6 + Math.sin(x * 0.21 - t * 1.4);
            const d = y - top;
            if (d < 0) p.set(x, y, (x + y) % 2 ? C.g : C.d);
            else p.tone(x, y, d < 1.5 && full < 1 ? 4.6 : 3.25 - (y / h) * 0.9 + 0.45 * Math.sin(x * 0.05 + y * 0.12 - t * 1.3));
        }
    });
    p.show();
}
let visible = false;
function update() {
    cancelAnimationFrame(frame);
    reduced = calm.matches;
    if (visible && !document.hidden) frame = requestAnimationFrame(draw);
}
new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
}).observe(canvas);
calm.addEventListener('change', update);
document.addEventListener('visibilitychange', update);
