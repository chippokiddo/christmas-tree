const cv = document.getElementById('c'),
    g = cv.getContext('2d');
let W, H, cw, ch, cols, rows, S, sky = [],
    born = null,
    mid = [],
    shoot = null,
    nextShoot = 9;

function size() {
    const d = devicePixelRatio || 1;
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = W * d;
    cv.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    ch = Math.max(7, Math.min(12, Math.min(W / 55, H / 70)));
    cw = ch * .6;
    cols = Math.ceil(W / cw);
    rows = Math.ceil(H / ch);
    S = Math.min(H * .265, W * .45);
    constellation();
}


function constellation() {
    const o = document.createElement('canvas'),
        x = o.getContext('2d'),
        h = Math.round(H * .34);
    o.width = W;
    o.height = h;
    const lines = ['Merry', 'Christmas', '♥'];
    const font = n => `${n}px "Trebuchet MS",Verdana,sans-serif`;
    x.font = font(100);
    const fs = Math.min(...lines.map(l => W * .86 / x.measureText(l).width * 100), h * .8 / lines.length);
    x.font = font(fs);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#fff';
    lines.forEach((l, i) => x.fillText(l, W / 2, h * .55 + (i - (lines.length - 1) / 2) * fs * 1.1));
    const d = x.getImageData(0, 0, o.width, h).data,
        step = Math.max(3, fs / 13);
    sky = [];
    for (let y = 0; y < h; y += step)
        for (let px = 0; px < W; px += step) {
            if (d[((y | 0) * o.width + (px | 0)) * 4 + 3] > 110) sky.push({
                x: px,
                y,
                p: Math.random() * 7,
                li: Math.max(0, Math.min(2, Math.round((y - h * .55) / (fs * 1.1)) + 1)),
                step
            });
        }
    mid = [0, 1, 2].map(i => h * .55 + (i - 1) * fs * 1.1);
}

addEventListener('resize', size);
size();

const R = Math.random,
    pts = [],
    glows = {};

let layer = 0;

const stages = [
    [0, 3, -1.1, 1.1],
    [3, 2, -.8, .95],
    [5, 1.5, -.8, .85],
    [6.5, .8, .95, 1.27],
    [7.3, 1, -1.07, -.85]
];

function add(x, y, z, c, col, light) {
    pts.push({
        x,
        y,
        z,
        c,
        col,
        light,
        layer,
        p: R() * 7
    });
}


function glow(x, y, r, col, a) {
    let s = glows[col];
    if (!s) {
        s = glows[col] = document.createElement('canvas');
        s.width = s.height = 64;
        const c = s.getContext('2d'),
            f = c.createRadialGradient(32, 32, 0, 32, 32, 32);
        f.addColorStop(0, col + 'cc');
        f.addColorStop(.25, col + '55');
        f.addColorStop(1, col + '00');
        c.fillStyle = f;
        c.fillRect(0, 0, 64, 64);
    }
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = a;
    g.drawImage(s, x - r, y - r, r * 2, r * 2);
    g.globalCompositeOperation = 'source-over';
}

const greens = ['#0b4a2c', '#11673a', '#1b8a49', '#2fae5c', '#63d283'];

for (let j = 0; j < 9; j++) {
    const t = (j + 1) / 9,
        base = 1 - 1.72 * t,
        reach = .08 + .74 * t,
        n = 9 + j * 4;
    for (let b = 0; b < n; b++) {
        const a = b / n * 6.283 + j * .7 + R() * .25,
            len = reach * (.82 + R() * .22);
        for (let k = 0; k <= 12; k++) {
            const f = k / 12,
                side = (R() - .5) * .22 * (1 - f * .6);
            const y = base + .24 * (1 - f) - .07 * Math.sin(f * 3.14) + .04 * f * f + (R() - .5) * .05;
            const tip = k > 10;
            add(Math.cos(a + side) * len * f, y, Math.sin(a + side) * len * f,
                tip ? '^' : '*+#;:' [(R() * 5) | 0],
                tip && R() < .4 ? '#d8f3ff' : greens[Math.min(4, (f * 3.6 + R() * 1.4) | 0)]);
        }
    }
}

