// Graph algorithms on Map and Set: breadth-first search, shortest paths with a heap and a topological order.
class Heap {
    constructor() { this.items = []; }
    push(cost, value) {
        const items = this.items;
        let at = items.length;
        items.push([cost, value]);
        while (at > 0) {
            const parent = at - 1 >> 1;
            if (items[parent][0] <= items[at][0]) break;
            [items[parent], items[at]] = [items[at], items[parent]];
            at = parent;
        }
    }
    pop() {
        const items = this.items, top = items[0], last = items.pop();
        if (items.length) {
            items[0] = last;
            for (let at = 0; ;) {
                let least = at;
                for (const child of [2 * at + 1, 2 * at + 2]) if (child < items.length && items[child][0] < items[least][0]) least = child;
                if (least === at) break;
                [items[least], items[at]] = [items[at], items[least]];
                at = least;
            }
        }
        return top;
    }
}
const graph = new Map(), size = 1500;
for (let i = 0; i < size; i++) graph.set("v" + i, new Map());
for (let i = 0; i < size; i++)
    for (const [step, cost] of [[1, 9], [7, 31 + i % 5], [i % 90 + 2, 40 + i % 77]]) graph.get("v" + i).set("v" + (i + step) % size, cost);
function reach(start) {
    const depth = new Map([[start, 0]]), queue = [start];
    for (const node of queue) for (const next of graph.get(node).keys()) if (!depth.has(next)) { depth.set(next, depth.get(node) + 1); queue.push(next); }
    return Math.max(...depth.values());
}
function paths(start) {
    const best = new Map([[start, 0]]), done = new Set(), heap = new Heap();
    heap.push(0, start);
    while (heap.items.length) {
        const [cost, node] = heap.pop();
        if (done.has(node)) continue;
        done.add(node);
        for (const [next, weight] of graph.get(node)) {
            const through = cost + weight;
            if (through < (best.get(next) ?? Infinity)) { best.set(next, through); heap.push(through, next); }
        }
    }
    let sum = 0;
    for (const cost of best.values()) sum += cost;
    return sum;
}
function sorted() {
    const waiting = new Map(), out = [];
    for (const node of graph.keys()) waiting.set(node, 0);
    const edges = [...graph].map(([node, next], i) => [node, [...next.keys()].filter(to => Number(to.slice(1)) > i)]);
    for (const [, next] of edges) for (const to of next) waiting.set(to, waiting.get(to) + 1);
    const ready = [...waiting].filter(([, count]) => count === 0).map(([node]) => node), after = new Map(edges);
    while (ready.length) {
        const node = ready.pop();
        out.push(node);
        for (const to of after.get(node)) { waiting.set(to, waiting.get(to) - 1); if (waiting.get(to) === 0) ready.push(to); }
    }
    return out.length + out[700];
}
for (let i = 0; i < 6; i++) print(reach("v" + i * 100) + " " + paths("v" + i * 211) + " " + sorted());
