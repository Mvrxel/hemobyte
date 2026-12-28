import fragment from './flow.glsl?raw';
import { thresholds, ranks } from './dither.js';

function flow(canvas) {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [type, source] of [
        [gl.VERTEX_SHADER, 'attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}'],
        [gl.FRAGMENT_SHADER, fragment],
    ]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.warn(gl.getProgramInfoLog(program));
        return null;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 8, 8, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, ranks);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), canvas.width, canvas.height);
    const time = gl.getUniformLocation(program, 'u_time');
    return t => {
        gl.uniform1f(time, t);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
}

function raster(canvas) {
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    const frame = ctx.createImageData(width, height);
    const ink = [[72, 9, 21], [139, 9, 32], [206, 13, 43], [240, 35, 57], [255, 87, 84], [255, 156, 135]];

    function cell(cx, cy, radius, angle, tilt) {
        const c = Math.cos(angle), s = Math.sin(angle);
        for (let y = Math.max(0, Math.floor(cy - radius)); y < Math.min(height, cy + radius); y++) {
            for (let x = Math.max(0, Math.floor(cx - radius)); x < Math.min(width, cx + radius); x++) {
                const u = ((x - cx) * c + (y - cy) * s) / radius;
                const v = ((y - cy) * c - (x - cx) * s) / (radius * tilt);
                const r = u * u + v * v;
                if (r > 1) continue;
                const slope = 6 * (r - 0.37) * (1 - r) + 4 * r ** 6;
                const nx = u * slope, ny = v * slope / tilt;
                const light = (0.65 - (c + s) * 0.6 * nx + (s - c) * 0.6 * ny) / Math.hypot(nx, ny, 1);
                const shade = 1.25 + 3.7 * light - 1.25 * Math.exp(-r * 8) + thresholds[(x % 8) + 8 * (y % 8)];
                const i = (y * width + x) * 4;
                frame.data.set(ink[Math.max(0, Math.min(5, Math.floor(shade)))], i);
                frame.data[i + 3] = 255;
            }
        }
    }

    return t => {
        frame.data.fill(0);
        for (let i = 0; i < 16; i++) {
            const x = (i * 83 + t * 7) % (width + 32) - 16;
            cell(x, 96 - x * 0.34 + 30 * Math.sin(i * 7 + t / 3), 3 + i % 8, i + t / 3, 0.56);
        }
        cell(76, 38 + 5 * Math.sin(t), 22, 0.55 + 0.14 * Math.sin(t), 0.55);
        cell(211, 28 + 4 * Math.sin(t + 2), 34, -0.6 + 0.15 * Math.cos(t), 0.44);
        cell(147 + 4 * Math.cos(t), 80 + 4 * Math.sin(t), 60, -0.48 + 0.08 * Math.sin(t), 0.69 + 0.05 * Math.cos(t));
        cell(238, 102 + 6 * Math.cos(t), 24, 0.73 + 0.15 * Math.cos(t), 0.63);
        ctx.putImageData(frame, 0, 0);
    };
}

const art = document.querySelector('.art');
const canvas = art.querySelector('canvas');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let paint = flow(canvas);
let reduced = calm.matches;
let visible = false, frame, last = 0, t = 2;
function draw(now) {
    if (!reduced) frame = requestAnimationFrame(draw);
    if (last && now - last < 50 && !reduced) return;
    t += Math.min(0.1, (now - last) / 1000);
    last = now;
    paint(reduced ? 2 : t);
}
function update() {
    cancelAnimationFrame(frame);
    reduced = calm.matches;
    const active = visible && !document.hidden;
    art.dataset.state = !active ? 'paused' : calm.matches ? 'static' : 'running';
    if (active) frame = requestAnimationFrame(draw);
}
function fallback() {
    const replacement = canvas.cloneNode();
    canvas.replaceWith(replacement);
    paint = raster(replacement);
    art.dataset.renderer = 'canvas';
    update();
}
if (paint) {
    art.dataset.renderer = 'webgl';
    canvas.addEventListener('webglcontextlost', fallback, { once: true });
} else fallback();
new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
}).observe(art);
calm.addEventListener('change', update);
document.addEventListener('visibilitychange', update);
