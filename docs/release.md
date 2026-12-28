# Release build

One command builds the fastest binary. Use it for every measurement.

```sh
python3 tools/release.py                                              # writes build/hemobyte
python3 tools/release.py --entry native.main -o build/hemobyte-jit    # the shell with the native tier
```

It builds an instrumented engine, runs the tuning set once on it, and builds the release from what it counted. That takes about four minutes, because it compiles the engine twice with full link-time optimization. The native tier gets a profile of its own, because the interpreter runs less of each program there.

While you work on the engine, `blood build --release shell.main -o build/hemobyte` is faster to build and slower to run.

| Setting | What it does |
|---|---|
| `--lto full` | Optimizes all modules as one, so small functions can be inlined across them |
| `--pgo use=PROFILE` | Tells Clang which functions and branches run often |
| Linker order file | Places the functions that most programs run next to each other |
| Four LLVM options | Keep the interpreter loop's own state in registers |
| [`tools/align.py`](../tools/align.py) | Lays the interpreter loop out in 64-byte lines of code |

The CPU target stays Blood's default, `x86-64-v3`. The script ignores every `BLOOD_*` variable in your environment, so none of them can change the flags.

## A profile belongs to one source tree

To build again from the same tree without training, name the profile:

```sh
python3 tools/release.py --profile build/hemobyte.profdata
```

Training leaves three files next to the binary:

| File | Contents |
|---|---|
| `build/hemobyte.profdata` | The merged counts |
| `build/hemobyte.profdata.order` | The function order for the linker |
| `build/hemobyte.profdata.json` | Hashes of the source and the workloads, and the versions of Blood and Clang |

**The script stops if anything in the JSON file has changed**, and names what did. It also stops if Clang reports a stale function, or if the profile has no counts for the interpreter loop or the collector. Clang's own check is not enough: it compares only the shape of a function's control flow, and it accepted an old profile after we added a comparison to the interpreter loop.

**The binary depends on where your checkout is.** Two checkouts at different paths gave the same counts but different binaries, because Blood puts a hash of the path into the names of seven functions. Builds without a profile differ too, so build in the same directory to get the same bytes.

## Training uses only the tuning set

The script trains on the workloads marked `"set": "tuning"` in [`workloads.json`](../bench/workloads.json) and never reads the held-out ones. It checks every answer, so a broken build cannot supply a profile. Only one training can run at a time; if one is killed, delete `/tmp/hemobyte-train`.

It leaves out `context`, which starts worker threads whose timing changes the counts from run to run. The other workloads give the same counts every time under three conditions, which the script sets:

- Address randomization is off, because the allocator's path depends on where its memory lands.
- Training always runs in `/tmp/hemobyte-train`, because a program resolves its own directory when it starts.
- The environment is fixed, because a program scans it when it starts.

## The C library needs a profile of its own

```sh
python3 tools/release.py --entry hemobyte-c -o build/libhemobyte.so    # writes build/hemobyte.h too
```

This trains an instrumented library on the same workloads and checks the same answers. [`tools/run_library.py`](../tools/run_library.py) runs each program as global code, as the shell does.

