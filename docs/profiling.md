# Profiling Blood programs

Build with symbols, then profile a verified workload that runs for at least three seconds:

```sh
blood build --release --symbols shell.main -o build/hemobyte-symbols
tools/profile.sh build/hemobyte-symbols workload.js
```

`tools/profile.sh` runs the program once and prints its hottest functions, source lines and instructions. It undoes inlining: `hot.mix < hot.heavy < hot.execute` means that `mix` was inlined into `heavy`, and `heavy` into `execute`. `-n` sets the number of rows and `-F` the samples per second. It stops if the program fails, and it discards the program's output, so check the answer first.

## Other questions need other tools

| Question | Command |
|---|---|
| Who calls this function, how often, and how many instructions does it run? | `valgrind --tool=callgrind --callgrind-out-file=build/callgrind.out build/hemobyte-symbols short.js`, then `callgrind_annotate --tree=caller build/callgrind.out` |
| What does a function compile to? | `blood profile shell.main --release --fn NAME --asm --limit 1` |
| What allocates? | `blood profile shell.main --release --alloc -- workload.js` |

Callgrind runs the program about 70 times slower, so use a workload of about 0.2 s. Its counts are exact and replace the hardware counters that the orb lacks. The `blood profile` commands build the program themselves and can run it several times.

## Which build to profile

| Build | Machine code compared with `blood build --release` | Inlined functions |
|---|---|---|
| `--symbols` | the same in 6,643 of PsychoScript's 6,647 functions | shown |
| `--symbols --lto thin`, compared with `--lto thin` | the same | shown |
| `BLOOD_KEEP_SYMS=1 blood build --release` | the same bytes | counted as their callers |

The table compares instructions without addresses or padding. A 60-line program's own functions were also the same, but 125 of its 251 shared functions differed, all in Blood's standard library and runtime. When a result looks surprising, profile the `BLOOD_KEEP_SYMS=1` build too. `BLOOD_KEEP_SYMS` is undocumented, so check it again after a Blood upgrade.

Never use a `--symbols` build for benchmark results.

## How far to trust the numbers

We checked a program designed to spend 75% of its time in one forced-inline function and 25% in another. The script reported 74.9% and 23.9%, and callgrind counted 75.6% and 24.2% of instructions. On PsychoScript, the interpreter loop took 45.7% of time and 46.6% of instructions.

- **The blamed instruction is often one late.** Without a cycle counter, the sampler interrupts on a timer, and the cost of a slow instruction lands on the one waiting for it. A `movq` after an `imulq`, or the `addq` after a jump table load, usually means the earlier instruction.
- With 3,000 samples, a 5% share is accurate to about 0.8 points. Don't rank rows that are closer than that.
- Sampling added 7% to a one-second run at the default 999 samples per second, and 35% at 9,999. Shares stay valid, but don't use the times.
- Line 0 marks code the compiler didn't tie to a line. Look at the instructions instead.
- **Sampled callers can be wrong, and so can `total`.** A function that ends by jumping to another leaves the stack, and Blood omits frame pointers in functions that call nothing. `blood profile --callers` blamed `vm_exec_cold` for PsychoScript's `str_eq`, but callgrind showed 965,872 calls from `ops_strict_eq`, which jumps there. Use callgrind for callers. `self` isn't affected.
- System time isn't sampled. The first line of the report shows how much there was.

`blood profile` labels its samples `cycles:u`, but on this orb perf falls back to the same timer. `perf annotate` with a symbol name crashes on PsychoScript, and without one it can't show inlined functions, which is why the script disassembles instructions itself.
