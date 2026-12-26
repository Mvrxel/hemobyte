// Pixel scenes. A script is a blood cell, and each scene is a pure function of time that shows one feature.
export const scenes = (TH, calm) => {
    const $ = (id) => document.getElementById(id);
    const HEX = {
        k: '#0a0909',
        d: '#1b1516',
        g: '#372629',
        m: '#6b5d5f',
        a: '#ab9c9e',
        w: '#f1e9e9',
        x: '#3c0912',
        e: '#851224',
        r: '#dc203c',
        h: '#ff6b70',
        p: '#ffd0cc',
        c: '#ffd9a0',
        o: '#c98a4b',
    };
    const C = {};
    for (const k in HEX) {
        const n = parseInt(HEX[k].slice(1), 16);
        C[k] = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | (n >> 16)) >>> 0;
    }
    const PALE = ['k', 'g', 'o', 'c', 'p', 'w'].map((k) => C[k]);
    const RED = ['k', 'x', 'e', 'r', 'h', 'p'].map((k) => C[k]),
        GREY = ['k', 'd', 'g', 'm', 'a', 'w'].map((k) => C[k]);
    const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v),
        at = (t, a, b) => cl((t - a) / (b - a)),
        mix = (a, b, f) => a + (b - a) * f,
        ease = (f) => f * f * (3 - 2 * f),
        hash = (n) => {
            const s = Math.sin(n * 127.1 + 3.7) * 43758.5453;
            return s - Math.floor(s);
        };
    const path = (t, m) => {
        if (t <= m[0][0]) return m[0][1];
        for (let i = 1; i < m.length; i++)
            if (t < m[i][0]) return mix(m[i - 1][1], m[i][1], ease(at(t, m[i - 1][0], m[i][0])));
        return m[m.length - 1][1];
    };
    const ART = {
        coin: ['..cccc..', '.cwwcco.', 'cwcoocco', 'cwcoccco', 'cccocc.o', 'ccooocco', '.cccco..', '..oooo..'],
        mail: [
            'wwwwwwwwwwww',
            'waawwwwwwaaw',
            'wwwaawwaawww',
            'wwwwwaawwwww',
            'wwwwwwwwwwww',
            'wwwwwwwwwwww',
            'wwwwwwwwwwww',
            'aaaaaaaaaaaa',
        ],
        bin: ['...aaa...', 'aaaaaaaaa', '.wwwwwww.', '.wgwgwgw.', '.wgwgwgw.', '.wgwgwgw.', '.wgwgwgw.', '.wwwwwww.'],
        tick: ['......w', 'w....ww', 'ww..ww.', '.wwww..', '..ww...'],
        bang: ['hh', 'hh', 'hh', 'hh', '..', 'hh'],
        page: ['wwwwww..', 'waaaaw..', 'wwwwwwww', 'waaaaaaw', 'wwwwwwww', 'waaaaaaw', 'wwwwwwww'],
    };
    const FONT = {
        0: '757557',
        1: '262227',
        2: '717447',
        3: '717117',
        4: '557111',
        5: '747117',
        6: '747557',
        7: '711222',
        8: '757557',
        9: '757117',
        A: '255755',
        P: '757444',
        O: '755557',
        K: '556655',
        '!': '222202',
        '?': '712202',
        '×': '052500',
        '-': '007000',
    };
    class Pix {
        constructor(cv) {
            this.cv = cv;
            this.g = cv.getContext('2d');
        }
        size(W, H) {
            if (this.W === W && this.H === H) return;
            this.W = this.cv.width = W;
            this.H = this.cv.height = H;
            this.im = this.g.createImageData(W, H);
            this.b = new Uint32Array(this.im.data.buffer);
        }
        show(dx = 0, dy = 0) {
            this.g.putImageData(this.im, 0, 0);
            if (dx || dy) {
                this.g.drawImage(this.cv, dx, dy);
            }
        }
        set(x, y, c) {
            x = Math.round(x);
            y = Math.round(y);
            if (x >= 0 && y >= 0 && x < this.W && y < this.H) this.b[y * this.W + x] = c;
        }
        rect(x, y, w, h, k) {
            for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, C[k]);
        }
        frame(x, y, w, h, k) {
            this.rect(x, y, w, 1, k);
            this.rect(x, y + h - 1, w, 1, k);
            this.rect(x, y, 1, h, k);
            this.rect(x + w - 1, y, 1, h, k);
        }
        tone(x, y, v, ramp = RED) {
            x = Math.round(x);
            y = Math.round(y);
            const k = v | 0;
            this.set(
                x,
                y,
                ramp[Math.max(0, Math.min(ramp.length - 1, k + (v - k > TH[(y & 7) * 8 + (x & 7)] ? 1 : 0)))]
            );
        }
        glow(cx, cy, r, f, ramp = RED) {
            if (f <= 0) return;
            for (let y = -r; y <= r; y++)
                for (let x = -r; x <= r; x++) {
                    const d = Math.hypot(x, y) / r;
                    if (d < 1) {
                        const v = (1 - d) * (1 - d) * 2.8 * f;
                        if (v > TH[((cy + y) & 7) * 8 + ((cx + x) & 7)]) this.tone(cx + x, cy + y, v, ramp);
                    }
                }
        }
        art(n, x, y, ghost) {
            const a = ART[n];
            x = Math.round(x);
            y = Math.round(y);
            a.forEach((r, j) => {
                for (let i = 0; i < r.length; i++)
                    if (r[i] !== '.' && (!ghost || (x + i + y + j) % 2 === 0))
                        this.set(x + i, y + j, ghost ? C.a : C[r[i]]);
            });
        }
        text(s, x, y, k, u = 1) {
            for (const ch of s) {
                const f = FONT[ch];
                if (f)
                    [...f].forEach((n, j) => {
                        for (let i = 0; i < 3; i++)
                            if ((+n >> (2 - i)) & 1) this.rect(Math.round(x) + i * u, Math.round(y) + j * u, u, u, k);
                    });
                x += 4 * u;
            }
        }
        // One blood cell: a rim, a dimple and a light from the top left.
        cell(cx, cy, r, o = {}) {
            const sq = o.sq ?? 0.86,
                ramp = o.ramp ?? RED;
            cx = Math.round(cx);
            cy = Math.round(cy);
            for (let y = -r - 2; y <= r + 2; y++)
                for (let x = -r - 2; x <= r + 2; x++) {
                    const u = x / (r * (2 - sq) * 0.88),
                        v = y / (r * sq),
                        d = u * u + v * v;
                    if (d > 1) continue;
                    if (o.ghost) {
                        if (d > 0.72 && (cx + x + cy + y) % 2 === 0) this.set(cx + x, cy + y, C.a);
                        continue;
                    }
                    const l = -(u * 0.62 + v * 0.78) * (d < 0.3 ? -0.9 : 1);
                    this.tone(cx + x, cy + y, 2.75 + l * 1.9 - (d < 0.3 ? 0.5 : 0) - (d > 0.86 ? 0.7 : 0), ramp);
                }
            if (o.eyes !== 0 && r > 5) {
                const f = (o.look ?? 1) * Math.round(r * 0.22),
                    ey = cy - Math.round(r * 0.18);
                for (const s of [-1, 1]) {
                    const ex = cx + f + s * Math.round(r * 0.3) - 1;
                    if (o.shut) {
                        this.set(ex - 1, ey + 1, C.w);
                        this.rect(ex, ey - 1, 3, 1, 'w');
                        this.rect(ex - 1, ey, 2, 1, 'w');
                        this.rect(ex + 2, ey, 2, 1, 'w');
                        this.set(ex + 3, ey + 1, C.w);
                    } else {
                        this.rect(ex, ey - 1, 3, 4, o.ghost ? 'a' : 'w');
                        this.rect(ex + ((o.look ?? 1) > 0 ? 1 : 0), ey + (o.down ? 1 : 0), 2, 2, 'k');
                    }
                }
            }
            if (o.plaster) {
                this.rect(cx - r + 3, cy - r + 3, 7, 3, 'p');
                this.rect(cx - r + 5, cy - r + 1, 3, 7, 'p');
                this.set(cx - r + 6, cy - r + 4, C.r);
            }
        }
        burst(cx, cy, t, floor, n = 46, ramp = 'rherp') {
            if (t < 0 || t > 1.6) return;
            for (let i = 0; i < n; i++) {
                const a = hash(i) * 6.28,
                    s = 14 + 44 * hash(i + 90),
                    x = cx + Math.cos(a) * s * t,
                    y = Math.min(floor - 1, cy + Math.sin(a) * s * t + 42 * t * t);
                if (t < 1 || hash(i + 7) > (t - 1) * 1.7)
                    this.rect(x, y, hash(i + 3) > 0.6 ? 2 : 1, hash(i + 3) > 0.6 ? 2 : 1, ramp[i % ramp.length]);
            }
        }
        // The inside of a vessel: walls that pulse, and plasma that drifts.
        vessel(t, floor, top = 5) {
            const { W, H } = this;
            this.b.fill(C.k);
            for (let i = 0; i < W / 7; i++) {
                const x = (hash(i) * W + t * (3 + 6 * hash(i + 40))) % W,
                    y = top + 6 + hash(i + 80) * (floor - top - 10);
                this.set(x, y, hash(i + 9) > 0.5 ? C.x : C.g);
            }
            for (let x = 0; x < W; x++) {
                const w = Math.sin(x * 0.045 + t * 1.5) * 1.4 + Math.sin(x * 0.11 - t) * 0.8;
                for (let y = floor; y < H; y++)
                    this.tone(x, y, y === floor ? 2.6 : Math.max(0.25, 1.9 - (y - floor) * 0.13 + w * 0.1));
                const e = top + w;
                for (let y = 0; y < e; y++) this.tone(x, y, y > e - 1.5 ? 1.9 : 0.9);
            }
        }
        screen(x, y, t, o = {}) {
            const s = o.s ?? 1;
            this.rect(x, y, 34, 25, 'a');
            this.rect(x + 1, y + 1, 32, 23, 'm');
            this.rect(x + 3, y + 3, 28, 17, 'k');
            this.rect(x + 14, y + 25, 6, 3, 'm');
            this.rect(x + 9, y + 28, 16, 2, 'a');
            this.set(x + 29, y + 22, C.r);
            if (o.bang) {
                if ((t * 4) % 1 < 0.6) this.art('bang', x + 16, y + 8);
                return;
            }
            [
                [0, 10],
                [2, 16],
                [2, 13],
                [0, 6],
            ].forEach(([i, w], k) => {
                const f = cl((o.type ?? 9) - k);
                if (f)
                    this.rect(
                        x + 5 + i * 2,
                        y + 5 + k * 4,
                        Math.max(1, Math.round(w * f)),
                        2,
                        k === 2 && o.bad ? 'h' : k === 2 && o.good ? 'w' : k ? 'm' : 'r'
                    );
            });
            if ((t * 2) % 1 < 0.5) this.rect(x + 27, y + 16, 2, 3, 'w');
        }
        door(x, floor, lit, icon, o = {}) {
            const w = o.w ?? 24,
                h = o.h ?? 36,
                l = x - (w >> 1),
                y = floor - h;
            if (lit) this.glow(x, floor - (h >> 1), 34, lit);
            for (let j = 0; j < h; j++) {
                const c = j < 6 ? Math.round(6 - Math.sqrt(36 - (6 - j) * (6 - j))) : 0;
                for (let i = c; i < w - c; i++) {
                    const e = i < c + 2 || i >= w - c - 2 || j < 2;
                    this.set(
                        l + i,
                        y + j,
                        e
                            ? C[lit ? 'p' : 'm']
                            : lit
                              ? RED[3 - (TH[(j & 7) * 8 + (i & 7)] > 0.5 + (j / h) * 0.4 ? 1 : 0)]
                              : GREY[TH[(j & 7) * 8 + (i & 7)] > 0.86 ? 2 : 1]
                    );
                }
            }
            if (icon && !o.empty) {
                const a = ART[icon];
                this.art(icon, x - (a[0].length >> 1), y - a.length - 4, !lit);
            }
            if (lit) this.art('tick', x - 3, y + Math.round(h * 0.45));
            else this.rect(x + (w >> 1) - 6, y + Math.round(h * 0.55), 2, 2, 'a');
        }
    }
    // The model's fix resumes: two refunds are never paid twice.
    const fix = (p, t, say) => {
        const { W, H } = p,
            F = H - 14,
            n = W < 230,
            S = [0.42, 0.66, 0.89].map((f) => Math.round(W * f)),
            x0 = n ? 22 : Math.round(W * 0.12),
            r = n ? 8 : 10;
        p.vessel(t, F);
        const done = [t > 2.35, t > 3.95, t > 9.75],
            pulse = (a, i) => Math.max(0.55, 1.3 - at(t, a, a + 0.6) * 0.75);
        S.forEach((x, i) => p.door(x, F, done[i] ? pulse([2.35, 3.95, 9.75][i]) : 0, i < 2 ? 'coin' : 'mail'));
        const hop = (a, x, k) => {
            const f = at(t, a, a + 0.45);
            if (f > 0 && f < 1) p.art(k, x - 5, F - r * 2 - 6 - Math.sin(f * 3.14) * 14 + f * 12);
        };
        const bad = t > 4.95 && t < 5.7,
            edit = t >= 5.7 && t < 7;
        p.screen(x0 - 17, F - 30, t, {
            bang: bad,
            type: t < 0.8 ? t * 5 : edit ? 2 + at(t, 6, 6.7) : 9,
            bad: t < 5.7,
            good: t >= 5.7,
        });
        const go = (x, o) => p.cell(x, F - r + 1 - Math.abs(Math.sin(x * 0.16)) * 3, r, o);
        if (t > 0.8 && t < 4.95) {
            const x = path(t, [
                [0.8, x0 + 22],
                [1.8, S[0]],
                [2.4, S[0]],
                [3.4, S[1]],
                [4, S[1]],
                [4.95, S[2] - 16],
            ]);
            go(x, { sq: 0.86 + 0.06 * Math.sin(t * 14) });
            hop(1.9, x, 'coin');
            hop(3.5, x, 'coin');
        }
        p.burst(S[2] - 16, F - r, t - 4.95, F);
        if (t > 4.95 && t < 6) p.art('bang', S[2] - 17, F - 40);
        if (t > 7) {
            const x = path(t, [
                    [7, x0 + 22],
                    [8.15, S[0]],
                    [8.55, S[1]],
                    [9.2, S[2]],
                ]),
                joy = t > 10 ? Math.abs(Math.sin(t * 6)) * 7 : 0;
            p.cell(x, F - r + 1 - joy - (t < 9.2 ? Math.abs(Math.sin(x * 0.16)) * 3 : 0), r, {
                plaster: 1,
                shut: t > 10,
            });
            hop(9.3, x, 'mail');
        }
        say(
            t < 2.35 ? '' : t < 8.05 ? 'paid' : 'already paid',
            t < 3.95 ? '' : t < 8.45 ? 'paid' : 'already paid',
            t < 4.95 ? '' : t < 7 ? 'typo' : t < 9.75 ? 'fixed' : 'sent'
        );
        return t > 4.95 && t < 5.1 ? 2 : 0;
    };
    // A dry run fills the list. Then the same three go out for real.
    const plan = (p, t, say) => {
        const { W, H } = p,
            F = H - 8;
        p.vessel(t, F, 4);
        const bx = W - 34,
            B = [10, 38, 66],
            X = 10,
            Y = 10,
            ic = ['coin', 'coin', 'mail'],
            ok = t > 5;
        p.rect(X, Y, 62, 80, 'o');
        p.rect(X + 3, Y + 5, 56, 72, 'w');
        p.rect(X + 21, Y - 3, 20, 7, 'm');
        p.rect(X + 25, Y - 5, 12, 3, 'a');
        B.forEach((y, i) => {
            const a = 0.9 + i * 1.1,
                f = at(t, a + 0.55, a + 0.85),
                b = 6 + i * 0.85,
                real = t > b + 0.35;
            p.frame(X + 7, Y + 14 + i * 17, 8, 8, f ? 'g' : 'a');
            if (f)
                (p.rect(X + 20, Y + 15 + i * 17, Math.round(30 * f), 2, 'g'),
                    p.rect(X + 20, Y + 19 + i * 17, Math.round(18 * f), 2, 'a'));
            if (real) {
                p.rect(X + 8, Y + 15 + i * 17, 6, 6, 'r');
                p.set(X + 9, Y + 18 + i * 17, C.w);
                p.set(X + 10, Y + 19 + i * 17, C.w);
                p.set(X + 11, Y + 18 + i * 17, C.w);
                p.set(X + 12, Y + 17 + i * 17, C.w);
            }
            if (real) p.glow(bx + 13, y + 10, 22, 0.8);
            p.rect(bx, y, 26, 20, real ? 'r' : 'g');
            p.frame(bx, y, 26, 20, real ? 'p' : 'm');
            p.rect(bx + 4, y + 4, 18, 2, 'k');
            p.art(ic[i], bx + (ic[i] === 'mail' ? 7 : 9), y + 9, !real);
            if (real) {
                p.rect(bx - 3, y + 2, 2, 9, 'p');
                p.rect(bx - 8, y + 2, 6, 4, 'p');
            }
        });
        const lane = (a, d, o) => {
            B.forEach((y, i) => {
                const s = a + i * d;
                if (t > s && t < s + d) {
                    const f = (t - s) / d,
                        x = f < 0.45 ? mix(84, bx - 14, ease(f / 0.45)) : mix(bx - 14, 84, ease((f - 0.45) / 0.55)),
                        yy = mix(48, y + 10, Math.sin(Math.min(1, f < 0.45 ? f / 0.45 : (1 - f) / 0.55) * 1.57));
                    p.cell(x, yy, 8, { ...o, look: f < 0.45 ? 1 : -1 });
                    if (!o.ghost && f < 0.45) p.art(ic[i], x - 5, yy - 18);
                }
            });
        };
        lane(0.6, 1.1, { ghost: 1 });
        lane(5.75, 0.85, {});
        if (t > 8.4) p.cell(92, F - 7 - Math.abs(Math.sin(t * 6)) * 6, 8, { shut: 1 });
        if (t > 4.95) {
            p.frame(X + 30, Y + 59, 23, 16, 'r');
            p.text('OK', X + 34, Y + 61, 'r', 2);
        }
        const s = t < 4.2 ? -50 : t < 4.95 ? mix(-50, 0, Math.pow(at(t, 4.2, 4.95), 3)) : mix(0, -60, at(t, 5.15, 5.6));
        if (s > -50) {
            const q = X + 41,
                z = Y + 58 + s;
            p.rect(q - 3, z - 26, 7, 14, 'e');
            p.rect(q - 6, z - 32, 13, 8, 'r');
            p.rect(q - 14, z - 12, 29, 7, 'm');
            p.rect(q - 14, z - 5, 29, 5, 'r');
        }
        say(t < 4.2 ? 'Dry run: nothing changes yet' : t < 5.7 ? 'You approve the list' : 'The same three, for real');
        return t > 4.95 && t < 5.1 ? 2 : 0;
    };
    // A long ID loses its last digit, and the gate falls before the tool reaches the wrong person.
    const ids = (p, t, say) => {
        const { W, H } = p,
            F = H - 12,
            A = Math.round(W * 0.52),
            P = Math.round(W * 0.88),
            M = Math.round(W * 0.24);
        p.vessel(t, F);
        const bad = t > 2.45,
            hit = t > 5.35,
            safe = t > 6;
        const folk = (x, l, o, k) => {
            p.cell(x, F - 9 - (o.shut ? Math.abs(Math.sin(t * 6)) * 4 : 0), 9, { ramp: PALE, ...o });
            p.text(l, x - 4, F - 40, k, 2);
        };
        p.rect(M - 20, F - 66, 3, 66, 'm');
        p.rect(M + 18, F - 66, 3, 66, 'm');
        folk(A, 'A', { look: -1 }, 'w');
        const fear = t > 4 && !safe;
        folk(P + (fear ? Math.round(Math.sin(t * 45)) : 0), 'P', { look: -1, shut: safe }, 'w');
        const near = P - 34,
            x = path(t, [
                [0.4, 12],
                [1.9, M],
                [2.9, M],
                [5.1, near],
                [5.35, near],
                [5.7, near - 3],
            ]),
            over = at(x, A - 26, A - 10) * (1 - at(x, A + 10, A + 26)),
            y =
                F -
                9 -
                over * 26 -
                Math.abs(Math.sin(x * 0.16)) * 3 * (t < 5.1 ? 1 : 0) -
                (hit && t < 5.7 ? Math.sin(at(t, 5.35, 5.7) * 3.14) * 9 : 0);
        if (t > 0.4) {
            p.cell(x, y, 9, { look: 1, down: hit && t > 5.7 });
            const jit = t > 2 && t < 2.9 ? Math.round(Math.sin(t * 50)) : 0,
                tx = x - 13 + jit,
                ty = y - 28;
            p.rect(tx - 3, ty - 3, 29, 18, 'w');
            p.rect(x - 1, ty + 15, 2, 3, 'w');
            p.text('99', tx, ty, 'k', 2);
            p.text(bad ? '2' : '3', tx + 16, ty, 'r', 2);
        }
        const z = t > 2 && t < 2.9 ? Math.round(Math.sin(at(t, 2, 2.9) * 3.14) * 8) : 0;
        p.rect(M - 20, F - 68, 41, 6, 'a');
        p.rect(M - 2, F - 62, 5, 4 + z, 'm');
        p.rect(M - 14, F - 58 + z, 29, 5, 'r');
        const g = Math.round(mix(-64, 0, Math.pow(at(t, 4.95, 5.3), 2)));
        if (t > 4.95) {
            const l = P - 17;
            for (let i = 0; i < 5; i++) p.rect(l + i * 8, 5, 3, F - 5 + g, 'r');
            for (let j = 0; j < 5; j++) if (F - 72 + j * 16 + g > 4) p.rect(l, F - 72 + j * 16 + g, 35, 2, 'h');
        }
        say(
            t < 2.2
                ? 'The agent deletes Anna, …993'
                : t < 5.1
                  ? 'JavaScript rounds it to …992. That is Piotr!'
                  : 'hemobyte stops the script. Piotr is safe.'
        );
        return t > 5.3 && t < 5.45 ? 2 : 0;
    };
    // The trips: on the left every reply lands on the model, on the right only the answer does.
    const trips = (cv, calls, own, t) => {
        const p = (cv.p ??= new Pix(cv));
        fit(p, cv, 112);
        const { W, H } = p,
            F = H - 12,
            n = calls.length,
            sum = calls.reduce((s, c) => s + c[1], 0) || 1;
        p.vessel(t * 7, F, 4);
        const x0 = 26,
            T = W - 20,
            M = Math.round(W * 0.5);
        for (let i = 0; i < 3; i++) {
            const y = F - 22 - i * 24;
            p.rect(T - 14, y, 30, 22, 'g');
            p.frame(T - 14, y, 30, 22, 'm');
            p.rect(T - 9, y + 7, 20, 3, 'd');
            p.rect(T - 2, y + 13, 6, 2, 'a');
        }
        const run = (a, b, from, to, o) => {
            const f = ((t - a) / (b - a)) * n;
            if (f < 0 || f >= n) return f < 0 ? 0 : n;
            const i = f | 0,
                q = f - i,
                out = q < 0.5,
                x = out ? mix(from, to, ease(q * 2)) : mix(to, from, ease(q * 2 - 1)),
                y = F - 8 - Math.abs(Math.sin(x * 0.2)) * 3;
            p.cell(x, y, 8, { ...o, look: out ? 1 : -1 });
            if (!out) p.art('page', x - 4, y - 17);
            return i;
        };
        if (own) {
            const got = run(0, 1, x0 + 18, T - 22, { ramp: GREY }),
                part = calls.slice(0, got).reduce((s, c) => s + c[1], 0) / sum,
                h = Math.round(part * (F - 34));
            p.screen(x0 - 17, F - 30, t * 7, { type: 9 });
            for (let j = 0; j < h; j++) {
                const row = j % 3 === 2,
                    off = Math.round((hash(((j / 3) | 0) + 5) - 0.5) * 5);
                p.rect(x0 - 14 + off, F - 31 - j, 28, 1, row ? 'm' : 'w');
            }
            if (h > 12 && t < 1 && (t * 30) % 1 < 0.5) p.rect(x0 + 18, F - 24, 2, 3, 'h');
        } else {
            p.glow(M, F - 20, 34, 0.7);
            p.rect(M - 15, F - 38, 30, 38, 'e');
            p.frame(M - 15, F - 38, 30, 38, 'h');
            p.rect(M - 10, F - 33, 20, 12, 'k');
            const busy = t > 0.12 && t < 0.76;
            for (let i = 0; i < 5; i++)
                p.rect(
                    M - 8 + i * 4,
                    F - 23 - (busy ? (Math.sin(t * 90 + i * 2) + 1) * 3 : 0),
                    2,
                    2 + (busy ? (Math.sin(t * 90 + i * 2) + 1) * 3 : 0),
                    'r'
                );
            for (let i = 0; i < 3; i++)
                p.rect(M - 9 + i * 7, F - 15, 4, 4, busy && ((t * 40 + i) | 0) % 3 === 0 ? 'p' : 'x');
            run(0.13, 0.76, M + 20, T - 22, {});
            p.screen(x0 - 17, F - 30, t * 7, { type: t < 0.05 ? t * 80 : 9 });
            if (t < 0.12) {
                const x = mix(x0 + 18, M - 18, ease(at(t, 0.02, 0.12)));
                p.cell(x, F - 8 - Math.abs(Math.sin(x * 0.2)) * 3, 8, {});
            }
            if (t > 0.78) {
                const x = mix(M - 18, x0 + 22, ease(at(t, 0.78, 0.9)));
                p.cell(x, F - 8 - (t > 0.92 && t < 1 ? Math.abs(Math.sin(t * 90)) * 4 : 0), 8, {
                    look: -1,
                    shut: t > 0.92,
                });
                p.rect(x - 3, F - 23, 5, 3, 'w');
            }
        }
        p.show();
    };
    // What the engine did to a hostile script. It plays after the real run has ended.
    const jar = (p, t, kind) => {
        const { W, H } = p,
            F = H - 10,
            M = W >> 1;
        p.vessel(t, F, 4);
        const l = M - 44,
            r = M + 44,
            fresh = t > 3.1,
            y = F - 9;
        const say = (x = M, o = {}) => p.cell(x, y, 9, o);
        if (kind === 'idle') say(M + Math.sin(t * 0.9) * 20, { look: Math.cos(t * 0.9) > 0 ? 1 : -1 });
        else if (!fresh) {
            if (kind === 'loop') {
                const s = t < 2 ? t * t * 6 : 24,
                    c = y - 15;
                for (let i = 0; i < 120; i++) {
                    const a = (i / 120) * 6.28;
                    for (let q = 22; q < 24; q++) p.set(M + Math.cos(a) * q, c + Math.sin(a) * q, C.a);
                }
                for (let i = 0; i < 8; i++) {
                    const a = i * 0.785 + s;
                    for (let q = 3; q < 22; q += 2) p.set(M + Math.cos(a) * q, c + Math.sin(a) * q, C.m);
                }
                if (t < 2) p.cell(M + Math.sin(t * 20), y, 8, {});
                else p.burst(M, y, t - 2, F);
            }
            if (kind === 'memory') {
                const s = 9 + Math.round(Math.pow(at(t, 0, 1.9), 1.6) * 24);
                if (t < 2) {
                    p.cell(M + (s > 26 ? Math.round(Math.sin(t * 50)) : 0), F - Math.round(s * 0.86), s, { sq: 0.86 });
                } else p.burst(M, F - 26, t - 2, F, 90);
            }
            if (kind === 'steal') {
                const x = path(t, [
                    [0, M - 24],
                    [0.7, r - 14],
                    [0.95, M + 8],
                    [1.5, r - 14],
                    [1.75, M + 10],
                    [2.3, M + 10],
                ]);
                if (t < 2.2) {
                    p.cell(x, y, 9, {});
                    p.rect(x - 4, y - 17, 9, 6, 'c');
                    p.rect(x - 4, y - 15, 9, 1, 'o');
                } else p.burst(M + 10, y, t - 2.2, F);
            }
            if (kind === 'stack') {
                const n = Math.min(9, (t * 5) | 0),
                    k = t > 1.9 ? Math.sin(t * 30) * 2 : 0;
                if (t < 2.1)
                    for (let i = 0; i <= n; i++)
                        p.cell(M + k * i * 0.4, F - 5 - i * 7, 6, { sq: 0.7, eyes: i === n ? 1 : 0 });
                else p.burst(M, F - 30, t - 2.1, F, 80);
            }
            if (kind === 'poison') {
                if (t < 2.2) {
                    p.cell(M, y, 9, { ramp: (t * 6) % 1 < 0.5 + t * 0.2 ? GREY : RED, down: 1 });
                    for (let i = 0; i < 6; i++) {
                        const f = (t * 0.7 + hash(i)) % 1;
                        p.rect(M - 14 + hash(i + 3) * 28, y - 8 - f * 22, 2, 2, 'm');
                    }
                } else p.burst(M, y, t - 2.2, F, 46, 'amgaw');
            }
            if (kind === 'bug') {
                say(M, { down: 1 });
                if ((t * 3) % 1 < 0.6) p.art('bang', M - 1, y - 22);
            }
            if (kind === 'ok') {
                p.cell(M, y - Math.abs(Math.sin(t * 6)) * 9, 9, { shut: 1 });
            }
        } else {
            const f = at(t, 3.1, 3.6);
            p.cell(
                M,
                mix(-10, y, f * f) - (f === 1 ? Math.abs(Math.sin((t - 3.6) * 5)) * Math.max(0, 5 - (t - 3.6) * 3) : 0),
                9,
                { shut: 0, look: Math.sin(t) > 0 ? 1 : -1 }
            );
        }
        // The glass.
        p.rect(l, 8, 2, F - 8, 'a');
        p.rect(r - 2, 8, 2, F - 8, 'a');
        p.rect(l, F - 1, 88, 2, 'a');
        p.rect(l - 3, 8, 8, 2, 'w');
        p.rect(r - 5, 8, 8, 2, 'w');
        p.rect(l + 5, 16, 1, 14, 'w');
        p.rect(l + 5, 33, 1, 4, 'w');
        if (kind === 'steal' && ((t > 0.68 && t < 0.85) || (t > 1.48 && t < 1.65))) p.rect(r - 3, y - 14, 5, 22, 'h');
    };
    const fit = (p, cv, H) => {
        const w = cv.parentElement.clientWidth,
            u = w >= 880 ? 4 : w >= 500 ? 3 : 2,
            W = Math.floor(w / u);
        p.size(W, H);
        cv.style.width = W * u + 'px';
        cv.style.height = H * u + 'px';
    };
    // Runs while visible. Each scene can be paused, and reduced motion starts paused on its last frame.
    const live = (id, len, H, f) => {
        const el = $(id),
            cv = el.querySelector('canvas'),
            p = new Pix(cv),
            out = [...el.querySelectorAll('[data-say]')],
            b = el.querySelector('button');
        let t = 0,
            on = !calm.matches,
            seen = false,
            last = 0;
        const say = (...a) =>
            a.forEach((s, i) => {
                if (out[i].textContent !== s) {
                    out[i].textContent = s;
                    out[i].dataset.say = s;
                }
            });
        const draw = () => {
            fit(p, cv, H);
            const s = f(p, t, say);
            p.show(0, s && ((t * 30) | 0) % 2 ? s : 0);
        };
        if (!on) t = len - 0.6;
        const set = () => {
            b.textContent = on ? 'pause' : 'play';
        };
        b.onclick = () => {
            on = !on;
            if (on && t > len - 0.7) t = 0;
            set();
        };
        set();
        new IntersectionObserver(
            (e) => {
                seen = e[0].isIntersecting;
            },
            { threshold: 0.15 }
        ).observe(el);
        new ResizeObserver(draw).observe(el);
        const tick = (n) => {
            requestAnimationFrame(tick);
            if (n - last < 62) return;
            const d = Math.min(0.12, (n - last) / 1000);
            last = n;
            if (seen && on) {
                t = (t + d) % len;
                draw();
            }
        };
        requestAnimationFrame(tick);
        draw();
        return {
            seek: (v) => {
                on = false;
                set();
                t = v;
                draw();
            },
        };
    };
    return { Pix, fit, live, fix, plan, ids, trips, jar, cl, hash, C };
};
