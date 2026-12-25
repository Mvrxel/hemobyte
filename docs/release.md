# Release build

One command builds the fastest binary:

```sh
python3 tools/release.py    # writes build/hemobyte
```

`--entry native.main -o build/hemobyte-jit` builds the shell with the native tier instead. It gets a profile of its own, because the interpreter runs less of each program there.

It builds an instrumented engine, runs the tuning set once on it, and builds the release from what it counted. That takes about four minutes, because it compiles the engine twice with full link-time optimization. Use it for every measurement. While you work on the engine, `blood build --release shell.main -o build/hemobyte` is faster to build and slower to run.

| Setting | What it does |
|---|---|
| `--lto full` | Optimizes all modules as one, so small functions can be inlined across them |
| `--pgo use=PROFILE` | Tells Clang which functions and branches run often |
| Linker order file | Places the functions that most programs run next to each other |
| Four LLVM options | Keep the interpreter loop's own state in registers |
| A second link | Puts the loop's dispatch block inside one cache line |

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

On the benchmark machine they make the tuning set 1.019 times as fast (1.014 to 1.026). `mb-loops` gains most with 1.156, then `mb-prop-rw` with 1.145 and `navier-stokes` with 1.101. Both builds in that comparison had the dispatch block across two cache lines, since a lucky address in one of them made the options look like 1.035. The alignment described below adds another 1.012 (1.006 to 1.017).

**Judge them together and by time.** With only the first two, `float` took 11% longer although it ran fewer instructions. They depend on the shape of the loop, so after a large change to it, compare with a build whose `CODEGEN` list in `tools/release.py` is empty. A profile stays valid when the list changes, because training does not use it.

## The dispatch block must fit in one cache line

Every bytecode instruction goes through the same 51 bytes or so, which read the next instruction and jump to its case. If they cross from one 64-byte line of code into the next, every instruction pays for it. These builds have identical instructions and differ only in where the interpreter loop starts:

| Offset of the block in its line | `int` | `crypto` | `navier-stokes` | `throw-spread` | `typed-matrix` |
|---|---|---|---|---|---|
| 6 bytes, inside one line | 31.1 ms | 98 ms | 565 ms | 108 ms | 89 ms |
| 22 bytes | 36.8 ms | 113 ms | 604 ms | 106 ms | 87 ms |
| 38 bytes | 36.8 ms | 112 ms | 615 ms | 106 ms | 91 ms |
| 54 bytes | 33.8 ms | 115 ms | 636 ms | 111 ms | 86 ms |

These are medians of 11 interleaved timings. Programs that stay in the interpreter loop take 7% to 18% longer when the block crosses a line. `throw-spread` and `typed-matrix` leave it all the time and do not depend on its place.

So a change that adds a few bytes above that block can look much slower than it is, or faster. The script removes this chance. After the link, [`tools/align.py`](../tools/align.py) finds the block in the machine code and links again, which takes a fraction of a second, with padding before the loop that puts the block in the middle of a line. It then reads the block's address from the finished program.

It fails if the loop has no such block or more than one, for example after `-disable-tail-duplicate` is dropped. Then decide which blocks need a line of their own and change the step.

An ordinary build has no such step. Two of them can differ by this effect alone, so compare release builds before you blame a change to the interpreter loop.

## Blood has no option for the linker settings

The script gives Blood a small `clang-19` wrapper through `BLOOD_CC`. The wrapper passes compile steps through unchanged, adds the order file and the four LLVM options to the link, where full link-time optimization generates the machine code, and then runs the second link. It must be called `clang-19`, because Blood decides from the name whether a compiler supports link-time optimization and profiles.
