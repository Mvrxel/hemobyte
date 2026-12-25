# hemobyte

A JavaScript engine written in [Blood](https://blood-lang.org). Run scripts from the command line, or embed it in a Blood, C or Python program and decide which functions, files and resources each script gets.

It follows QuickJS behavior and passes 103,956 of 103,970 [test262 runs](docs/conformance.md#full-test262-baseline), including modules, async generators, `Temporal`, `Intl` and `ShadowRealm`.

## Quick start

You need Debian 13 on x86-64 with AVX2. The setup script uses `sudo` to install pinned apt packages and puts Blood 0.0.22 in `~/.blood`.

```sh
git clone https://github.com/Mvrxel/hemobyte.git
cd hemobyte
.agents/setup
export PATH="$HOME/.local/bin:$PATH"

blood build --release shell.main -o build/hemobyte
build/hemobyte -e 'print([1, 2, 3].map(x => x * 2))'   # [ 2, 4, 6 ]
```

**For the fastest binary, run `python3 tools/release.py` instead.** It takes about four minutes, because it first [trains on the benchmark programs](docs/release.md).

## Command line

```sh
build/hemobyte script.js one two       # script, with arguments in scriptArgs
build/hemobyte -m app.mjs              # module
build/hemobyte -e 'print(6 * 7)'       # inline code
echo 'print(6 * 7)' | build/hemobyte - # standard input
build/hemobyte --steps 100000 --memory-limit 16M script.js
```

Scripts can import a subset of QuickJS's `std` and `os` modules, including files, timers, pipes and workers. Writing or removing files needs `--allow-write`.

## Embed it

The engine has no access to files, the network or the clock. Your host supplies them, plus any functions you want JavaScript to call:

```blood
layer Host: hb.Host {
    fn now_ms() -> f64 { 0.0 }
    fn seed() -> u64 { 1 }
    fn write(_stream: u8, _bytes: [u8]) {}
    fn load(_specifier: str, _referrer: str) -> Option<Vec<u8>> { .None }

    fn call(mut vm: hb.Vm, _id: u32, c: hb.Call) -> hb.Value fails { hb.Stop } {
        let units = vm.arg(c, 0)
        if !units.is_num() { fail vm.error(.Type, "expected a number") }
        hb.Value.num(units.as_num() * 7.0)
    }
}

// Inside `provide { Host } { ... }`:
let vm = hb.Vm.new(hb.Limits { steps: 100_000 })
vm.host_fn("quote", 1, 1)?
let total = vm.eval(b"quote(6)", "app.js", false)?   // 42
```

Start from the example closest to your host:

| Example | Shows |
| --- | --- |
| [embed](examples/embed/README.md) | Host functions, errors, step limits and prepared scripts |
| [async_host](examples/async_host/README.md) | Host functions that return promises |
| [agent_host](docs/agents.md) | Tasks with a tool-call budget, binary data and reusable programs |
| [supervised](examples/supervised/README.md) | One process per request, with hard deadlines |
| [stream_host](examples/stream_host/README.md) | Python tools called from JavaScript |
| [c_host](examples/c_host/README.md) | A shared library and header for C |

**Step and memory limits are not a sandbox.** Run untrusted code in a separate, isolated process.

## Performance

hemobyte runs at 0.88× the speed of QuickJS across ten workloads. It is faster on calls, integers and arrays, and slower on startup, strings and generators.

| Median | hemobyte | QuickJS | QuickJS-NG |
| --- | ---: | ---: | ---: |
| Relative speed | 0.88× | 1.00× | 0.92× |
| Startup | 2.98 ms | 1.53 ms | 1.30 ms |
| Peak memory | 31.3 MiB | 11.5 MiB | 18.3 MiB |

hemobyte was built with `--lto full` for AVX2, and the C engines with their upstream release settings for baseline x86-64. See the [full results](results/README.md) and [how to reproduce them](docs/benchmark.md).

## Development

```sh
blood test --release                                    # Blood tests
tools/references.sh quickjs quickjs-ng test262          # fetch and build what the next two need
python3 tools/conformance.py --engine build/hemobyte    # smoke suite; append test262 for the full run
python3 tools/differential.py --engine build/hemobyte   # compare output with QuickJS
```

| Path | Contents |
| --- | --- |
| `engine/` | Parser, compiler, VM and built-ins |
| `cli/` | The `hemobyte` shell |
| `jit/` | The compiler to x86-64 machine code, for a separate build of the shell |
| `examples/` | Host programs |
| `tests/`, `bench/`, `tasks/` | Test cases, benchmark programs and agent workflows |
| `tools/` | Test runners and Unicode, CLDR and time zone table generators |

More guides: [conformance](docs/conformance.md), [differential testing](docs/differential.md), [reference engines](docs/references.md), [profiling](docs/profiling.md), [release build](docs/release.md), [native tier](docs/native-tier.md) and [smaller builds with fewer `Intl` locales](docs/intl-subset.md).

## License

[MIT](LICENSE). The bundled [Unicode](docs/unicode-license.txt), [CLDR](docs/cldr-license.txt), [ICU](docs/icu-license.txt), [ICU4X](docs/icu4x-chinese-license.txt) and [time zone](docs/tzdata-license.txt) data keep their own licenses.
