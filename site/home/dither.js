// Astro subset of dithercn e37b626, lib/dither/{matrices.ts,pattern.tsx}.
// MIT, Leo and Shadcn Labs. See public/assets/dithercn-LICENSE.txt.
const bayerRanks = (size) => {
    const ranks = new Uint8Array(size * size);
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            let rank = 0;
            for (let bit = 1; bit < size; bit *= 2) {
                const xBit = Math.floor(x / bit) % 2;
                const yBit = Math.floor(y / bit) % 2;
                rank = rank * 4 + 2 * ((xBit + yBit) % 2) + yBit;
            }
            ranks[y * size + x] = rank;
        }
    }
    return ranks;
};

export const ranks = bayerRanks(8);
export const thresholds = Float32Array.from(ranks, rank => (rank + 0.5) / 64);

export function ditherPath(level) {
    let path = '';
    for (let y = 0; y < 8; y++) {
        let start = -1;
        for (let x = 0; x <= 8; x++) {
            const inked = x < 8 && level > thresholds[y * 8 + x];
            if (inked && start === -1) start = x;
            else if (!inked && start !== -1) {
                path += `M${start} ${y}h${x - start}v1h${start - x}z`;
                start = -1;
            }
        }
    }
    return path;
}