const rim = y => .08 + .74 * Math.min(1, (1 - y) / 1.72);

layer = 1;
for (const [turns, shift, c, col, light, n] of [
    [5, 0, 'o', '#ffcf6b', true, 80],
    [5, 3.14, 'o', '#ffe9b0', true, 80],
    [4, 1.6, '.', '#fff4dc', false, 170]
]) {
    for (let i = 0; i < n; i++) {
        const f = (i + .5) / n,
            y = .88 - 1.6 * f + .035 * Math.sin(f * turns * 25),
            a = f * turns * 6.283 + shift,
            r = rim(y) * 1.01;
        add(Math.cos(a) * r, y, Math.sin(a) * r, c, col, light);
    }
}

layer = 2;
const bright = ['#ff3b4e', '#ffc62e', '#4db8ff', '#ff5fc4'];
for (let i = 0; i < 60; i++) {
    const y = .8 - 1.52 * Math.sqrt((i + .5) / 60),
        a = i * 2.4,
        r = rim(y) * 1.03,
        col = bright[i % 4];
    for (const [dx, dy, c, cl] of [
        [0, 0, '@', col],
        [.035, 0, ')', col],
        [-.035, 0, '(', col],
        [-.008, .03, '\'', '#ffffff']
    ])
        add(Math.cos(a) * r - Math.sin(a) * dx, y + dy, Math.sin(a) * r + Math.cos(a) * dx, c, cl, c === '@' && i % 2 === 0);
}

layer = 0;
for (let i = 0; i < 260; i++) {
    const a = R() * 6.283;
    add(Math.cos(a) * .13, -.8 - R() * .25, Math.sin(a) * .13, '|', R() < .5 ? '#8a5a32' : '#6b4224');
}
layer = 4;
[
    [.45, .25, '#e0344a'],
    [-.4, .4, '#3f7fe0'],
    [-.15, -.55, '#a455d6'],
    [.2, .55, '#f08a2c']
].forEach(([x, z, col]) => {
    for (let i = 0; i < 220; i++) {
        const p = [R() - .5, R() - .5, R() - .5];
        p[(R() * 3) | 0] = R() < .5 ? -.5 : .5;
        const ribbon = Math.abs(p[0]) < .1 || Math.abs(p[2]) < .1;
        add(x + p[0] * .22, -.96 + p[1] * .18, z + p[2] * .22, ribbon ? '+' : '#', ribbon ? '#ffe28a' : col);
    }
});
layer = 0;
for (let i = 0; i < 500; i++) {
    const a = R() * 6.283,
        r = Math.sqrt(R()) * .95;
    add(Math.cos(a) * r, -1.07, Math.sin(a) * r, '.', '#aebfe8');
}

layer = 3;
for (let i = 0; i < 10; i++) {
    const a = i * .628,
        r = i % 2 ? .05 : .14;
    for (let k = 0; k <= 4; k++) add(Math.sin(a) * r * k / 4, 1.11 + Math.cos(a) * r * k / 4, 0, '*', '#ffe760');
}

const snow = Array.from({
    length: 70
}, () => ({
    x: R(),
    y: R(),
    z: R(),
    c: R() < .2 ? '*' : '.'
}));

const night = Array.from({
    length: 520
}, (_, i) => {
    const x = R(),
        band = i > 260;
    return {
        x,
        y: band ? .55 - .45 * x + (R() - .5) * (R()) * .3 : R() * .9,
        p: R() * 7,
        c: !band && i < 14 ? '+' : !band && i < 60 ? '·' : '.',
        a: band ? .15 + R() * .3 : .35 + R() * .55,
        col: ['#ffffff', '#bcd2ff', '#ffe9c4'][(R() * R() * 3) | 0]
    };
});

let spin = 0,
    vel = 0,
    drag = null,
    dragStartX = 0,
    last = 0;
