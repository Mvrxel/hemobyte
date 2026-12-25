# Release build

One command builds the fastest binary:

```sh
python3 tools/release.py    # writes build/hemobyte
```

It builds an instrumented engine, runs the tuning set once on it, and builds the release from what it counted. That takes about four minutes, because it compiles the engine twice with full link-time optimization. Use it for every measurement. While you work on the engine, `blood build --release shell.main -o build/hemobyte` is faster to build and slower to run.

| Setting | What it does |
|---|---|
| `--lto full` | Optimizes all modules as one, so small functions can be inlined across them |
| `--pgo use=PROFILE` | Tells Clang which functions and branches run often |
| Linker order file | Places the functions that most programs run next to each other |
| Four LLVM options | Keep the interpreter loop's own state in registers |

The CPU target stays Blood's default, `x86-64-v3`. The script ignores every `BLOOD_*` variable in your environment, so none of them can change the flags.

## A profile belongs to one source tree

Training leaves three files next to the binary:

| File | Contents |
|---|---|
| `build/hemobyte.profdata` | The merged counts |
| `build/hemobyte.profdata.order` | The function order for the linker |
| `build/hemobyte.profdata.json` | Hashes of the source and the workloads, and the versions of Blood and Clang |

To build again from the same tree without training, name the profile:

```sh
python3 tools/release.py --profile build/hemobyte.profdata
```

**The script stops if anything in the JSON file has changed**, and names what did. It also stops if Clang reports a stale function. Clang's own check is not enough: it compares only the shape of a function's control flow, and it accepted an old profile after we added a comparison to the interpreter loop.

## Training uses only the tuning set

The script takes the workloads marked `"set": "tuning"` in [`workloads.json`](../bench/workloads.json) and never reads the held-out ones. It checks every answer, so a broken build cannot supply a profile.

It leaves out `context`. That workload starts worker threads, and their timing changes the counts from run to run. The other workloads give the same counts every time under three conditions, which the script sets:

- Address randomization is off, because the allocator's path depends on where its memory lands.
- Training always runs in `/tmp/hemobyte-train`, because a program resolves its own directory when it starts.
- The environment is fixed, because a program scans it when it starts.

Only one training can run at a time. If one is killed, delete that directory.

**The binary depends on where your checkout is.** Two checkouts at different paths gave the same counts but different binaries, because Blood puts a hash of the path into the names of seven functions. Builds without a profile differ too. Build in the same directory to get the same bytes.

## Four LLVM options keep the interpreter loop in registers

The interpreter loop is one function with about a hundred cases, and LLVM's defaults suit it badly. The script changes four of them for the whole binary:

| Option | Why |
|---|---|
| `-disable-constant-hoisting` | LLVM loads the tag constants before the loop and keeps them in registers, so the loop's own state goes to the stack |
| `-regalloc-csr-first-time-cost=20` | With hoisting off alone, property accesses save more registers and `mb-prop-rw` gets 7% slower. This makes the allocator split those values instead |
| `-enable-misched=false` | The scheduler moves instructions before registers are assigned, which costs calls and property accesses another 2% to 3% of their instructions |
| `-disable-tail-duplicate` | Copied code made `int` 8% slower and `generators` 7% faster. Over all workloads it makes no difference |

Together they take 3.0% off the tuning set (2.7% to 3.9%). `short-loop`, `crypto`, `navier-stokes` and `mb-loops` gain 12% to 18%, and no workload is reliably slower.

**Judge them together and by time.** With only the first two, `float` took 11% longer although it ran fewer instructions. They depend on the shape of the loop, so after a large change to it, compare with a build whose `CODEGEN` list in `tools/release.py` is empty. A profile stays valid when the list changes, because training does not use it.

## Blood has no option for the linker settings

The script gives Blood a small `clang-19` wrapper through `BLOOD_CC`. The wrapper passes compile steps through unchanged and adds the order file and the four LLVM options to the link, where full link-time optimization generates the machine code. It must be called `clang-19`, because Blood decides from the name whether a compiler supports link-time optimization and profiles.