**With its own profile the library takes 6.8% less time (6.5% to 7.0%)** over the 12 tuning scripts of [code mode](benchmark.md#code-mode-agents-scripts-through-the-embedding-api), from 1.6% on `dashboard` to 10.1% on `logs`, and 7% less peak memory. None of those scripts trains it. Each side was built at 8 places in memory and timed in 80 interleaved rounds, in an orb and not on the benchmark machine.

The library has full link-time optimization and its profile, but not the linker settings below, which were measured only on the shell.

The profile of the shell does not fit the library, although both contain the same engine. Clang dropped its counts for 412 functions, among them the interpreter loop (`window`) and the collector (`sweep` and `trace`), whose LLVM code is identical in both. Blood groups functions into modules, the loop had 16 neighbors in the library and 40 in the shell, and Clang optimizes each module a little before it places its counters, so the loop's control flow no longer matched.

## Four LLVM options keep the interpreter loop in registers

On the benchmark machine the four options make the tuning set 1.019 times as fast (1.014 to 1.026). `mb-loops` gains most with 1.156, then `mb-prop-rw` with 1.145 and `navier-stokes` with 1.101. Both builds in that comparison had the dispatch block across two cache lines, since a lucky address in one of them made the options look like 1.035.

| Option | Why |
|---|---|
| `-disable-constant-hoisting` | LLVM loads the tag constants before the loop and keeps them in registers, so the loop's own state goes to the stack |
| `-regalloc-csr-first-time-cost=20` | With hoisting off alone, property accesses save more registers and `mb-prop-rw` gets 7% slower. This makes the allocator split those values instead |
| `-enable-misched=false` | The scheduler moves instructions before registers are assigned, which costs calls and property accesses another 2% to 3% of their instructions |
| `-disable-tail-duplicate` | Copied code made `int` 8% slower and `generators` 7% faster. Over all workloads it makes no difference |

**Judge them together and by time.** With only the first two, `float` took 11% longer although it ran fewer instructions. After a large change to the loop, compare with a build whose `CODEGEN` list in `tools/release.py` is empty, because the options depend on the loop's shape.

A profile stays valid when the list changes, because training does not use it.

The interpreter loop is one function with about a hundred cases, and LLVM's defaults suit it badly. The script therefore changes these four for the whole binary.

## The interpreter loop is laid out in cache lines

On the benchmark machine the alignment step makes the tuning set another 1.012 times as fast (1.006 to 1.017), on top of the four LLVM options. Without it, a change to one case of the loop made unrelated programs up to 13% slower.

[`tools/align.py`](../tools/align.py) gets the assembly where link-time optimization stops and starts a new 64-byte line after each jump of the loop that is always taken, so each piece of code keeps its place in its lines whatever happens to the others. A block that at least five jumps lead to, such as the one that picks the next case, also gets a new line if it would run over the end of one. The padding makes the loop 24 KB long instead of 16 KB.

To see whether this survives a change, 0 to 52 bytes that never run were inserted at five places in the loop. The table has the fastest and slowest of the five builds, each a median of 9 interleaved timings:

| What starts a line | `short-loop` | `crypto` | `typed-array` |
|---|---|---|---|
| Only the block that picks the next case | 54.9 to 59.3 ms | 96.5 to 103.1 ms | 59.8 to 61.8 ms |
| Every block that five jumps lead to | 52.3 to 55.5 ms | 91.6 to 97.5 ms | 57.8 to 60.1 ms |
| Every piece of code after a jump, as the script does | 50.0 to 52.6 ms | 91.2 to 96.9 ms | 58.5 to 59.2 ms |

The step fails if the loop has no shared block that jumps to the cases, or more than one, for example after `-disable-tail-duplicate` is dropped. Then decide which blocks need a line of their own and change the step.

An ordinary build has no such step, and two of them can differ by this effect alone. Compare release builds before you blame a change to the interpreter loop.

The processor reads code in 64-byte lines, and each time the loop runs on from one line into the next costs about a cycle. Adding BigInt cases moved the 24 bytes that store an integer result across the end of a line; over half of the bytecode instructions in `short-loop` go through those bytes, and none runs the new code. These builds run the same number of instructions in `short-loop`, within 0.1%:

| Build | Lines run into | `short-loop` | `crypto` |
|---|---|---|---|
| `4767035`, before the BigInt cases | 31M | 52.6 ms | 96.9 ms |
| `f8cdd6f`, with them | 43M | 58.2 ms | 104.3 ms |
| `f8cdd6f`, the whole loop moved by 3 bytes | 27M | 53.0 ms | 97.6 ms |
| `f8cdd6f`, the block that picks the next case across two lines | 68M | 63.4 ms | 109.2 ms |

## Blood has no option for the linker settings

For a shell, the script gives Blood a small `clang-19` wrapper through `BLOOD_CC`. The wrapper passes compile steps through unchanged and adds the order file and the four LLVM options to the link, where full link-time optimization generates the code. It hands its assembly to `tools/align.py`, which links the program.

The wrapper must be called `clang-19`, because Blood decides from the name whether a compiler supports link-time optimization and profiles.
