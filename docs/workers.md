# Run hemobyte in a Cloudflare Worker

This Worker runs the script in the body of a POST request. It is [index.js](../wasm/examples/worker/index.js) with its [wrangler.jsonc](../wasm/examples/worker/wrangler.jsonc):

```js
import { Sandbox, ScriptError } from 'hemobyte';

// The clock of a Worker stands still while a script runs, so `steps` is what ends an endless loop.
const tools = { double: { read: x => 2 * x } };
const sandbox = new Sandbox({ tools, steps: 5e6, memoryBytes: 16 * 2 ** 20 });
// The first run compiles the engine and the second module with Intl. Out here that does not count against a request.
await sandbox.run('return (1).toLocaleString()');

export default {
    async fetch(request) {
        const lines = [];
        try {
            const result = await sandbox.run(await request.text(), { log: line => lines.push(line), signal: request.signal });
            return Response.json({ result: result.value, lines });
        } catch (error) {
            if (!(error instanceof ScriptError)) throw error;
            const { code, message, line, column } = error;
            return Response.json({ error: { code, message, line, column }, lines }, { status: 422 });
        }
    },
};
```

`curl --data 'return await double(21)' http://localhost:8787` against the local runtime answers `{"result":42,"lines":[]}`. A script that fails gets status 422 with its `code`, `message`, `line` and `column`.

The import is the same as in Node. The package's `workerd` entry loads the three modules for you.

## Set steps

**Set `steps` in every Worker.** The clock of a deployed Worker stands still while code runs, so `timeoutMs` cannot end a loop there. It still ends a script that waits.

The local runtime takes about 7 ms per million steps on our machine. Keep the limit well below the [CPU time](https://developers.cloudflare.com/workers/platform/limits/) of your plan, because Cloudflare ends the whole request there.

## Memory

An isolate has 128 MB for everything. The engine takes about 1.2 MB of it, and with `Intl` 11 MB. V8 also keeps all three compiled modules from the start, whether a script uses them or not.

Memory that a WebAssembly instance took never goes back to the system. The sandbox therefore starts a new instance when an idle one has more than `keepBytes`, by default 64 MiB. Lower that and `memoryBytes` if you need the room yourself.

## Warm up outside of fetch

**On the Free plan, warm the sandbox up outside of `fetch`.** A request has [10 ms of CPU time](https://developers.cloudflare.com/workers/platform/limits/#cpu-time) there, and Cloudflare only tolerates it if a Worker goes over that now and then. Code outside of `fetch` has one second instead.

```js
const sandbox = new Sandbox();
await sandbox.run('return (1).toLocaleString()');       // 'return 1' if your scripts need no Intl
```

- The first run of an isolate takes 20 ms, because V8 compiles the engine as it goes. The first use of `Intl` takes another 14 ms, although `intl.wasm` is compiled already.
- After the warm-up, the first run in a request took 2.5 ms, and the first price in German 5 ms.
- Cloudflare allows no timers and no network calls outside of `fetch`. The warm-up script needs neither, but one that waits for a tool would fail, because its time limit is a timer.

We measured all of this in Cloudflare's local runtime, not in a deployed Worker.

## Upload size

Your upload contains three modules, 13.0 MB together, or 3.5 MB [without Intl](typescript.md#without-intl). Cloudflare allows 64 MiB on every plan, measured before compression.
