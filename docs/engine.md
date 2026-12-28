# How the engine works

hemobyte parses a script into register bytecode and runs it in an interpreter. An optional build also compiles hot functions to machine code.

| Part | Design |
| --- | --- |
| Parser | UTF-8 source to a flat syntax tree: 24-byte nodes that refer to each other by 32-bit index |
| Bytecode | Register code with 8-byte instructions and up to 250 registers per function. Every operand is checked once, before the code runs |
| Values | NaN-boxed in 64 bits. Doubles, 32-bit integers and small BigInts are stored in place, everything else as a 32-bit id |
| Objects | Shared shapes with an inline cache at each property access. An object with more than 64 properties gets a dictionary |
| Strings | One byte per unit when all fit, otherwise UTF-16. Concatenation builds ropes |
| Memory | A mark-and-sweep collector that never moves objects |
| RegExp | A backtracking matcher for all eight flags, including `v`. It spends the script's steps |
| Startup | The Blood compiler builds the first realm into the binary. A new VM is a copy-on-write clone of it |
| Machine code | A baseline compiler in a separate build, for x86-64 Linux. It compiles a function after about 500 steps and gives the interpreter whatever it cannot compile. No page is writable and executable at once |

Every run gets a new VM with its own globals. Give the same script the same input, clock, seed and tool replies in the same order, and it does the same again.

## Test a change

Install the toolchain as in [Build from source](quickstart.md#build-from-source), then run from the repository root:

```sh
blood test --release                                    # engine and host tests
tools/references.sh quickjs quickjs-ng test262          # fetch and build what the next two need
python3 tools/conformance.py --engine build/hemobyte harness annexB
python3 tools/differential.py --engine build/hemobyte   # compare output with QuickJS
```

| Path | Contents |
| --- | --- |
| [`engine/`](../engine/src) | Parser, compiler, VM and built-ins |
| [`jit/`](../jit/src) | The compiler to x86-64 machine code |
| [`cli/`](../cli/src) | The `hemobyte` shell |
| [`examples/`](../examples) | Host programs |
| [`wasm/`](../wasm) | The WebAssembly build for Node.js and Cloudflare Workers |
| `tests/`, `bench/`, `tasks/` | Test cases, benchmarks and agent workflows |
| `tools/` | Test runners and generators for Unicode, CLDR and time zone tables |

[Machine code](native-tier.md) · [Release build](release.md) · [Conformance](conformance.md) · [Differential tests](differential.md) · [What we tried for speed](../results/experiments.md)
