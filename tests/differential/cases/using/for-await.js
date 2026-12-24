async function run() {
    let n = 0;
    const source = {
        [Symbol.asyncIterator]() { return this; },
        async next() {
            print("next", ++n);
            return { value: { n, async [Symbol.asyncDispose]() { await 0; print("dispose", this.n); } } };
        },
        async return() { await 0; print("close"); return {}; }
    };
    for await (await using x of source) {
        if (x.n === 1) continue;
        return x.n;
    }
}
run().then(n => print("return", n));
