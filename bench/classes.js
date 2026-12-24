// An event simulation with classes, inheritance, accessors, destructuring and spread.
class Heap {
    constructor() { this.items = []; }
    get size() { return this.items.length; }
    push(item) {
        const items = this.items;
        let i = items.length;
        items.push(item);
        while (i > 0) {
            const parent = (i - 1) >> 1;
            if (!item.before(items[parent])) break;
            items[i] = items[parent];
            i = parent;
        }
        items[i] = item;
    }
    pop() {
        const items = this.items, first = items[0], last = items.pop();
        if (items.length > 0) {
            let i = 0;
            for (;;) {
                let child = 2 * i + 1;
                if (child >= items.length) break;
                if (child + 1 < items.length && items[child + 1].before(items[child])) child++;
                if (!items[child].before(last)) break;
                items[i] = items[child];
                i = child;
            }
            items[i] = last;
        }
        return first;
    }
}
class Event {
    static made = 0;
    constructor(time, target) {
        this.time = time;
        this.target = target;
        this.id = Event.made++;
    }
    before(other) { return this.time < other.time || this.time === other.time && this.id < other.id; }
    run(queue) { return { cost: 0, weight: 1 }; }
}
class Arrival extends Event {
    run(queue) {
        const { target, time } = this;
        const start = Math.max(time, target.freeAt), work = 3 + this.id % 11;
        target.freeAt = start + work;
        queue.push(new Departure(target.freeAt, target, start - time));
        return { ...super.run(queue), cost: work };
    }
}
class Departure extends Event {
    constructor(time, target, waited) {
        super(time, target);
        this.waited = waited;
    }
    run(queue) {
        const { target } = this;
        target.log(this.waited);
        if (Event.made < 60000) queue.push(new Arrival(this.time + this.id % 17, target.next));
        return super.run(queue);
    }
}
class Server {
    #waits = [0, 0, 0];
    freeAt = 0;
    log(waited) { this.#waits[waited === 0 ? 0 : waited < 10 ? 1 : 2]++; }
    get waits() { return [...this.#waits]; }
}
const servers = Array.from({ length: 5 }, () => new Server()), queue = new Heap();
servers.forEach((server, i) => { server.next = servers[(i + 1) % servers.length]; });
for (let i = 0; i < 40; i++) queue.push(new Arrival(i * 2, servers[i % servers.length]));
let cost = 0, handled = 0, now = 0;
while (queue.size > 0) {
    const event = queue.pop(), result = event.run(queue);
    cost += result.cost;
    handled += result.weight;
    now = event.time;
}
print(`${handled} ${cost} ${now}`);
print(servers.map(server => server.waits.join("/")).join(" "));
