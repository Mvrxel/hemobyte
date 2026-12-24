// Planets as objects with double fields: pairwise forces, positions and the total energy.
const bodies = [
    { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, mass: 39.47841760435743 },
    { x: 4.84143144246472, y: -1.16032004402742, z: -0.10362204447112, vx: 0.60632639299583, vy: 2.81198684491626, vz: -0.02521836165988, mass: 0.03769367487039 },
    { x: 8.34336671824458, y: 4.12479856412430, z: -0.40352341711432, vx: -1.01077434617879, vy: 1.82566237123041, vz: 0.00841576137658, mass: 0.01128632613196 },
    { x: 12.89436956213913, y: -15.11115140169863, z: -0.22330757889266, vx: 1.08279100644154, vy: 0.86871301816960, vz: -0.01083263740136, mass: 0.00172372405705 },
    { x: 15.37969711485091, y: -25.91931460998796, z: 0.17925877295037, vx: 0.97909073224389, vy: 0.59469899864767, vz: -0.03475595555079, mass: 0.00203368686992 }
];
function advance(dt) {
    for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        for (let j = i + 1; j < bodies.length; j++) {
            const b = bodies[j], dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
            const squared = dx * dx + dy * dy + dz * dz, force = dt / (squared * Math.sqrt(squared));
            a.vx -= dx * b.mass * force;
            a.vy -= dy * b.mass * force;
            a.vz -= dz * b.mass * force;
            b.vx += dx * a.mass * force;
            b.vy += dy * a.mass * force;
            b.vz += dz * a.mass * force;
        }
    }
    for (const body of bodies) {
        body.x += dt * body.vx;
        body.y += dt * body.vy;
        body.z += dt * body.vz;
    }
}
function energy() {
    let sum = 0;
    bodies.forEach((a, i) => {
        sum += a.mass * (a.vx ** 2 + a.vy ** 2 + a.vz ** 2) / 2;
        for (const b of bodies.slice(i + 1)) sum -= a.mass * b.mass / Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2);
    });
    return sum;
}
print(energy().toFixed(9));
for (let i = 0; i < 15000; i++) advance(0.01);
print(energy().toFixed(9));
