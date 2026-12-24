async function run() {
    {
        await using nil = null;
        print("before");
    }
    print("after");
    await using fallback = {
        get [Symbol.asyncDispose]() { print("lookup"); return null; },
        get [Symbol.dispose]() {
            print("fallback");
            return function () { print(this === fallback); return { then() { print("wrong"); } }; };
        }
    };
    await using a = { async [Symbol.asyncDispose]() { print("a"); await 0; throw 1; } };
    await using b = {
        [Symbol.asyncDispose]() { return { then(resolve, reject) { print("b"); reject(2); } }; },
        get [Symbol.dispose]() { throw "wrong"; }
    };
    throw undefined;
}
run().catch(e => print(e.name, e.error, e.suppressed.error, e.suppressed.suppressed));
print("start");
