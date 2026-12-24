// Promise jobs: awaits, chained reactions, Promise.all and rejections.
async function work(i) {
    const value = await i;
    if (value % 10 === 9) throw new RangeError("bad " + value);
    return value * 2;
}
async function main() {
    let sum = 0, failed = 0, order = 0;
    for (let batch = 0; batch < 700; batch++) {
        const tasks = Array.from({ length: 50 }, (_, i) =>
            work(batch + i).then(value => { order = (order * 3 + value) % 1000003; return value; })
                .catch(error => { failed += error instanceof RangeError ? 1 : 1000; return 0; }));
        for (const value of await Promise.all(tasks)) sum += value;
    }
    print(sum + " " + failed + " " + order);
}
main();
