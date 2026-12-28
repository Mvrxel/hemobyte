# Reference engines

`tools/references.sh` fetches three pinned upstream repositories into `.deps/` and builds the engines to compare hemobyte against. Run `.agents/setup` first, then:

```sh
tools/references.sh                        # quickjs, quickjs-ng and test262
tools/references.sh quickjs quickjs-ng     # only these
python3 tools/benchmark.py fetch           # the next line trains on the benchmark programs
tools/references.sh quickjs-fast quickjs-ng-fast
```

**Measure speed against the `-fast` builds. Compare behavior with the ordinary ones**, which the conformance and differential tools use.

| Target | Pinned revision | Output |
|---|---|---|
| `quickjs` | [bellard/quickjs `6daaa0f`](https://github.com/bellard/quickjs/commit/6daaa0f12ac4614ffe81376f6f86cc962d4693e7) (2026-06-04) | `build/qjs` |
| `quickjs-ng` | [quickjs-ng/quickjs `1be9d97`](https://github.com/quickjs-ng/quickjs/commit/1be9d97be830a174ac53ff64fa3d819d264c62df) (0.19.0) | `build/qjs-ng` |
| `quickjs-fast`, `quickjs-ng-fast` | the same two revisions | `build/qjs-fast`, `build/qjs-ng-fast` |
| `test262` | [tc39/test262 `3bdf15a`](https://github.com/tc39/test262/commit/3bdf15a6e251c469fea90cc613486b84272785a7) | `.deps/test262` |

Each engine must print the expected output of a small program before the script records it in `build/references.json`. That file holds the machine, tool versions, source revisions, binary hashes, build commands and the exact compile and link commands of the C engines. Building one target keeps the other records unless the machine has changed.

On the [recorded orb](orb.json), a cold run of the three default targets takes 40 s. A warm run takes 2 s and leaves the binaries and `build/references.json` unchanged.

## When the script stops

- The script stops if a checkout has modified tracked files.
- To recover from an interrupted fetch, delete that directory under `.deps/`.
- **Don't run upstream builds inside `.deps/quickjs`.** Its objects live there, and Make would reuse objects built with other flags.

## The ordinary builds use upstream's release settings

- `build/qjs` uses upstream's Makefile with clang-19: `-O2 -fwrapv -g`, no link-time optimization, and Temporal and Intl enabled.
- `build/qjs-ng` uses upstream's CMake Release build with clang-19: `-O3 -DNDEBUG`, no link-time optimization.

**The CPU targets differ.** Blood compiles for `x86-64-v3` (AVX2) by default, and these C builds for baseline x86-64. State this next to any speed comparison with them; the fast builds have no such gap.

## Conformance numbers aren't directly comparable

Both QuickJS projects keep their expected test262 failures against other test262 revisions (`61dc4de` for bellard, `e4fbf57` for quickjs-ng), so those lists may not match this pin. The script doesn't build either project's `run-test262`.

## The fast builds are the fastest we measured

They get every option that hemobyte's build can get: the optimization level, full link-time optimization, the `x86-64-v3` CPU target, profile-guided optimization and the link options below. The script builds each engine with counters, runs every tuning workload once with it and builds again with that profile. No held-out workload takes part.

All of them add `-ffp-contract=off` and link with LLD. Otherwise Clang fuses `a * b + c` into one instruction on `x86-64-v3`, which rounds once where JavaScript rounds twice. Both fast builds print the expected answer on every workload.

### Compiler options

We timed nine configurations of each engine on the 84 tuning workloads. The table gives the geometric mean speedup over upstream's own release settings, from three timings per workload. The script uses the bold ones:

| Options | QuickJS | QuickJS-NG |
|---|---:|---:|
| `-O2` | 1.025× | 0.961× |
| `-O3` | 1.005× | 0.965× |
| `-O2 -march=x86-64-v3` | 1.001× | 0.975× |
| `-O3 -march=x86-64-v3 -flto` | 0.959× | 0.985× |
| `-O2`, PGO | 1.126× | 1.192× |
| `-O3 -march=x86-64-v3`, PGO | 1.132× | 1.202× |
| `-O3 -flto`, PGO | 1.186× | 1.177× |
| `-O2 -march=x86-64-v3 -flto`, PGO | 1.177× | **1.209×** |
| `-O3 -march=x86-64-v3 -flto`, PGO | **1.212×** | 1.195× |

For QuickJS-NG the best three are within noise of each other. Without PGO no option helped by more than 3%.

### Link options

Hemobyte's release build has the same three kinds of link option:

- An order file places the functions that most tuning workloads run next to each other.
- Four LLVM options (`loop_options` in the script) keep the state of an interpreter loop in registers.
- A pad fixes where `JS_CallInternal`, the function with the interpreter loop, starts in a cache line, because its speed depends on that.

The speedup is over the bold build of the same engine, on the same 84 workloads. The script adds the bold ones:

| Added at the link | QuickJS | QuickJS-NG |
|---|---:|---:|
| Order file | 1.002× | not timed |
| LLVM options | 0.955× | 1.016× |
| Order file and LLVM options | 0.981× | **1.035×** |
| Function 16 bytes into a cache line | **1.010×** | not timed |

We chose the position by timing `int` and `crypto` with the function 0, 16, 32 and 48 bytes into a cache line. For QuickJS-NG no position was faster on both.

### Profiles

**The two engines record their profiles differently.** The order file needs one profile file per run, so QuickJS-NG gets that. All runs of QuickJS add to one file instead, which loses the targets of indirect calls; with the targets, Clang turns those calls into direct ones and QuickJS is 9% slower (0.914×).