const speed = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : .35;

cv.onpointerdown = e => {
    drag = e.clientX;
    dragStartX = e.clientX;
    vel = 0;
    cv.setPointerCapture(e.pointerId);
    cv.style.cursor = 'grabbing';
};
cv.onpointermove = e => {
    if (drag !== null) {
        const dx = (e.clientX - drag) * .01;
        spin -= dx;
        vel = -dx;
        drag = e.clientX;
    }
};
cv.onpointerup = cv.onpointercancel = e => {
    if (drag !== null && Math.abs(e.clientX - dragStartX) < 5 && e.clientY < H * .45) {
        shoot = {
            t: last,
            x: e.clientX,
            y: e.clientY
        };
    }
    drag = null;
    cv.style.cursor = 'grab';
};

function frame(ms) {
    const t = ms / 1000,
        dt = Math.min(.05, t - last);
    last = t;
    if (drag === null) {
        spin += dt * speed + vel;
        vel *= 0.94;
    }
    g.clearRect(0, 0, W, H);

    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
        const ax = W * (0.25 + i * 0.25) + Math.sin(t * 0.2 + i * 2) * W * 0.12;
        const ay = H * 0.22 + Math.cos(t * 0.15 + i) * H * 0.05;
        const ar = Math.min(W, H) * 0.45;
        const grad = g.createRadialGradient(ax, ay, 0, ax, ay, ar);
        const cols = ['rgba(45, 212, 191, 0.07)', 'rgba(167, 139, 250, 0.06)', 'rgba(56, 189, 248, 0.05)'];
        grad.addColorStop(0, cols[i]);
        grad.addColorStop(1, 'transparent');
        g.fillStyle = grad;
        g.fillRect(0, 0, W, H * 0.65);
    }
    g.restore();

    g.textBaseline = 'top';
    g.font = '12px monospace';
    for (const s of night) {
        g.globalAlpha = s.a * (.75 + .25 * Math.sin(t * .6 + s.p));
        g.fillStyle = s.col;
        g.fillText(s.c, s.x * W, s.y * H);
    }
    g.fillStyle = '#dbe6ff';
    for (const s of snow) {
        if (speed) s.y = (s.y + (.015 + s.z * s.z * .06) * dt) % 1;
        g.globalAlpha = .2 + s.z * .55;
        g.font = `${7 + s.z * s.z * 9}px monospace`;
        g.fillText(s.c, (s.x + Math.sin(t * .7 + s.y * 9 + s.z * 6) * .015) * W, s.y * H);
    }
    if (born === null) born = t;

    const age = speed ? t - born : 99;
    const grown = Math.min(1, age / stages[0][1]);
    const edges = stages.map(([start, dur, lo, hi]) => age < start ? -Infinity : lo + (hi - lo) * Math.min(1, (age - start) / dur));

    if (speed && t > nextShoot) {
        shoot = {
            t,
            x: R() * W * .6,
            y: R() * H * .3
        };
        nextShoot = t + 8 + R() * 10;
    }
    if (shoot && t - shoot.t < 1) {
        const a = t - shoot.t,
            x = shoot.x + a * W * .4,
            y = shoot.y + a * H * .18;
        g.fillStyle = '#fff';
        g.font = `${ch}px monospace`;
        for (let k = 0; k < 9; k++) {
            g.globalAlpha = Math.sin(a * Math.PI) * (1 - k / 9);
            g.fillText(k ? (k < 4 ? '-' : '.') : '*', x - k * cw * 1.4, y - k * cw * .63);
        }
    }

    const hues = ['#ffffff', '#ffffff', '#c77dff'],
        fire = [9.2, 10.2, 11.2];
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) {
        const a = age - fire[i],
            x = W / 2,
            y = mid[i];
        if (a > -.9 && a < 0) {
            const q = 1 + a / .9,
                from = H * .67 - 1.09 * S;
            for (let k = 0; k < 6; k++) {
                const p = Math.max(0, q - k * .04);
                glow(x, from + (y - from) * (1 - (1 - p) * (1 - p)), 9 - k, hues[i], 1 - k * .15);
            }
        }
        if (a >= 0 && a < 1.5) {
            const r = Math.min(W * .4, H * .2) * (1 - Math.pow(1 - a / 1.5, 3));
            glow(x, y, W * .2, hues[i], Math.max(0, .7 - a));
            g.fillStyle = hues[i];
            g.globalAlpha = 1 - a / 1.5;
            g.font = 'bold 14px monospace';
            for (let k = 0; k < 36; k++) {
                const an = k * .1745,
                    m = r * (k % 2 ? 1 : .65);
                g.fillText('*', x + Math.cos(an) * m, y + Math.sin(an) * m * .6 + a * a * 25);
            }
        }
    }
    g.textAlign = 'center';
    for (const s of sky) {
        const a = age - fire[s.li];
        if (a < 0) continue;
        const f = speed ? Math.max(0, (a - 5) / 2.5) : 0;
        if (f >= 1) continue;
        const q = Math.min(1, a / 1.3),
            e = 1 - Math.pow(1 - q, 4),
            y = mid[s.li];
        const tw = Math.sin(t * .8 + s.p);
        g.font = `bold ${s.step * (tw > .93 ? 2.6 : 1.7)}px monospace`;
        g.fillStyle = q < .5 ? '#fff' : hues[s.li];
        const flicker = f > 0 ? .65 + .35 * Math.sin(t * 14 + s.p * 9) : 1;
        g.globalAlpha = (.8 + .2 * tw) * (1 - f) * flicker;
        g.fillText(f > .5 ? '.' : tw > .93 ? '+' : '*',
            W / 2 + (s.x - W / 2) * e * (1 + .08 * f),
            y + (s.y - y) * e + Math.sin(q * Math.PI) * 12 + f * f * (20 + s.p * 5));
    }
    g.textBaseline = 'top';
    g.globalAlpha = 1;
    g.textAlign = 'left';
    const buf = new Map(),
        c = Math.cos(spin),
        n = Math.sin(spin);
    for (const p of pts) {
        if (p.y > edges[p.layer]) continue;
        const x = p.x * c - p.z * n,
            z = p.x * n + p.z * c;
        const k = 4 / (4 - z),
            yy = p.y * .98 - z * .14;
        const col = Math.round((W / 2 + x * S * k) / cw),
            row = Math.round((H * .67 - yy * S * k) / ch);
        const key = row * 1000 + col,
            old = buf.get(key);
        if (!old || z > old.z) buf.set(key, {
            p,
            z,
            col,
            row
        });
    }

    glow(W / 2, H * .67, S * 1.15, '#2f8f6a', .28 * grown);
    glow(W / 2, H * .67 + 1.07 * S, S * 0.9, '#ffd88a', 0.12 * grown);
    glow(W / 2, H * .67 + 1.05 * S, S * 0.55, '#c77dff', 0.08 * grown);
    glow(W / 2, H * .67 - 1.09 * S, S * .5 * (1 + .08 * Math.sin(t * 1.7)), '#ffd86b', .85 * Math.min(1, Math.max(0, (age - stages[3][0]) / stages[3][1])));

    g.font = `bold ${ch}px ui-monospace,Menlo,Consolas,monospace`;
    for (const {
        p,
        z,
        col,
        row
    }
        of buf.values()) {
        const depth = Math.max(.28, Math.min(1, .68 + z * .55));
        const lit = p.light ? .5 + .5 * Math.sin(t * .9 + p.p) : 0;
        if (p.light) glow((col + .5) * cw, (row + .5) * ch, ch * (1 + lit * 1.3), p.col, lit * depth);
        g.globalAlpha = p.light ? depth * (.45 + .55 * lit) : depth;
        g.fillStyle = p.col;
        g.fillText(p.c, col * cw, row * ch);
    }
    g.globalAlpha = 1;
    requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
