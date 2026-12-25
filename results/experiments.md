# Experiment log

One line per experiment: the idea, the measured result, and the commit or the reason it was dropped. Read it before proposing one. An idea listed as dropped needs a new reason to be tried again. [Speed phase](../docs/speed.md) has the rules.

## Speed phase, from `4a4e3c1`

| # | Idea | Result | Outcome |
|---|---|---|---|
| 1 | Object values as raw pointers | Against a word index into a flat arena, a property read skips loading the arena's length and address and two bounds checks, and adds a null check. A standalone loop over 10,000 objects took 9.0 and 8.4 ns a lap against 9.5 and 9.4, and 13.0 and 12.7 for today's layout (worker's orb) | Dropped. Blood 0.0.22 would make every embedder allow FFI and provide `std.Unsafe`, and copying a heap would have to relocate each pointer. The word index goes on to an engine build |
| 2 | Link without merging string constants (`-Wl,-O0`), as a test only | Startup memory 11.2 to 8.3 MiB (worker's orb). About 8 MiB of the startup peak is pages of our own binary, because the realm's names sit scattered between Intl texts | Not a candidate itself. The Intl tables are being packed in the source instead |
| 3 | A separate jump for each arm of the main loop (threaded dispatch) | Three runs of the best of nine variants took 0.97, 0.96 and 1.01 of the control's time over ten workloads. `float` took 0.76 to 0.80, `closure` 1.05 to 1.10 and `property` 1.02 to 1.06. The other eight variants took 1.06 to 1.35 (worker's orb, release without LTO, one layout) | Dropped. The gain is within noise and `closure` was slower in every run. Nearly every arm still reloads the pointer to the registers from the stack |
| 4 | Another dispatch design: tail calls, a fixed-length code slice, or rare arms behind a call | Standalone loops over the ten instructions `int` runs per iteration, with 48 extra arms: `match` 19.3 ns, fixed-length slice 18.8, rare arms behind a call 19.8 to 20.1, tail calls 23.6 to 24.0. Without most of the extra arms `match` took 18.4 (worker's orb, one layout) | Dropped. The engine's loop takes 19.6 ns, so at most about 6% is left in dispatch on `int`. Handler pointers in instructions and a switch in every handler were 24% and 101% slower on an earlier, wrong instruction sequence and were not rerun |
| 5 | Instructions with a constant operand | None on `int`: its loop never loads a constant. Constant loads are 11.8% of the instructions executed in `call`, 10.5% in `property` and 6.3% in `closure` | On hold. Any gain on those three is unmeasured |
| 6 | Free lists in the word-index arena of experiment 1 that link the free blocks through their own memory | Making a 3-property object from the free list took 61 to 68 ns with 200,000 live objects, against 25 to 27 with one array of free ids per size class. With 4,000 live it took 7 against 8 (standalone loop, worker's orb) | Dropped for the array of free ids. Taking a linked block has to read it first, which misses the cache in a large heap |
| 7 | `==` and `!=` against null, undefined and objects as arms of the main loop | `richards` ran 0.72 of its instructions, but `loop` ran 1.13, `int` 1.07, `float` 1.11 and `property` 1.06. With only the jump form as an arm, `loop` ran 1.24, `int` 1.10 and `float` 1.14 | Dropped. More arms push the loop's own state out of registers. The same test in `drive`, outside the loop, is a candidate |
| 8 | Typed array elements as arms of the main loop | `typed-array` took 95 ms, against 147 with the same code in `drive`, but `int`, `float` and `array` took 12% to 19% longer (worker's orb) | Dropped for the version in `drive`, experiment 12 |
| 9 | Room in later objects for as many properties as earlier ones from the same constructor needed, on the word-index arena | Seven object workloads took 6.0% less time, against 5.7% without it, and `classes` ran 4.4% more instructions (worker's orb) | Dropped. The difference is within noise |
| 10 | Collect less often: `MIN_GROWTH` from 1 to 8 MiB | No overall gain, and `mixed-iters` and `bigint` got slower (worker's orb) | Dropped |
| 11 | Keep each Intl table in one text with its row ends, in place of a table of pointers | `startup` 1.298× (1.267–1.318, 101 timings). Peak memory over the tuning set fell from 2.65× to 1.75× the reference. Headline 1.012× | Landed in `a1c2783` |
| 12 | Typed array elements and collection sizes in `drive`, after the main loop | `mb-typed` 3.81×, `typed-array` 2.91×, `typed-matrix` 2.73×, `typed-sha256` 2.00×. Headline 1.055×, no workload more than 5% slower | Landed in `73ff27b` |
| 13 | `JSON.parse` of valid text in one pass, with the old reader for everything else | `json-parse` 1.86×, `json` 1.40×, `json-messages` 1.13×. Headline 1.010×. `startup` 0.960× (0.936–0.980, 101 timings) in one placement of the file, to be repeated over several | Landed in `6cd2b72` |
| 14 | Copy, compare and search strings in bulk | `plain-add` 12.3×, `throw-add` 12.2×. Headline 1.058×. On experiments 11 to 13: 1.062× (1.056–1.065), all of it from those two. `startup` 0.950× in one placement of the file and 0.994× (0.990–0.999) over 20 | Landed in `cad824e` |
| 15 | A shorter `.Call` arm in the main loop, or `.Call` and `.Return` out of line | Instructions, shorter arm and out of line: `call` 1.12 and 1.34, `int` 1.15 and 1.08, `closure` 1.12 and 1.23, `property` 1.12 and 1.13, `richards` 1.07 and 1.10 of the control (worker's orb) | Dropped. `int` makes almost no calls, so the cost falls on every other instruction. A small edit to one arm can make the compiler assign registers differently for the whole loop: replacing a single test in `.Call` gave `int` the same 1.15 and `loop` 1.20, because every dispatch then saved the code pointer to the stack. Experiment 19 has the cause |
| 16 | Objects with inline slots in one word-index arena | Seven object workloads took 5.7% less time, mostly `splay` at −21%. `classes` took 4.1% longer. All suites matched the base (worker's orb) | Dropped. The gain is small, and the native tier reads today's layout |
| 17 | Object ids kept, with the first three or four properties inside a record of 64 or 72 bytes | Eight object workloads ran 1.030× and 1.055×, all 84 ran 0.992× (0.984–0.999) and 0.998× (0.991–1.008), and 12 and 14 workloads got more than 5% slower, `mb-loops` most at 0.85×. `splay` ran 1.17× and 1.25×. Peak memory was level, but closures took 17% and 7% more (worker's orb) | Dropped. The property store inlined into the main loop adds 7% to 11% to the instructions of plain loops, and the native tier reads today's layout |
| 18 | Ahead-of-time compiler from JavaScript to Blood source | Seven programs ran 3.0× as fast as in the interpreter, startup included, and 3.8× without it: `loop` 7.9×, `float` 6.5×, `int` 4.6×, `call` 3.2×, `richards` 2.6×, `navier-stokes` 2.4×, `deltablue` 2.25× without startup (worker's orb). All 384 differential programs agreed with the interpreter. A program takes 7 to 28 s to build. In `deltablue`, repeated tag, shape and bounds checks in property reads cost the most | Dropped for the JIT, which ran them 3.6× as fast and needs no build step |
| 19 | Turn off LLVM's constant hoisting for the main loop | LLVM loads the 64-bit tag constants before the loop and keeps them in registers, which pushes out the loop's own state after small edits. Instructions on `int`, hoisting on and off, in a build without LTO: today's loop 626M and 586M, one test in `.Call` replaced 706M and 596M, the arms of experiment 7 640M and 592M. With a profile, off against on, the tuning set took 1.3% less time (0.7% to 1.9%): `call` −11%, `closure`, `property` and `recursion-numbers` about −6%, but `loop` +14% (9% to 18%), although it runs fewer instructions (worker's orb, `c3e73d8`). Repeated on `4f7acad` with the queued patches: 2.2% less time (1.3% to 2.8%) and `loop` 5% faster, but `mb-prop-rw` +7% (5% to 9%), because the property arms save more registers to the stack and the main loop runs 6.4% more instructions there (worker's orb) | Held. `mb-prop-rw` breaks the 5% rule. `-Wl,-mllvm,-disable-constant-hoisting` in the release script's linker wrapper turns it off. Other register allocator options are being tried with it. If it lands, arms that were dropped may be worth another try |
| 20 | Typed array elements in a second copy of the main loop, entered at the first typed array access | On experiment 12: `typed-array` 181 to 99 ms and `mb-typed` 150 to 55, but `float` 47 to 66 ms with the same number of instructions (worker's orb, one layout, no engine tests) | Dropped. The native tier is to cover typed arrays |
| 21 | Six changes together: remainders without libm, `==` between unlike values, forwarded `arguments`, one-character strings, `JSON.stringify`, `instanceof` | On `cad824e`: 1.060× (1.056–1.066). `raytrace` 2.44×, `json` 1.73×, `earley-boyer` 1.55×, `json-messages` 1.45×, `string-csv` 1.38×, `richards` 1.23×. `startup` 1.124× (1.118–1.129) over 20 reloads. `mb-array-fill` 0.949×, and 0.965× in a repeat, from the one-character strings | Landed in `7a49cb6` to `ab0f925` |
| 22 | Built-ins prepare a callback once and call it without a nested run | On `6cd2b72`: 1.058× (1.053–1.064). `array-edit` 3.80×, `mb-array-fill` 2.40×, `array-pipeline` 1.58×, `mb-sort` 1.39×. No workload more than 5% slower | Landed in `a61bbe7` |
| 23 | Join `Inc`, `Poll` and `JumpLt` at the end of a counting loop | On `6cd2b72`: 1.020× (1.015–1.027). `loop` 1.46×, `float` 1.16×, `int` 1.15×. `call` 0.988× (0.964–1.025) and `navier-stokes` 0.992× (0.926–1.019) are level | Landed in `dec209a` |
| 24 | Profile-guided build with a function order, on top of full LTO | On `c3e73d8`, the tuning set took 21.0% less time (20.5% to 21.5%) and no workload was reliably slower: `call` +4% (−2% to +10%), `recursion-numbers` +3% (−2% to +6%). Peak memory fell 23.1%, about 3 points of it from the function order. On `4f7acad` with the queued patches, peak memory is 1.267× the faster reference's, and 1.317× without the order (worker's orb) | The build script landed in `bc09b0e`. The benchmark machine has not timed it |
| 25 | Call the helpers of `drive` from the end of the main loop, without leaving it | Instructions: `richards` 0.858 to 0.823 and `string` 1.009 to 0.919, but `int` and `closure` 2% more. Three small variations cost `int` 13% to 24% (worker's orb) | Dropped. Worth another try if constant hoisting can be turned off, see experiment 19 |
| 26 | Dead arrays, closures and BigInts keep small buffers for the next object in their slot | Time over the tuning set 0.987 (0.979–0.995) at first. One program then peaked at 187 MiB against 145, because the kept buffers held back memory that later objects needed. With at most about 8,192 kept per list: 0.995 (0.989–1.003), `closure-events` 0.90, `generators` and `mixed-iters` 0.91, `mb-destruct` and `async` 0.92 (worker's orb) | Dropped. No proven overall gain, and the promise and generator patches in the queue remove most of those buffers |
| 27 | First collection at 512 KiB in place of 1 MiB | About 3% less peak memory, but `bigint` took 4.8% longer with experiment 26 and this, 2.1% of it from this change (worker's orb) | Dropped. A first collection after 2 or 4 MiB took about 1.3% more time and 8% or 26% more memory |

Experiments 11 to 14 were timed on the benchmark machine as speedups over `4a4e3c1`. [Raw samples](speed-baseline.json.gz) hold the 15-timing session under the names `07-1`, `10b-1`, `11-1` and `08-1`. Experiments 21 to 23 were timed there in [round 1](speed-round1.json.gz), as `s10` over `s4`, `cb` over `r1` and `inc` over `r1`.

## What the last phase dropped or held

The measurements are in [Performance history](README.md) under the same round number.

| Round | Idea | Result | Why it did not land |
|---|---|---|---|
| 1 | Fixed register window for JS calls | 1.313× QuickJS over eight workloads | Floats 17.8% slower |
| 1 | Sliding register window for JS calls | Calls −34.3% | Floats 14.2% and integers 4.4% slower. A later form landed after round 19 |
| 3 | Array append as an arm of the main loop | Arrays −53.7% | Properties 5.9% slower from extra register spills. Landed outside the loop in round 5 |
| 9 | Single interpreter loop | Calls −42.9%, closures −31.8% | Agent 3.1% slower from entry cost. Landed after cheaper entry in round 15 |
| 14 | Global lexical stores in the main loop | — | Integers 9.6% slower |
| 14 | String length and inherited string methods in the main loop | Strings −30.1%, agent −12.2% | Integers 13.5% slower with the change above |
| 18 | Skip unobserved `exec` results, remember named-capture keys | RegExp log −10.4% | Strings 4.0% slower, overall 1.003× |
| 20–21 | Less initialization work in a fresh realm | Startup faster | Generators 8.8% slower. Revised forms landed in round 26 |
| 22 | First generator shortcut | — | Replaced by direct generator steps in round 23 |
| 23 | Forced inlining in the interpreter | — | Calls 7.1% slower |
| 24 | Lazy native metadata | Startup −8.4% to −21.3% | Generators 1.0% to 3.6% slower. A revised form landed in round 26 |
| — | Out-of-line bytecode loop | Properties 0.88× | Rejected before a full round |
| — | Heap tables passed to the loop as slices | Integers 0.86× | Rejected before a full round |
| — | Direct path from built-ins into callbacks | Sort 0.2% | Too small |

## How far each kind of change can go

These are estimates from a time profile of the 84 tuning workloads at `b03fde4`.

- If only the main loop and its exits get faster, the headline rises 1.38× at 3 times their speed, 1.54× at 5 times and 2.21× if they cost nothing. A native tier that calls today's runtime for everything else does not reach 3×.
- If native calls and property lookups also run 5 times as fast, the headline rises 1.86×.
- If every cause on the ranked list fell to its assumed floor, the headline would be about 1.6×.

## Ideas nobody has started

- **BigInts without a buffer.** About two thirds of the extra instructions in `mb-bigint` allocate and free a buffer and a slot for each result. About 70% of its results fit in 64 bits, and keeping those in the slot should save about 20% of its instructions. That is a guess from the profile.
- **Short strings without a buffer of their own.** `churn` makes 4.35 million strings and frees them thousands at a time, which overflows the allocator's cache. Allocating, freeing and collecting are 35% of its gap to QuickJS. Nobody has tested whether this is the cause.
- **`Regexp.compile`** takes about a third of `dynamic`, and **`toFixed`** 15% of `number-text`, through big-integer division.

## Open questions from the last phase

- `5ee2352` made the interpreter workload 4.2% slower. Its five commits have now been timed one by one on a worker's orb, with 20 fresh copies of each build. Against `ae76a31`, `6b2b5f8` takes 3.3% longer (1.7% to 4.9%), `87c00ee` the same, and `9a307fa` 5.4% (3.9% to 6.9%). `5ee2352` is the same binary as `9a307fa`. `6b2b5f8` added a safe point and a loan check after each instruction that `Vm.finish` handles, but its 0.4% more instructions do not explain all of it. `9a307fa` left the 12 hot functions compared unchanged, so its share may be code placement.
- The round 25 build ran classes 6.4% and the interpreter workload 5.8% faster than `1523f9a`. The cause is unknown.
