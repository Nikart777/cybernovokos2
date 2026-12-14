// Lid-local sections in thousandths: x, y, z, half-width, shear, rise.
const high = [
      65,  40, 328, 106,    0,  37,
     298,  84, 370, 172,  -14,  53,
     612, 188, 492, 275,  -66,  84,
     986, 323, 716, 376, -119, 115,
    1262, 418, 810, 433, -156, 128,
    1425, 468, 771, 445, -165, 133,
    1502, 480, 634, 441, -169, 126,
    1448, 451, 471, 417, -143, 100,
    1258, 393, 350, 391, -111,  79,
     958, 325, 267, 328,  -72,  53,
     584, 214, 212, 221,  -52,  39,
     295, 107, 232, 124,  -23,  24,
      62,  52, 260,  84,    0,  22,
];
const low = [
      62,  -95, 306,  90,   0, -35,
     316, -216, 304, 144,  36, -45,
     646, -381, 387, 229,  77, -55,
     982, -531, 444, 307, 119, -62,
    1235, -655, 425, 342, 145, -68,
    1370, -710, 335, 358, 152, -71,
    1387, -738, 214, 356, 153, -46,
    1288, -715, 125, 339, 133, -12,
    1092, -633, 102, 308, 112,   6,
     785, -513, 135, 234,  76,   8,
     451, -342, 170, 162,  51, -17,
     263, -196, 212, 118,  16, -29,
      54,  -74, 243,  76,   0, -17,
];
const back = [
      90,  90, 148, 115,   0,   0,
     490, 320,  73, 170, -20,   0,
    1150, 590,  56, 244, -60,   6,
    1520, 620, 107, 250, -50,  16,
    1850, 660, 345, 251, -60,  64,
    2240, 670, 595, 259, -87,  69,
    2510, 600, 534, 258, -55,  31,
    2850, 470, 248, 251,  14, -40,
    3085, 320, 109, 246,  42, -30,
];
const near = [
      90,  -20, 108,  73,   0,  0,
     540,  -68,  60, 132,  20,  0,
     980, -127,  59, 191,  20,  4,
    1520, -189,  68, 211,  17,  7,
    1920, -270, 160, 243,  33, 36,
    2230, -387, 274, 251,  67, 28,
    2510, -550, 208, 246,  86,  5,
    2780, -788,  82, 249, 119, 12,
    2996, -997, 113, 255, 142, 42,
];

const { sin, cos, exp, abs, PI, max, min, floor } = Math;

// Catmull–Rom. Clamp the segment only, so endpoint normals can use t ± ε.
function section(keys: number[], t: number) {
    const n = keys.length / 6 - 1;
    const i = max(0, min(floor(t * n), n - 1));
    const u = t * n - i;
    const start = 6 * i;
    return keys.slice(start, start + 6).map((q, j) => {
        const k = start + j;
        const p = keys[k - 6] ?? q, r = keys[k + 6], d = keys[k + 12] ?? r;
        return (q + .5*u*(r-p + u*(2*p-5*q+4*r-d + u*(3*(q-r)+d-p)))) / 1000;
    });
}

export function makeBow(surface: (rows: number, cols: number, point: (t: number, u: number) => [number, number, number]) => void): void {
    for (const side of [-1, 1]) {
        for (const keys of [high, low]) surface(36, 8, (t, u) => {
            const [r, y, z, w, shear, rise] = section(keys, t);
            const v = u * side, a = PI*t, b = sin(a);
            const phase = 2.8*t + side*.28 + (keys === low ? .46 : 0);
            const folds = exp(-1.75*r) * (.05*sin(6.9*v+phase) + .018*sin(11*v-phase));
            const crown = (1-v*v) * (.036*cos(a) + .01*sin(5*v+phase));
            const roll = .015*b*b*sin(3.2*v+side);
            return [
                side * (r + shear*v + .019*b*(1-v*v)),
                y + w*v + .028*side*b,
                max(.037, z + rise*v + folds + crown + roll + .019*side*sin(2*a)),
            ];
        });
    }

    for (const keys of [back, near]) surface(36, 8, (t, v) => {
        const s = t - .104*t**8*(1-abs(v));
        const [x, y, z, w, shear, rise] = section(keys, s);
        const h = z + rise*v + (.012 + .011*sin(7*s))*(1-v*v) + .009*sin(4*v+9*s)*sin(PI*s);
        return [x + shear*v, y + w*v, max(.037, h)];
    });

    const soften = (x: number) => x*(1.25 - .25*x*x);
    surface(32, 9, (t, u) => {
        const a = 2*PI*(t-floor(t));
        const tuck = 1 - .069*abs(u)**10 + .046*u*u + .013*sin(6*u+3*a);
        return [
            .206*u + .014*sin(a+.7) + .006*sin(2*a),
            -.345*soften(cos(a))*tuck,
            max(.037, .297 + .253*soften(sin(a))*tuck + .008*u),
        ];
    });
}
