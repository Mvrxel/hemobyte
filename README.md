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
build/hemobyte                         # prompt, as in qjs; \h lists its commands
build/hemobyte script.js one two       # script or module, with arguments in scriptArgs
build/hemobyte -e 'print(6 * 7)'       # inline code
echo 'print(6 * 7)' | build/hemobyte - # standard input
build/hemobyte --steps 100000 --memory-limit 16M script.js
```

It takes the options of `qjs` except the memory tracing and source stripping ones; `build/hemobyte --help` lists them. A file is a module if it starts with `import` or `export`, or if its name ends in `.mjs`. `-m` and `--script` override that. At the prompt, Ctrl-C stops the running script.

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

hemobyte runs 84 workloads at 1.415× the speed of the faster of QuickJS and QuickJS-NG on each. With its [compiler to machine code](docs/native-tier.md), a separate build of the shell, it reaches 2.234×. Both numbers are geometric means.

| Relative to the faster reference | hemobyte | hemobyte with machine code |
| --- | ---: | ---: |
| Speed, 84 workloads we tuned on | 1.415× | 2.234× |
| Speed, 28 workloads we held back | 1.204× | 1.742× |
| Peak memory | 1.28× | 1.49× |

Startup takes 1.19 ms, or 1.18 ms with machine code, against 1.58 ms for QuickJS and 1.20 ms for QuickJS-NG.

All engines were built for `x86-64-v3` with profile-guided optimization. The two C engines free their heap before they exit and the hemobyte shell does not, which is worth about 1%. See the [full results](results/README.md), the [release build](docs/release.md) and [how to reproduce the numbers](docs/benchmark.md).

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
