await using outer = {
    async [Symbol.asyncDispose]() { await 0; print("outer", this === outer); }
};
for (await using x of [1, 2].map(n => ({
    n,
    async [Symbol.asyncDispose]() { await 0; print("inner", this.n); }
}))) print("body", x.n);
print("end");
