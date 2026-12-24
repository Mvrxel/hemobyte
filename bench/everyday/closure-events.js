// An event emitter with bound methods, wildcard listeners, removal during dispatch and a middleware chain.
class Emitter {
    constructor() { this.listeners = new Map(); }
    on(name, listener) {
        if (!this.listeners.has(name)) this.listeners.set(name, []);
        this.listeners.get(name).push(listener);
        return () => this.off(name, listener);
    }
    once(name, listener) {
        const off = this.on(name, (...args) => { off(); listener(...args); });
        return off;
    }
    off(name, listener) {
        this.listeners.set(name, this.listeners.get(name).filter(other => other !== listener));
    }
    emit(name, ...args) {
        for (const key of [name, "*"]) this.listeners.get(key)?.forEach(listener => listener(...args));
    }
}
class Account {
    constructor(bus) {
        this.balance = 0;
        this.deposit = this.deposit.bind(this);
        bus.on("deposit", this.deposit);
    }
    deposit(amount) { this.balance += amount; }
}
const bus = new Emitter(), accounts = Array.from({ length: 4 }, () => new Account(bus));
let seen = 0, single = 0;
bus.on("*", amount => { seen += amount & 1; });
const middleware = [
    (request, next) => next({ ...request, user: request.id % 5 }),
    (request, next) => request.user === 4 ? { status: 403 } : next(request),
    (request, next) => { const reply = next(request); reply.length = reply.body.length; return reply; },
    request => ({ status: 200, body: "hello " + request.id })
];
const run = (request, at = 0) => middleware[at](request, changed => run(changed, at + 1));
const status = { 200: 0, 403: 0 };
let length = 0;
for (let i = 0; i < 24000; i++) {
    bus.emit("deposit", i % 10);
    if (i % 50 === 0) bus.once("deposit", amount => { single += amount; });
    if (i % 2) {
        const reply = run({ id: i });
        status[reply.status]++;
        length += reply.length ?? 0;
    }
}
print(accounts.map(account => account.balance).join() + " " + seen + " " + single + " " + JSON.stringify(status) + " " + length);
