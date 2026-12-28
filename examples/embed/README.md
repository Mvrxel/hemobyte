# Embed hemobyte in Blood

## Add the engine to your own package

```sh
blood pkg add github:Mvrxel/hemobyte@v0.3.0 --path engine --name hb
```

Save this as `src/app.blood`, with `entry: "app.main"` and `caps: [.Stdio]` in your `package.blood`, and run `blood run`. It prints `42.0`:

```blood
namespace app

layer Shop: hb.Host {
    fn call(mut vm: hb.Vm, _id: u32, c: hb.Call) -> hb.Value fails { hb.Stop } { hb.Value.num(3.5) }
    fn load(_name: str, _from: str) -> Option<Vec<u8>> { .None }    // no imports
    fn write(_stream: u8, _bytes: [u8]) {}
    fn now_ms() -> f64 { 0.0 }
    fn seed() -> u64 { 1 }
}

pub fn main() needs { std.sys.Stdio } fails { hb.Stop, hb.EvalError, std.sys.IoError } {
    provide { Shop } {
        let vm = hb.Vm.new(hb.Limits { steps: 100_000 })
        vm.host_fn("price", 1, 1)?
        let total = vm.eval(b"12 * price('bolt')", "app.js", false)?
        std.sys.Stdio.write_out("${total.as_num()}\n")?    // 42.0
    }
}
```

**The package has the name of its namespace, `hb`**, and needs no capabilities. Your program provides one layer, `hb.Host`, with everything that a script can reach.

### Leave out Intl and Temporal

**Their code and tables are two thirds of the program.** If your scripts need neither, override one more function in your layer, and tell the VM:

```blood
layer Shop: hb.Host {
    fn intl(mut vm: hb.Vm, _id: u16, _c: hb.Call) -> hb.Value fails { hb.Stop } { fail hb.no_intl(mut vm) }
    // the other functions, as above
}

let vm = hb.Vm.new(hb.Limits { steps: 100_000, intl: false })
```

Scripts then find no `Intl` and no `Temporal`. The locale methods of numbers and dates throw a `TypeError` that says why, and so do `localeCompare`, `toLocaleUpperCase` and `toLocaleLowerCase` with a locale.

Without a locale and options, `localeCompare` still sorts ASCII text as the full engine does. It can throw for other text.

## Run the example

From the workspace root:

```sh
blood run embed.main
blood test examples/embed/src/embed_tests.blood
```

```text
value: 42.0
caught: TypeError: expected numeric units
    at <eval> (change.js:1:15)
interrupted
captured: before 6
captured: after 7 49
```

1. The example registers `quote` once. JavaScript calls `quote({units: 6})`, Blood returns a JS object `{total: 42}`, and JS reads `.total`. Neither side serializes the data.
2. The next script increments `count`, then passes a string instead of a number.
3. A long loop exhausts its budget.
4. The same VM still calls `quote` with the updated count.

- `vm.host_fn(name, length, id)` defines a global function. `length` sets the JS `.length` property.
- `Host.call` receives the full `u32` ID and the actual arguments via `vm.arg`. The example accepts only an own numeric `units` field in the range 0 to 10,000, and never calls getters.
- `vm.error` creates a JS exception that a script can catch.

### Limits

- Read a returned value or describe an error before calling into that VM again.
- A throw preserves earlier assignments and output. A new VM starts with separate globals.
- **Discard a VM after `Halted(Internal)`.**
- Each evaluation gets 1,000 steps. JS cannot catch step exhaustion. Steps do not limit elapsed time, Blood callback work or output size.
- `Capture` copies each borrowed write and drains the lines at the end. It uses a fixed clock and seed, refuses module loads and sets no output limit.

## Retry a reservation without booking twice

```sh
blood run retry_host.main
blood test examples/embed/src/retry_host_tests.blood
```

```text
order-7/reserve: interrupted (writes: 1)
order-7/reserve: {"booking":"R1","carrier":"rail"} (writes: 1)
order-7/reserve: conflict (writes: 1)
order-8/reserve: unconfirmed: reconcile with carrier (writes: 2)
order-8/reserve: unconfirmed: reconcile with carrier (writes: 2)
```

1. The [reservation host](src/retry_host.blood) starts a fresh `hb.AgentRun` for every attempt. A VM ticket only routes a reply within one attempt.
2. Blood assigns a key per order and logical step, such as `order-7/reserve`.
3. `snapshot_args` copies the carrier and price before JS can change them. The host compares both fields regardless of property order.
4. The host records the key and offer **before dispatch**. It saves the carrier's confirmation before delivering a copy with `import_data`.

Order 7 exhausts its steps after mutating that copy, and its retry receives the original receipt. A different price for the same key fails. Order 8 loses the carrier's reply after booking, so the host reports the uncertainty on every retry and never resends the request.

### Before production

This example allows one reservation per attempt and processes attempts serially. Its in-memory journal disappears on restart.

A production host needs durable, atomic claims shared by all workers. Use the same key with a carrier that supports deduplication or status lookup. Reconcile unknown outcomes before deciding whether to try again; **cancelling a VM cannot undo an external write.**
