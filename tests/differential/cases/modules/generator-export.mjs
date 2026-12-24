let base = 2;
export function* count(step) {
    yield base;
    base += step;
    yield base;
}
export default function* (step) { yield* count(step); }
