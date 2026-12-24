// Many small JSON messages: parse a request, answer it and serialize the reply, as an RPC server does.
const store = {}, log = [];
const methods = {
    put({ key, value }) { store[key] = value; return { ok: true }; },
    get({ key }) { return { ok: key in store, value: store[key] ?? null }; },
    sum({ keys }) { return { ok: true, value: keys.reduce((total, key) => total + (store[key]?.n ?? 0), 0) }; }
};
let bytes = 0, refused = 0, checksum = 0;
for (let i = 0; i < 18000; i++) {
    const method = ["put", "get", "sum", "drop"][i % 23 === 0 ? 3 : i % 3], key = "k" + i % 500;
    const request = `{"jsonrpc":"2.0","id":${i},"method":"${method}","params":{"key":"${key}","value":{"n":${i},"s":"v${i}"},"keys":["${key}","k1","k2"]}}`;
    const { id, method: name, params } = JSON.parse(request);
    const handler = methods[name];
    const reply = JSON.stringify(handler ? { jsonrpc: "2.0", id, result: handler(params) }
        : { jsonrpc: "2.0", id, error: { code: -32601, message: "no method " + name } });
    if (!handler) refused++;
    bytes += reply.length;
    checksum = (checksum * 31 + reply.charCodeAt(reply.length - 3)) % 1000003;
    if (i % 2000 === 0) log.push(reply);
}
print(bytes + " " + refused + " " + checksum);
print(log.join("\n"));
