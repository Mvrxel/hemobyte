# Embed hemobyte in Blood

From the workspace root:

```sh
blood run embed.main
blood test examples/embed/src/embed_tests.blood
```

The example registers `quote` once. JavaScript calls `quote({units: 6})`, Blood returns a JS object `{total: 42}`, and JS reads `.total`. Neither side serializes the data. The next script increments `count` before passing a string instead of a number. A long loop then exhausts its budget. The same VM can still call `quote` with the updated count:

```text
value: 42.0
caught: TypeError: expected numeric units
    at <eval> (change.js:1:15)
interrupted
captured: before 6
captured: after 7 49
```

`vm.host_fn(name, length, id)` defines a global function. `length` sets the JS `.length` property. `Host.call` receives the full `u32` ID and the actual arguments via `vm.arg`. The example accepts only an own numeric `units` field in the range 0 to 10,000. It never calls getters. `vm.error` creates a JS exception that a script can catch.

Read a returned value or describe an error before calling into that VM again. A throw preserves earlier assignments and output. A new VM starts with separate globals. Discard a VM after `Halted(Internal)`.

Each evaluation gets 1,000 steps. JS cannot catch step exhaustion. Steps do not limit elapsed time, Blood callback work or output size. `Capture` copies each borrowed write and drains the lines at the end. It uses a fixed clock and seed, refuses module loads and sets no output limit.

## Retry a reservation without booking twice

```sh
blood run retry_host.main
blood test examples/embed/src/retry_host_tests.blood
```

The [reservation host](src/retry_host.blood) starts a fresh `hb.AgentRun` for every attempt. Blood assigns a key per order and logical step, such as `order-7/reserve`. A VM ticket only routes a reply within one attempt. `snapshot_args` copies the carrier and price before JS can change them. The host compares both fields regardless of property order.

```text
order-7/reserve: interrupted (writes: 1)
order-7/reserve: {"booking":"R1","carrier":"rail"} (writes: 1)
order-7/reserve: conflict (writes: 1)
order-8/reserve: unconfirmed: reconcile with carrier (writes: 2)
order-8/reserve: unconfirmed: reconcile with carrier (writes: 2)
```

The host records the key and offer **before dispatch** and saves the carrier's confirmation before delivering a copy with `import_data`. Order 7 exhausts its steps after mutating that copy. Its retry receives the original receipt. A different price for the same key fails. Order 8 loses the carrier's reply after booking. The host reports the uncertainty on every retry and never resends the request.

This example allows one reservation per attempt and processes attempts serially. Its in-memory journal disappears on restart. A production host needs durable, atomic claims shared by all workers. Use the same key with a carrier that supports deduplication or status lookup. Reconcile unknown outcomes before deciding whether to try again. Cancelling a VM cannot undo an external write.
