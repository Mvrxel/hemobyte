# Performance history

## Blood 0.0.23: same speed and the same passes as 0.0.22

**Moving from Blood 0.0.22 to 0.0.23 changes no result, and no program's time by more than 3.6%.** We moved for its fix of triangular pair loops that 0.0.21 and 0.0.22 compiled wrongly. Both toolchains built the same engine source, `bf5b176`, with [the release command](../docs/release.md) on the 2-CPU benchmark orb, each with a profile of its own. No QuickJS was timed.

Speed of 0.0.23 over 0.0.22, median of 15 interleaved rounds, with 95% intervals that resample rounds:

| What | Speedup | Worst program |
|---|---:|---|
| 84 tuning programs, interpreter | 1.002× (0.997–1.007) | `richards`, 0.966× (0.941–1.025) |
| 84 tuning programs, native tier | 1.002× (0.996–1.006) | `mb-destruct`, 0.964× (0.943–1.013) |
| 12 code mode agent scripts, C library with LTO and a profile | 0.996× (0.992–1.000) | `dashboard`, 0.980× (0.957–0.992) |
| 12 code mode agent scripts, Blood API | 1.005× (1.000–1.011) | `search`, 0.981× (0.978–1.011) |

Three programs first came out more than 5% slower, all with intervals that included no change: `string-case` at 0.944× and `array-pipeline` at 0.954× in the interpreter, and `closure` at 0.957× in the native tier. Over 45 rounds they gave 1.005×, 0.996× and 0.997×, and the table counts those. Peak memory was 0.993× and 0.998× in the two shells.

Results by name are identical: test262 passes 103,956 modes and fails the same 14, smoke passes 2,073 with three failures and two unsupported, and the differential run has 413 matches and the same 26 differences. On 0.0.23, 905 Blood tests pass in release with the guard, 102 CLI tests, all five native and mock agent tasks, the C, Python and stream hosts, the 11 session guest tests and the npm package's 77 tests in Node and in workerd.

The engine tests need more than the orb's 4 GiB of memory to compile with either toolchain, so we ran them one package at a time with 8 GiB of swap. The only changes needed were the toolchain pin in `.agents/setup` and the lock of `tests/models`, which 0.0.23 requires to name its own tag. Raw records: [interpreter](blood-0.0.23-speed-interp.json.gz), [native tier](blood-0.0.23-speed-native.json.gz), [code mode](blood-0.0.23-speed-codemode.json.gz), the reruns for the [interpreter](blood-0.0.23-recheck-interp.json.gz) and [native tier](blood-0.0.23-recheck-native.json.gz), and [test262](test262-blood-0.0.23.json.gz). In the code mode record the two 0.0.22 hosts carry the names `qjs` and `qjs-ng`, because the harness requires engines with those names.

## Agent features: every run keeps a checkpoint, at 1.86× through the C API

**A script that failed can be corrected and run again without repeating a payment.** Every run now records its tool calls, and the next run takes their answers from the [checkpoint](../docs/checkpoint.md). This is always on. Together with the other new features it makes the 12 agent scripts take 2.5% longer (2.3% to 2.8%) in the same kind of build, and on average no script takes over 5% longer. A better build of the C library then took 7.7% off. **It now runs the scripts at 1.86× the speed of the faster of QuickJS and QuickJS-NG, with 1.58× its peak memory, and is slower on none.**

The features are for programs in which a model writes the code and the host runs it. This section has what they cost, how we tested that no write goes out twice, and what is left. `ff8278f` is the build that was timed first. The better build came with `9c4558f`, from the same engine source.

### `warehouse` loses most, 4.6%

Median µs per run through the C API with LTO and a profile, over 16 rounds with fresh copies of the programs:

| Script | Faster reference | `6f12283` | `ff8278f` | Change |
|---|---:|---:|---:|---:|
| `issues` | 150 | 42.1 | 43.6 | +2.8% (1.8% to 3.8%) |
| `triage` | 554 | 418 | 418 | +0.8% (−0.8% to 2.4%) |
| `dashboard` | 575 | 247 | 256 | +3.7% (2.9% to 4.5%) |
| `orders` | 518 | 208 | 214 | +2.7% (1.5% to 3.8%) |
| `logs` | 1,361 | 1,044 | 1,073 | +2.5% (1.4% to 3.5%) |
| `products` | 1,471 | 684 | 703 | +2.8% (1.2% to 4.4%) |
| `invoices` | 2,770 | 1,631 | 1,678 | +3.3% (2.1% to 4.6%) |
| `contacts` | 564 | 319 | 332 | +3.7% (2.8% to 4.7%) |
| `search` | 2,303 | 2,211 | 2,213 | +0.8% (0.0% to 1.6%) |
| `warehouse` | 2,097 | 1,183 | 1,231 | **+4.6% (3.2% to 5.9%)** |
| `config` | 1,028 | 716 | 725 | +2.2% (0.9% to 3.5%) |
| `pivot` | 2,489 | 1,872 | 1,892 | +0.7% (−0.5% to 2.0%) |

A program's speed also depends on where its code lands in memory. We timed four scripts over 8 such placements of each build: `contacts` takes 4.0% longer (3.4% to 4.7%), `products` 4.5% (3.6% to 5.3%), `config` 2.4% (1.7% to 3.0%) and `dashboard` 3.0% (2.4% to 3.6%).

**Peak memory rose too.** One full session gives, against the faster reference:

| Host | `6f12283` | `ff8278f` | Slower on | Peak memory before | Peak memory now |
|---|---:|---:|---|---:|---:|
| C API as documented | 1.58× (1.55–1.60) | 1.55× (1.52–1.57) | `search`, 0.97× | 1.73× | 1.86× |
| C API with LTO and a profile | 1.76× (1.71–1.77) | 1.72× (1.68–1.74) | none | 1.62× | 1.72× |

**A tool call itself lost more than 5%.** The scripts below do little else, and we accepted this for the checkpoint:

| Through the C API with LTO and a profile | `6f12283` | `ff8278f` | Change |
|---|---:|---:|---:|
| 30 calls that return at once (`cost-sync`), µs | 23.4 | 25.9 | +10.8% (8.4% to 13.1%) |
| 30 awaited calls (`cost-await`), µs | 37.8 | 40.4 | +6.7% (5.0% to 8.4%) |
| The first VM of a process (`vm-first`), µs | 269 | 279 | +5.5% (1.7% to 9.6%) |

An argument of 54 kB takes 5.8% longer (4.4% to 7.3%). Replies, `JSON.parse`, `JSON.stringify` and compiling stay within 2%. Through the C API as documented the first VM takes 308 instead of 287 µs, where the faster reference needs about 232.

### The C library now trains on itself, which pays for the checkpoint

**`9c4558f` builds the fast library with a profile of its own, and it takes 7.7% less time (5.2% to 10.1%) than `ff8278f` over the 12 scripts.** Before, it used the profile of the command line program. Clang dropped the counts of 412 functions from that one, the interpreter loop and the collector among them. The engine's source is the same.

| C API with LTO and a profile | Against the faster reference | Slower on | Peak memory |
|---|---:|---:|---:|
| `ff8278f`, profile of the command line program | 1.72× (1.68–1.76) | 0 | 1.72× |
| `9c4558f`, profile of its own | **1.86× (1.81–1.90)** | 0 | **1.58×** |

No script is slower with the new profile. The first VM of a process takes 227 instead of 262 µs, about as long as in the faster reference (224). Tool calls gain nothing: 30 that return at once take 24.0 µs and 30 awaited ones 37.9, against 93 and 107 in the faster reference.

`6f12283` had the same fault and would gain as well. So this is a better build, and the engine itself still pays the 2.5%. [How to build it](../docs/release.md#the-c-library-needs-a-profile-of-its-own)

### The larger programs keep their speed

| Build | Set | `6f12283` | `ff8278f` | Slower on | Peak memory |
|---|---|---:|---:|---:|---:|
| Interpreter | 84 tuning | 1.479× | 1.482× (1.475–1.487) | 10 | 1.26× |
| Native tier | 84 tuning | 2.348× | 2.351× (2.337–2.359) | 1 | 1.47× |
| Interpreter | 28 held-out | 1.360× | 1.355× (1.338–1.370) | 5 | 1.25× |
| Native tier | 28 held-out | 2.061× | 2.038× (2.023–2.065) | 2 | 1.45× |

Both columns are from one session. Six fresh loads of nine tuning workloads found none over 5%. The largest change is `mb-bigint`, at +3.0% (1.5% to 4.7%) in the interpreter.

### No write went out twice in 69,000 random chains

A chain is a script whose tools fail, time out or wait for a person. After each stop the script is changed at random and goes on from its checkpoint.

| Test | Size | Writes sent twice | Writes sent without approval |
|---|---:|---:|---:|
| Chains with equal writes, pauses, approvals and `skip` | 24,000 | 0 | 0 |
| Chains that also plan their writes first | 45,000 | 0 | 0 |
| Short histories of equal calls, with any subset approved | 6,524 | 0 | 0 |

The chains do find engines with a planted error, such as one that keeps old approvals or sends some writes of a plan. They also found a real one before it reached `main`: after `skip`, a payment that had already been made could go out again. In one of the 45,000 chains with plans, the plan missed a write that had failed before. The next run asked before it sent that write.

### What else is new

- **Plans** list the writes of a script before any of them goes out, and the next run sends only what a person approved.
- **Sessions** keep the variables of one piece of code for the next. They can be saved as text and go on in another process. None of 108,000 damaged texts crashed the library.
- **Errors** say which names the script may have meant, with the kind of error, the line and the column.
- **TypeScript** runs without a compiler step, by skipping the types. The result matches the tree of TypeScript 5.9.2's own parser on its 16,906 test sources and on 11,963 files of VS Code. `enum`, `namespace` with values and parameter properties are refused, with a hint.
- **Time limits hold in long built-ins.** Of 299 scripts that repeat one expensive call, 278 now ask the host at least every 20 ms, up from 138 in an earlier build. The slowest takes 78 ms instead of over 20 seconds.
- **The first try works as before:** 299 of 300 scripts that a model wrote [run right](../docs/first-try.md), in the command line and in the npm package.

### What changes for a host

- C hosts have to be compiled again, because `hbc_Profile` has a new field, `typescript`.
- Long built-ins now charge a step for each 64 units of work, so a low `steps` limit is reached sooner.
- A saved session in which a cell was stopped or met a limit goes on only in a build that counts steps the same way.

### What is left

- **Use less memory for large programs.** A patch lowers the peak of 24 large ones by 22% on average, from 436 to 339 MB. One of its tests fails on about one random program in 3,000, because the test compares the sizes of reused buffers.
- **Offer programs for download.** A static build runs on any x86-64 Linux. It contains glibc, so whoever publishes it has to follow the LGPL. We tried musl, whose license is MIT, and rejected it: 42 of the 84 programs take over 5% longer in the interpreter, and the 12 agent scripts take 87% longer on average.
- **Copy a tool's reply less often.** One copy for the record explains most of what `products` lost. Avoiding it needs a change of the C API.
- **Speed up the first VM of a process** in the C API as documented. It takes 308 µs, against 232 in the faster reference.
- **Some programs still lose.** Ten of the 84 tuning programs are slower than the faster reference in the interpreter and one in the native tier, and `search` is through the C API as documented.
- **Nothing is published.** The npm package builds and passes its 77 tests from this repository, but it is not on npm.

There are raw samples of [the agent scripts](codemode-round5.json.gz), [their 16 rounds with fresh copies](codemode-round5-repeat.json.gz), [the two profiles](codemode-round5-profile.json.gz) and [the 84 programs](speed-round14.json.gz). A session has 2 warmups and 15 interleaved timings per program and engine. The repeated loads of single programs are not in these files. The held-out agent scripts, the Blood API and the 16 rounds through the C API as documented were not run for this build.

## Code mode, fourth round: 1.74× through the C API, 1.89× through the Blood API

**`pivot`, the last script that lost clearly, now beats both references in every host, and a VM that waits for a tool takes 16% less memory.** `004a955` installs `Intl` and `Temporal` in a VM only when a script uses them, and it makes the small arrays and literals of callbacks in place.

| Host | `057be4b` | `004a955` | Slower on | Peak memory |
|---|---:|---:|---|---:|
| C API as documented | 1.51× | 1.55× (1.52–1.58) | `search` | 1.73× |
| C API with LTO and a profile | 1.64× | 1.74× (1.70–1.75) | `search`, by 0.4% | 1.62× |
| Blood API | 1.78× | 1.89× (1.85–1.92) | none | 1.56× |

Median µs, C API with LTO and a profile:

| Script | Faster reference | `057be4b` | `004a955` |
|---|---:|---:|---:|
| `invoices` | 2,857 | 2,027 | 1,647 |
| `contacts` | 607 | 367 | 331 |
| `search` | 2,359 | 2,295 | 2,368 |
| `pivot` | 2,484 | 2,520 | 1,841 |

| Memory per VM, kB | Better reference | C API, `057be4b` | C API, `004a955` | Blood API, `004a955` |
|---|---:|---:|---:|---:|
| Waiting for a tool | 167.2 | 161.3 | **135.6** | 128.2 |
| Holding a tool's reply | 266.9 | 272.8 | **227.6** | 219.8 |

**No agent script is over 5% slower than before.** Eight more rounds put `search` at 0.0% to +0.7%, but parsing a large JSON text inside a script takes 4.8% longer through the C API as documented (3.3% to 6.3%) and 4.4% longer through Blood. It stays 1.8× to 2.2× ahead of the faster reference. `999c289` caused that: it sized the heap's lists for the text being read, so a script that reads text after text copied them each time. `8ffeb35` lets them double again. The first VM of a process still runs at 0.63× to 0.69× the reference's speed through the C API.

[Raw samples](codemode-round4.json.gz) have 2 warmups and 15 interleaved timings per script and engine, and there is [a record of the repeats](codemode-round4-repeat.json.gz). The hosts of `057be4b` were built from `9b03a21`, which has the same engine source. The held-out scripts did not run.

## Code mode, third round: 1.69× through the C API, 1.81× through the Blood API

**With a release build, no agent script is slower than the reference any more**, through the C API or through Blood. `9b03a21` takes 22% to 24% less time than `74fb465` in every host. Most of that comes from JSON, which now goes straight between a script's objects and the host's text.

| Host | `74fb465` | `9b03a21` | Slower on | Peak memory |
|---|---:|---:|---|---:|
| C API as documented | 1.19× (1.16–1.20) | 1.53× (1.50–1.54) | `search`, `pivot` | 1.77× |
| C API with LTO and a profile | 1.28× (1.26–1.30) | 1.69× (1.65–1.70) | none | 1.66× |
| Blood API | 1.40× (1.37–1.42) | 1.81× (1.78–1.83) | none | 1.57× |

The Blood host now passes text, as the C hosts do, so its row starts a new series. On the same engine a host that still passes trees reaches 1.42× (1.39–1.43), and each of its calls costs 9% to 11% more than before.

Median µs, C API with LTO and a profile:

| Step or script | Faster reference | `74fb465` | `9b03a21` |
|---|---:|---:|---:|
| A tool's reply, per kB | 7.63 | 10.31 | 3.14 |
| A tool's arguments, per kB | 9.86 | 10.24 | 2.30 |
| `JSON.parse`, per kB | 7.56 | 5.37 | 3.56 |
| A synchronous call | 0.496 | 0.395 | 0.256 |
| An awaited call | 1.150 | 0.880 | 0.745 |
| `products` | 1,447 | 1,725 | 674 |
| `orders` | 515 | 326 | 206 |
| `pivot` | 2,436 | 2,896 | 2,436 |

| Memory per VM, kB | Better reference | C API, `74fb465` | C API, `9b03a21` | Blood API, `9b03a21` |
|---|---:|---:|---:|---:|
| Waiting for a tool | 167.2 | 164.3 | 161.3 | 155.3 |
| Holding a tool's reply | 266.9 | 290 | **272.8** | 265.2 |

**All hosts now pass the 30 checks under limits**, where `74fb465` passed 23 and both references pass 29. The new ones are values that are not plain JSON, such as `undefined` and dates.

What is left:

- **The process needs more private memory than the reference's.** Leaving out the pages that a file backs, such as program code, the peak over the 12 scripts is 1.84× the smaller reference's through the C API and 1.74× through Blood. It was 2.20× and 2.11×. With LTO and a profile `products` takes 1.4 MiB, against 1.1 in QuickJS, and `pivot` 2.2 against 0.9.
- **The first VM of a process** runs at 0.58× to 0.61× the reference's speed through the C API and at 0.93× through Blood.
- **A regular expression that backtracks a lot** stops 11 to 17 ms after the host asks. QuickJS needs less than 0.2 ms.
- **256 open runs** peak at 61 MiB in the C hosts, up from 56.

[Raw samples](codemode-round3.json.gz) have 2 warmups and 15 interleaved timings per script and engine. `hb.9b03a21-trees` is the Blood host that passes trees. The six held-out scripts give 1.73× (1.69–1.79), 1.97× (1.91–2.00) and 2.11× (2.05–2.17) in the same order of hosts, where `74fb465` gave 1.57×, 1.76× and 1.91×. None is slower than the reference.

## Code mode, second round: 1.29× through the C API, 1.39× through the Blood API

**A waiting VM now takes less memory than in QuickJS, and `logs` beats both references through every API.** `74fb465` adds BigInts, Maps, the host limits and two memory steps to `3853d12`. All builds were timed again in one session, with the [method](../docs/benchmark.md#code-mode-agents-scripts-through-the-embedding-api) of the first round.

| Host | `4767035` | `1d88bf7` | `74fb465` | Slower on | Peak memory |
|---|---:|---:|---:|---|---:|
| C API as documented | 1.07× | 1.16× (1.14–1.18) | 1.18× (1.14–1.20) | `triage`, `products`, `search`, `pivot` | 1.78× |
| C API with LTO and a profile | 1.14× | 1.25× (1.22–1.27) | 1.29× (1.26–1.31) | `products`, `pivot` | 1.66× |
| Blood API | 1.33× | 1.34× (1.31–1.36) | 1.39× (1.36–1.41) | `products`, `pivot` | 1.61× |

The six held-out scripts give 1.59×, 1.79× and 1.93×. One of them is slower than the reference through the C API as documented.

| Per VM, C API as documented | Better reference | `1d88bf7` | `74fb465` |
|---|---:|---:|---:|
| Waiting for a tool, kB | 167 | 261 | **164** |
| Holding a tool's reply, kB | 267 | 394 | 290 |
| A fresh VM that runs `1 + 1`, µs | 67 | 12.1 | 9.3 |
| The same from a prepared program, µs | | 25.5 | 11.9 |

**The goal is still open.** `products` and `pivot` lose in every host, and the process as a whole needs over 1.5 times the reference's memory. Through the C API the first VM of a process still runs at only 0.64× to 0.73× the reference's speed, and its time varies by 20% to 40% between processes. The checks under limits were not repeated.

[Raw samples](codemode-round2.json.gz) name the engines by commit. They have 2 warmups and 15 interleaved timings per script and engine. The machine reported a load of 0.89 at the start. [A second session](codemode-prepared-round2.json.gz) has the prepared programs, marked `kept`.

## Code mode, first round: 1.26× through the C API, 1.36× through the Blood API

**Over 12 short agent scripts, hemobyte runs at 1.26× (95% interval 1.24–1.28) the speed of the faster of QuickJS and QuickJS-NG** when a host embeds it through the C library, built with LTO and a profile. Through the Blood API it is 1.36× (1.34–1.38). Each script runs once in a new VM inside one host process, awaits recorded tools and reshapes their JSON. [Benchmarks](../docs/benchmark.md#code-mode-agents-scripts-through-the-embedding-api) has the method.

**The [goal](../docs/speed.md#code-mode-comes-first) is to win on every script with no more memory than the reference. Neither is met.** Three of the 12 scripts are still slower through the C API and two through the Blood API, and peak memory is 1.65 to 1.85 times the reference's.

| Host | Start, `2586bb7`, 9 scripts | `4767035`, same 9 | `3853d12`, same 9 | `4767035`, all 12 | `3853d12`, all 12 | Slower on | Peak memory |
|---|---:|---:|---:|---:|---:|---:|---:|
| C API as documented | 1.12× | 1.09× | 1.23× | 1.07× (1.06–1.09) | 1.16× (1.15–1.18) | 4 | 1.85× |
| C API with LTO and a profile | 1.21× | 1.18× | 1.34× | 1.14× (1.12–1.16) | 1.26× (1.24–1.28) | 3 | 1.68× |
| Blood API | 1.42× | 1.43× | 1.46× | 1.33× (1.30–1.35) | 1.36× (1.34–1.38) | 2 | 1.65× |

The C host of `2586bb7` refused three scripts because of its fixed limits. Now the host chooses them. The six held-out scripts give 1.53×, 1.69× and 1.86×, and none is slower than the reference.

**An awaited tool call through the C API fell from 3.7 to 0.83 µs**, the same as in QuickJS (0.83) and less than in QuickJS-NG (0.97). The library used to move the whole VM about twenty times per call. That is the step in `3853d12`.

Median µs per run, C API with LTO and a profile:

| Script | QuickJS | QuickJS-NG | Start | Now | Blood API now |
|---|---:|---:|---:|---:|---:|
| `issues` | 151 | 151 | 65 | 53 | 48 |
| `triage` | 566 | 673 | 574 | 502 | 468 |
| `dashboard` | 580 | 612 | 422 | 371 | 334 |
| `orders` | 507 | 494 | 398 | 338 | 300 |
| `logs` | 1,365 | 1,417 | 1,393 | **1,386** | 1,309 |
| `products` | 1,458 | 1,541 | refused | **1,696** | **1,611** |
| `invoices` | 2,763 | 3,090 | 2,016 | 2,002 | 1,914 |
| `contacts` | 576 | 590 | 560 | 450 | 402 |
| `search` | 2,330 | 2,283 | refused | 2,237 | 2,176 |
| `warehouse` | 2,098 | 2,213 | refused | 1,569 | 1,473 |
| `config` | 1,031 | 1,057 | 892 | 827 | 782 |
| `pivot` | 2,463 | 2,621 | 2,852 | **2,898** | **2,571** |

Bold means slower than the faster reference.

What is left, largest first:

- **A tool's reply costs 10.1 µs per kB, against 7.3 in QuickJS.** It is 66% of `products` in the Blood host. The reply becomes a tree first and then objects, which look up the same property names again for each row. `JSON.parse` in a script takes 4.9 µs per kB.
- **Small arrays made in callbacks** are most of the loss in `pivot`: `row.map((v, i) => [columns[i].name, v])` takes 944 µs against 703.
- **A waiting VM holds 260 kB, against 167.**
- **The first VM of a process takes 362 µs, against 285.** Later ones take 11, against 67. The first varies by 20% to 30% between processes.
- **A prepared program is slower than a fresh VM**, 25 against 12 µs.
- **Under limits, the C API passes 20 of 30 checks and both references 29.** It does not report the line and column of a failure yet, and `undefined`, dates and other values that are not plain JSON end a run.

### The larger programs keep their speed

The two steps for evaluated code and number text were timed on the 84 tuning workloads as well, `4767035` against `2002009`.

| Build | Speed | Over `2002009` | Slower on | Peak memory |
|---|---:|---:|---:|---:|
| Interpreter, `shell.main` | 1.418× (1.408–1.426) | 1.005 (0.997–1.009) | 12 | 1.30× |
| Native tier, `native.main` | 2.229× (2.216–2.240) | 0.996 (0.988–1.002) | 3 | **1.51×** |

**The native tier is now just over our memory limit of 1.5×.** It was at 1.499× before.

**The held-out workload that took 74% longer in the native tier now takes 11% longer**, 54.5 against 49.2 ms, and is 1.42 times as fast as the faster reference. Code that a script evaluates now waits longer before it is compiled. The other 27 held-out workloads did not move, and that set as a whole went from 1.757× to 1.782×.

Three workloads got slower without running more instructions, which points to where the code lies in memory: `mb-array-rw` 4.0% and `mb-prop-rw` 2.9% in the interpreter, and `generators` 3.7% in the native tier.

### BigInts and Maps: 1.439× and 2.311×, but plain loops got slower

`1d88bf7` adds the steps for host calls, BigInts and Maps to `4767035`. Both ran again in one session on the 84 tuning workloads.

| Build | `4767035` | `1d88bf7` | Change | Slower on | Peak memory |
|---|---:|---:|---:|---:|---:|
| Interpreter, `shell.main` | 1.415× (1.403–1.421) | 1.439× (1.429–1.446) | 1.017 (1.011–1.025) | 11 | 1.31× |
| Native tier, `native.main` | 2.236× (2.214–2.248) | 2.311× (2.287–2.323) | 1.034 (1.026–1.040) | 1 | **1.52×** |

`mb-bigint` went from 177 to 40 ms in the interpreter, `bigint` from 21.8 to 14.7 and `collections` from 54.8 to 43.7. The two BigInt workloads now beat the reference. `mb-string-join`, at 0.95×, is the only workload the native tier still loses.

**Six workloads take over 5% longer in the interpreter, which breaks our rule**: `short-loop` 12.9%, `crypto` 9.3%, `typed-sha256` and `typed-array` 6.0%, `navier-stokes` 5.3% and `mb-iterate` 5.1%, each over six more reloads with 31 timings. They run no more instructions than before. In `short-loop` more than half of the extra time is in the block that dispatches every instruction, and the main loop now keeps its state in other registers. The cause is still open. In the native tier only `mb-string-join` is over, at 5.1%.

**The native tier needs about 1 MiB more than the interpreter in every process**, where QuickJS takes 3 to 5 MiB in all. With 0.2 MiB less it would meet the limit of 1.5×.

### Limits and less memory: 1.452× and 2.313×

| Build | `1d88bf7` | `74fb465` | Change | Slower on | Peak memory |
|---|---:|---:|---:|---:|---:|
| Interpreter, `shell.main` | 1.444× (1.434–1.449) | 1.452× (1.439–1.459) | 1.005 (0.999–1.013) | 10 | 1.27× |
| Native tier, `native.main` | 2.309× (2.288–2.319) | 2.313× (2.299–2.324) | 1.002 (0.997–1.011) | 2 | 1.479× |

**The native tier is back under the memory limit of 1.5×.** The plain loops above are still slow: against `4767035`, `short-loop` takes 12.2% longer, `crypto` 10.3%, `mb-iterate` 6.5%, `typed-array` 6.2% and `typed-sha256` 5.3%. Most of it comes from where the code lies in memory. A block that many instructions share crosses a 64-byte line there. The [release step](../docs/release.md#the-interpreter-loop-is-laid-out-in-cache-lines) in `b9a6c05` keeps every piece of the loop at its place in a line. On a worker's orb all of them are then within 3.3% of `4767035`.

In the native tier `generators` read 8.4% slower than `1d88bf7` (1.8% to 17.1%) and `compile` 5.5% (0.7% to 11.1%). Six more reloads against `4767035` show neither.

### The plain loops are back: 1.474× and 2.334×

| Build | `74fb465` | `9b03a21`, JSON and arrays | `057be4b`, new loop layout | Slower on | Peak memory |
|---|---:|---:|---:|---:|---:|
| Interpreter, `shell.main` | 1.454× (1.444–1.462) | 1.460× (1.451–1.469) | 1.474× (1.466–1.484) | 10 | 1.27× |
| Native tier, `native.main` | 2.319× (2.299–2.329) | 2.341× (2.326–2.357) | 2.334× (2.322–2.352) | 3 | 1.479× |

**Every workload that had lost over 5% is back at the speed of `4767035`.** These are six more reloads with 31 timings each in the interpreter:

| Workload | The new layout alone | `057be4b` over `4767035` |
|---|---:|---:|
| `short-loop` | 0.881 (0.873–0.890) | 0.981 (0.975–0.988) |
| `crypto` | 0.925 (0.914–0.937) | 1.016 (1.004–1.027) |
| `typed-sha256` | 0.944 (0.940–0.949) | 0.949 (0.938–0.960) |
| `typed-array` | 0.948 (0.942–0.953) | 1.000 (0.986–1.014) |
| `mb-iterate` | 0.948 (0.940–0.956) | 0.989 (0.985–0.992) |
| `navier-stokes` | 0.957 (0.949–0.964) | 1.004 (0.993–1.014) |
| `int` | 1.006 (0.995–1.017) | **1.044 (1.038–1.049)** |

`int` kept a loss of its own, which the layout does not touch. In the native tier the layout changes none of the 13 repeated workloads.

[Raw samples](codemode-round1.json.gz) have 2 warmups and 15 interleaved timings per script and engine, with no wrong answer. `before` is `2586bb7`, `now` is `4767035` and `cand` is `3853d12`, whose LTO build reuses the profile of `4767035`. An [earlier session](codemode-start.json.gz) timed `2586bb7` alone. [The samples of the 84 workloads](speed-round10.json.gz) have 15 timings each. There, `m-shell-2002` and `m-native-2002` are `2002009`, `r38-shell` and `r38-native` have the engine of `4767035`, and `r38-13a` is the native tier with only the step for evaluated code. The sessions with [`1d88bf7`](speed-round11.json.gz) and [`74fb465`](speed-round12.json.gz) name the engines by commit, and so do the one with [`057be4b`](speed-round13.json.gz) and its repeats for the [interpreter](speed-round13-repeat-shell.json.gz) and the [native tier](speed-round13-repeat-native.json.gz). The builds called `74fb465` were made from the same engine sources before its docs were committed. The held-out samples stay out of the repository.

## Speed phase checkpoint after ten hours: 2.234× with machine code, 1.415× without

**hemobyte started this phase at 0.608× the speed of the faster of QuickJS and QuickJS-NG and is now at 1.415×** (95% interval 1.407–1.421) over the 84 tuning workloads. With the [native tier](../docs/native-tier.md), a separate build that compiles to machine code, it reaches **2.234×** (2.219–2.248). That is 2.33 and 3.67 times as fast as at the start. All of these were timed in one session. Earlier rounds put the start at 0.614×, against slightly slower builds of the references.

**That misses the phase's first target of 3.0×.** These were its goals:

| Goal | Interpreter, `shell.main` | Native tier, `native.main` |
|---|---|---|
| At least 3.0× | Missed: 1.415× | Missed: 2.234× |
| Held-out mean within 15% of that | Just met: 1.204× (1.187–1.215), 14.9% below | Missed: 1.742× (1.723–1.754), 22.0% below |
| No workload slower than the reference | Missed: 13 of 84 are, and 9 of the 28 held-out ones | Missed: 3 of 84 are, and 6 of the 28 held-out ones |
| Peak memory at most 1.5× the reference's | Met: 1.28× | Just met: 1.49× |
| No passing test lost | Met | Met |

**The work goes on with a [new goal](../docs/speed.md#the-target): every workload of both sets has to beat the faster reference, and the native tier has to pass everything that the interpreter passes.** 3.0× is no longer required.

**`shell.main` stays the standard build for now.** Our rule is that no workload may take over 5% longer in the native tier. `cleanup` takes 4.9% longer (4.1% to 5.8%), too close to call. The final session read 6.0%, with a wide interval. One held-out workload from the `code` group clearly breaks the rule: it takes 74% longer, 86.2 against 49.7 ms, and needs twice the memory. Nobody has looked for the cause. The native tier of round 9 has the same fault, so the last steps did not cause it.

Both programs were built from `602855e` with the [release command](../docs/release.md). Two later fixes for rare cases are not in the numbers: `470cd8f` for async generators and `d1664a7` for functions that the native tier compiled again at every call.

| Group | Workloads | Start, `4a4e3c1` | Interpreter | Native tier | Peak memory | Peak memory, native | Slower on | Slower on, native |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `load` | 4 | 0.729× | 1.474× (1.447–1.535) | 1.469× (1.434–1.547) | 1.41× | 1.53× | 0 | 0 |
| `roots` | 3 | 0.550× | 5.145× (4.949–5.236) | 5.750× (5.563–5.843) | 1.32× | 1.55× | 0 | 0 |
| `control` | 1 | 1.532× | 1.922× (1.825–1.957) | 8.933× (8.544–9.399) | 0.84× | 1.00× | 0 | 0 |
| `micro` | 10 | 0.921× | 1.547× (1.525–1.563) | 4.425× (4.342–4.482) | 1.06× | 1.21× | 0 | 0 |
| `real` | 10 | 0.634× | 1.286× (1.271–1.310) | 1.817× (1.790–1.840) | 1.37× | 1.54× | 2 | 2 |
| `memory` | 1 | 0.359× | 0.799× (0.790–0.842) | 1.050× (1.005–1.130) | 1.69× | 1.94× | 1 | 0 |
| `octane` | 8 | 0.941× | 1.572× (1.547–1.604) | 3.269× (3.198–3.310) | 1.23× | 1.51× | 0 | 0 |
| `app` | 3 | 0.667× | 1.210× (1.177–1.224) | 1.392× (1.366–1.436) | 1.28× | 1.72× | 0 | 0 |
| `quickjs` | 15 | 0.499× | 1.270× (1.255–1.277) | 2.124× (2.100–2.134) | 1.24× | 1.38× | 4 | 1 |
| `everyday` | 23 | 0.438× | 1.216× (1.203–1.228) | 1.730× (1.713–1.757) | 1.32× | 1.54× | 6 | 0 |
| `code` | 6 | 0.770× | 1.673× (1.638–1.710) | 1.728× (1.682–1.759) | 1.53× | 1.84× | 0 | 0 |
| All | 84 | 0.608× | 1.415× (1.407–1.421) | 2.234× (2.219–2.248) | 1.28× | 1.49× | 13 | 3 |

Three things to know when you read these numbers:

- **Two workloads lift every mean.** `plain-add` and `throw-add` run 11 times as fast as the references. Without them, the headlines are 1.346× (1.339–1.352) and 2.150× (2.136–2.165).
- **Our shell leaves its heap to the system when it ends**, and both references free theirs. On workers' orbs that was worth 1.1% to 1.2% over the set. A host that embeds the engine does not get it.
- **The build of the start is an ordinary one**, because the release command came later. That command alone made two builds of this phase 1.14 and 1.18 times as fast.

### The held-out set gains less

Nobody profiled or tuned on these 28 workloads. They started at 0.612× and were last measured in round 3, at 0.957×.

| Group | Held-out | Interpreter, held-out | Interpreter, tuning | Native tier, held-out | Native tier, tuning |
|---|---:|---:|---:|---:|---:|
| `quickjs` | 9 | 1.016× | 1.270× | 1.747× | 2.124× |
| `everyday` | 15 | 1.216× | 1.216× | 1.821× | 1.730× |
| `code` | 3 | 1.774× | 1.673× | 1.469× | 1.728× |
| `load` | 1 | 1.496× | 1.474× | 1.452× | 1.469× |
| All | 28 | 1.204× | 1.415× | 1.742× | 2.234× |

**Most of the native tier's gap comes from which groups the sets hold.** The held-out set has nothing from `octane`, `micro` and `roots`, where machine code gains the most. If the tuning groups counted as often as they do in the held-out set, the headlines would be 1.285× and 1.837×. The held-out means are 6% and 5% below that, and the difference is mostly in `quickjs`. So part of the gain there is specific to the programs we tuned on.

Peak memory is 1.26× the reference's in the interpreter and 1.49× in the native tier. Without the three workloads whose definitions a worker saw, the means are 1.208× and 1.734×.

### What each change gave

Each row is one step, timed on the benchmark machine as a speedup over the build before it across the 84 tuning workloads. The steps multiply only roughly, because they were timed in different sessions and some on ordinary builds. The [experiment log](experiments.md) has the intervals and the ideas that did not work.

| Change | Speed | Largest gains |
|---|---:|---|
| **The native tier**, over the interpreter | 1.579 | `mb-loops` 4.70, `short-loop` 4.65 |
| Two host layers in the command line in place of 19 | 1.071 | `throw-spread` 1.24, `async` 1.24 |
| Remainders, mixed `==`, `arguments`, `JSON.stringify`, `instanceof` | 1.060 | `raytrace` 2.44, `json` 1.73 |
| Callbacks that run without a nested interpreter | 1.058 | `array-edit` 3.80, `mb-array-fill` 2.40 |
| Strings copied, compared and searched in bulk | 1.058 | `plain-add` 12.3, `throw-add` 12.2 |
| Typed array elements after the main loop | 1.055 | `mb-typed` 3.81, `typed-array` 2.91 |
| Generators, promises and required text in RegExp search | 1.046 | `async` 2.44, `generators` 1.54 |
| Text joined in one go, and array loops inside the interpreter loop | 1.043 | `mb-string-join` 2.70, `mb-iterate` 1.47 |
| Four LLVM options for the release build | 1.035 | `navier-stokes` 1.20, `mb-loops` 1.15 |
| Typed array elements in the main loop | 1.033 | `mb-typed` 2.73, `typed-array` 2.32 |
| `for-of` over literals, script names, `s[i]` and array patterns | 1.031 | `mb-destruct` 1.43, `recursion-search` 1.35 |
| Array elements moved in runs, literals from their final shape | 1.030 | `mb-array-fill` 2.63, `array-edit` 2.21 |
| The first realm built by the compiler | 1.026 | `context` 2.09, `startup` 1.35 |
| Spread that copies slots | 1.024 | `object-state` 1.80, `throw-spread` 1.48 |
| Shared tables of property sites | 1.022 | `object-shapes` 1.23, `mb-prop-shape` 1.20 |
| Parser, scanner and emitter | 1.022 | `code-quotes` 1.27, `parse` 1.24 |
| Deletes, integer keys, numbers to and from text | 1.021 | `mb-int-text` 1.60, `mb-prop-shape` 1.47 |
| Joined ends of counting loops | 1.020 | `loop` 1.46, `float` 1.16 |
| RegExp results with their final shape | about 1.02 | `regexp-tokens` about 1.75 |
| Constructor sites, bound calls, accessor literals, `==` as jumps, string joins | 1.017 | `richards` 1.29, `throw-spread` 1.15 |
| Sort by packed keys | 1.013 | `mb-sort` 1.67, `sort` 1.37 |
| `Intl` tables in one text | 1.012 | peak memory 2.65 to 1.75, `startup` 1.30 |
| Named elements, empty shapes, `for-in`, string reads | 1.012 | `string-case` 1.24, `regexp-validate` 1.14 |
| The main loop's dispatch block kept in one cache line | 1.012 | `short-loop` 1.24, `crypto` 1.15 |
| Leaving the heap to the system when the shell ends | about 1.012 | `splay` 1.12, `collections` 1.07 (worker's orb) |
| `JSON.parse` in one pass | 1.010 | `json-parse` 1.86, `json` 1.40 |
| `for...of` over strings and entries, callbacks without a frame, names | 1.009 | `date-calendar` 1.12, `iterators` 1.11 |
| Loops over iterators written in JS | 1.008 | `mixed-iters` 1.21, `iterators` 1.20 |
| Plain arrays searched and copied directly | 1.006 | `array-edit` 1.14, `sort` 1.08 |
| One probe for a Map or Set key | 1.005 | `mb-weakmap` 1.16 |
| Buffers of dead short strings used again | 1.003 | `mb-string-join` 1.18, `string-csv` 1.07 |

The last stack of the native tier made `native.main` 1.109× (1.103–1.115) as fast as the one from round 9: `mb-iterate` 1.97×, `generators` 1.79×, `recursion-numbers` 1.75× and `raytrace` 1.58×. In the interpreter, `splay`, `string` and `sort` read 4% to 8% slower than in round 9, and 31 more timings of each showed no loss. In the native tier, `array-pipeline` takes 5.5% longer (2.4% to 8.6%), and that is still open.

### Where it still loses

| Build | Slower than the faster reference on |
|---|---|
| Interpreter | `mb-bigint` 0.34×, `collections` 0.71×, `object-shapes` 0.79×, `churn` 0.80×, `string-csv` 0.85×, `bigint` 0.87×, `string-codec` 0.88×, `mb-string-join` 0.93×, `mb-dates` 0.95×, `string-case` 0.96×, `set-algebra` 0.97×, `date-calendar` 0.97×, `mb-weakmap` 0.99× |
| Native tier | `mb-bigint` 0.34×, `collections` 0.75×, `bigint` 0.85× |

BigInts are the widest gap, mostly because each result allocates and frees a buffer. That and the other next steps are in the [experiment log](experiments.md#ideas-nobody-has-started).

[Raw samples](speed-final.json.gz) of the tuning set have 15 interleaved timings and three memory readings per verified pair. The load average was 0.67 at the start, from our own `startup` timings that had just ended. In the file, `phase-start` is `4a4e3c1`, `m-shell31` the final interpreter and `m-native32` the final native tier. `m-shell27` and `m-native27` have the code of `5683200`. `m-native31` is the native tier without its last speed step, and `m-native33` has that step with a limit of 512 instructions in place of 256. `qjs` and `qjs-ng` are the references, the same builds as in rounds 6 to 9. The raw held-out samples stay out of the repository, so that nobody tunes on them.

## Speed phase round 9: 1.995× with machine code, 1.372× without

**The native tier runs the 84 tuning workloads at 1.995× the speed of the faster reference** (95% interval 1.983–2.006), and the interpreter alone at 1.372× (1.367–1.381). Both are release builds of the engine at `ed01e83`. `c259ae6` from round 8 is at 1.360× in the same session, and the phase started at 0.614×. Two later commits are not in these numbers: `c7fb1b0` ends the shell faster, and `5683200` repairs the start of the native tier.

**`shell.main` stays the standard build, because `cleanup` and `regexp` are at the limit.** No workload may take over 5% longer in the native tier. With 31 timings at `5683200`, `cleanup` takes 5.8% longer (2.0% to 10.6%) and `regexp` 4.8% (0.4% to 8.1%). `startup` now takes 1.1% longer (0.5% to 1.6%), down from 5.5%. Peak memory is 1.43× the reference's in the tier and 1.28× in the interpreter.

`plain-add` and `throw-add` lift these means. Without them, the headlines are 1.912× (1.901–1.923) and 1.304× (1.299–1.312).

| Group | Workloads | `c259ae6` | `ed01e83` | Native tier | Peak memory of `ed01e83` | Peak memory, native | Slower on, `ed01e83` | Slower on, native |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `load` | 4 | 1.277× | 1.311× (1.257–1.345) | 1.275× (1.231–1.305) | 1.46× | 1.54× | 0 | 1 |
| `roots` | 3 | 5.175× | 5.204× (5.078–5.478) | 5.290× (5.050–5.537) | 1.28× | 1.44× | 0 | 0 |
| `control` | 1 | 1.852× | 1.874× (1.759–1.891) | 9.284× (8.818–9.522) | 0.88× | 0.99× | 0 | 0 |
| `micro` | 10 | 1.542× | 1.528× (1.510–1.546) | 4.210× (4.133–4.265) | 1.11× | 1.23× | 0 | 0 |
| `real` | 10 | 1.251× | 1.274× (1.261–1.306) | 1.552× (1.531–1.575) | 1.36× | 1.50× | 2 | 2 |
| `memory` | 1 | 0.768× | 0.810× (0.789–0.838) | 0.962× (0.931–1.003) | 1.71× | 1.91× | 1 | 1 |
| `octane` | 8 | 1.555× | 1.558× (1.533–1.573) | 2.763× (2.720–2.818) | 1.24× | 1.46× | 0 | 0 |
| `app` | 3 | 1.170× | 1.179× (1.144–1.216) | 1.357× (1.324–1.429) | 1.29× | 1.62× | 0 | 0 |
| `quickjs` | 15 | 1.248× | 1.246× (1.236–1.268) | 1.962× (1.933–1.975) | 1.28× | 1.37× | 4 | 1 |
| `everyday` | 23 | 1.179× | 1.198× (1.190–1.209) | 1.529× (1.513–1.541) | 1.30× | 1.45× | 6 | 2 |
| `code` | 6 | 1.373× | 1.395× (1.371–1.419) | 1.433× (1.416–1.469) | 1.40× | 1.59× | 0 | 0 |
| All | 84 | 1.360× | 1.372× (1.367–1.381) | 1.995× (1.983–2.006) | 1.28× | 1.43× | 13 | 7 |

- **The interpreter gained 1.009× (1.006–1.014)** over `c259ae6`. `date-calendar` runs 1.118×, `iterators` 1.112×, `array-pipeline` 1.089×, `string-case` 1.089× and `set-algebra` 1.073× as fast. `mb-string-join` read 6% slower in the full set and is level at `5683200` with 31 timings.
- **The shell no longer frees its heap when it ends** (`c7fb1b0`). Against `c259ae6`, `splay` runs 1.104× and `collections` 1.079× as fast, partly from the other steps. On workers' orbs the exit alone was worth 1.1% to 1.2% over the whole set. Both references free their heap at the end, so this is a gain of our command line and not of the engine. A host that embeds the engine does not get it.
- **`o[k]` and `k in o` got slower in the native tier** for objects with few properties, because the new short path does not fill the cache that machine code reads. A loop over 2,400 such statements took 2,969 ms in place of 71 on a worker's orb. The effect on the workloads has not been measured by itself. The next change to the tier repairs it.

The native tier is still slower than the faster reference on `mb-bigint` (0.34×), `collections` (0.75×), `bigint` (0.85×), `string-case` (0.91×), `startup` (0.93×), `churn` (0.96×) and `set-algebra` (0.96×).

[Raw samples](speed-round9.json.gz) have 15 interleaved timings and three memory readings per verified pair, and a load average of 0.72 at the start. In the file, `m-typed-al` has the engine of `c259ae6`, `m-next24` that of `ed01e83`, and `m-native24` is `native.main` of the same tree. `m-buffers-al` has the engine of `665fa9f`. `qjs` and `qjs-ng` are the references, and `qjs-script` is a QuickJS that a corrected build script makes, at 0.996× (0.993–1.003) of `qjs`. The timings of `5683200` come from separate runs of twelve workloads.

## Speed phase round 8: 1.965× with machine code, 1.361× without

**The new [native tier](../docs/native-tier.md) runs the 84 tuning workloads at 1.965× the speed of the faster reference** (95% interval 1.953–1.972). It is a separate build, `native.main`, with a compiler to x86-64 machine code. The interpreter alone, `shell.main` at `c259ae6`, is at 1.361× (1.353–1.367). `665fa9f` from round 7 is at 1.317× in the same session, and the phase started at 0.614×.

**`shell.main` stays the standard build for now.** The rule for the native tier is that no workload may take over 5% longer than in the interpreter, and `startup` takes 5.3% longer (4.8% to 5.7%, 1.105 against 1.050 ms). The tier also uses more memory: its peak is 1.44× the reference's, against 1.29× for the interpreter, or 0.7 MiB more in the median workload.

`plain-add` and `throw-add` lift these means. Without them, the headlines are 1.884× (1.872–1.892) and 1.293× (1.286–1.300).

| Group | Workloads | `665fa9f` | `c259ae6` | Native tier | Peak memory of `c259ae6` | Peak memory, native | Slower on, `c259ae6` | Slower on, native |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `load` | 4 | 1.269× | 1.284× (1.256–1.331) | 1.239× (1.221–1.301) | 1.48× | 1.54× | 1 | 1 |
| `roots` | 3 | 5.168× | 5.128× (5.001–5.221) | 5.219× (5.118–5.274) | 1.27× | 1.46× | 0 | 0 |
| `control` | 1 | 1.920× | 1.871× (1.832–1.967) | 9.283× (9.140–9.788) | 0.88× | 0.99× | 0 | 0 |
| `micro` | 10 | 1.424× | 1.554× (1.528–1.565) | 4.154× (4.082–4.201) | 1.11× | 1.24× | 0 | 0 |
| `real` | 10 | 1.273× | 1.271× (1.253–1.287) | 1.545× (1.530–1.570) | 1.37× | 1.51× | 2 | 2 |
| `memory` | 1 | 0.781× | 0.757× (0.709–0.809) | 0.963× (0.889–0.989) | 1.67× | 1.90× | 1 | 1 |
| `octane` | 8 | 1.553× | 1.536× (1.519–1.561) | 2.737× (2.700–2.779) | 1.24× | 1.46× | 0 | 0 |
| `app` | 3 | 1.169× | 1.171× (1.155–1.202) | 1.353× (1.329–1.384) | 1.28× | 1.60× | 0 | 0 |
| `quickjs` | 15 | 1.156× | 1.244× (1.233–1.257) | 1.927× (1.896–1.937) | 1.28× | 1.37× | 4 | 2 |
| `everyday` | 23 | 1.129× | 1.172× (1.163–1.181) | 1.489× (1.473–1.501) | 1.30× | 1.47× | 6 | 3 |
| `code` | 6 | 1.381× | 1.387× (1.352–1.395) | 1.435× (1.396–1.450) | 1.47× | 1.66× | 0 | 0 |
| All | 84 | 1.317× | 1.361× (1.353–1.367) | 1.965× (1.953–1.972) | 1.29× | 1.44× | 14 | 9 |

- **Typed arrays:** reading and writing elements inside the main loop gives 1.033× (1.029–1.038) over `665fa9f`. `mb-typed` runs 2.73×, `typed-array` 2.32× and `typed-matrix` 2.02× as fast. `call` takes 1.2% longer. `recursion-numbers` read 7% slower with a wide interval (1% to 10%) and will be timed again.
- **Native tier:** 1.492× (1.483–1.501) over the interpreter of `665fa9f`. `short-loop` runs 4.83×, `mb-loops` 4.59×, `float` 4.25×, `call` 3.42× and `richards` 3.26× as fast. With 61 timings, `regexp` takes 4.5% longer (1.0% to 8.3%) and `cleanup` 3.5% (1.0% to 5.5%). `closure-events` read 6% slower (1% to 11%) and will be timed again.
- **The interpreter does not pay for the tier.** With the tier's hooks in the engine, `call`, `int`, `property`, `crypto` and `mb-prop-rw` are level.

The native tier is still slower than the faster reference on `mb-bigint` (0.35×), `collections` (0.71×), `bigint` (0.86×), `string-case` (0.87×), `startup` (0.89×), `date-calendar` (0.92×), `mb-string-join` (0.94×), `churn` (0.96×) and `set-algebra` (0.96×).

[Raw samples](speed-round8.json.gz) have 15 interleaved timings and three memory readings per verified pair, and a load average of 0.62 at the start. `startup` was timed over 20 more loads of each build. In the file, `m-buffers-al` has the engine of `665fa9f` and `m-typed-al` that of `c259ae6`. `m-tier-jit` is `native.main` with the tier of `bbdf2e4` on the engine of `665fa9f`, so without the interpreter's typed array step. `qjs` and `qjs-ng` are the references. `ng-both` is the QuickJS-NG build of round 5, which runs at 0.994× (0.991–1.001) of today's. `m-paths-al` has the next string change, which has not landed.

## Speed phase round 7: 1.309× as a release build

**Built with the [release command](../docs/release.md), `665fa9f` runs the 84 tuning workloads at 1.309× the speed of the faster reference** (95% interval 1.299–1.313), with peak memory at 1.27×. 17 of the 84 are still slower. `f62247b` from round 6 is at 1.276× in the same session, and the phase started at 0.614×.

`plain-add` and `throw-add` lift these means. Without them, the headline is 1.242× (1.234–1.247).

| Group | Workloads | `f62247b` | `665fa9f` | Peak memory of `665fa9f` | Slower on |
|---|---:|---:|---:|---:|---:|
| `load` | 4 | 1.298× | 1.292× (1.253–1.332) | 1.47× | 0 |
| `roots` | 3 | 5.000× | 5.113× (4.946–5.198) | 1.16× | 0 |
| `control` | 1 | 1.867× | 1.913× (1.847–1.980) | 0.88× | 0 |
| `micro` | 10 | 1.404× | 1.416× (1.392–1.430) | 1.07× | 1 |
| `real` | 10 | 1.233× | 1.253× (1.229–1.263) | 1.36× | 2 |
| `memory` | 1 | 0.743× | 0.767× (0.736–0.797) | 1.69× | 1 |
| `octane` | 8 | 1.480× | 1.530× (1.514–1.569) | 1.23× | 0 |
| `app` | 3 | 1.075× | 1.160× (1.097–1.192) | 1.28× | 0 |
| `quickjs` | 15 | 1.144× | 1.165× (1.150–1.174) | 1.26× | 5 |
| `everyday` | 23 | 1.072× | 1.115× (1.103–1.121) | 1.30× | 8 |
| `code` | 6 | 1.350× | 1.377× (1.359–1.396) | 1.47× | 0 |
| All | 84 | 1.276× | 1.309× (1.299–1.313) | 1.27× | 17 |

Each step against the one before it, all as release builds:

| Step | Speed | Largest gains |
|---|---:|---|
| Constructor sites, bound calls, accessor literals, `==` as jumps and short string joins, to `dded6c9` | 1.017× (1.011–1.021) | `richards` 1.29×, `throw-spread` 1.15×, `code-fanout` 1.09× |
| Search and copying of plain arrays, `1bd5368` | 1.006× (1.002–1.012) | `array-edit` 1.14×, `sort` 1.08×, `set-algebra` 1.07× |
| Buffers of dead short strings used again, `665fa9f` | 1.003× (0.996–1.006) | `mb-string-join` 1.18×, `string-csv`, `number-text` and `regexp-log` 1.07× |

**The first two steps make `mb-string-join` slower, and the third wins it back.** It ran at 0.90× of its earlier speed after the array step and runs at 1.06× now, which is why the three land together. Against `f62247b`, no workload takes reliably over 5% longer. With 31 timings, `regexp` takes 3.6% longer (1.1% to 5.5%), and `code-edit`, `mb-string-large` and `call` are level. The buffers alone cost `mb-string-large` 6.7% and `regexp` 4.4%.

The widest gaps are `mb-bigint` at 0.34×, `mb-typed` at 0.54×, `collections` at 0.67×, `typed-matrix` at 0.76× and `churn` at 0.77×.

[Raw samples](speed-round7.json.gz) have 15 interleaved timings and three memory readings per verified pair, and a load average of 0.50 at the start. In the file, `m-numbers-al` has the engine of `f62247b`, `m-steps-al` that of `dded6c9`, `m-arrays-al` that of `1bd5368` and `m-buffers-al` that of `665fa9f`. `qjs-16` and `qjs-ng` are the references. `qjs` is a slower QuickJS from a build script that is not finished, so do not use the summary in the file, which counts it as a reference.

## Speed phase round 6: 1.282× as a release build

**Built with the [release command](../docs/release.md), `f62247b` runs the 84 tuning workloads at 1.282× the speed of the faster reference** (95% interval 1.270–1.286), with peak memory at 1.30×. 20 of the 84 are still slower. The build before it, `beb90ba` with the options and the aligned loop of `02f9b0b`, is at 1.256× in the same session, and the phase started at 0.614×.

**The other reference got faster too.** QuickJS runs 1.010× (1.006–1.018) as fast when its interpreter loop starts 16 bytes further on, so that build is now the reference next to the QuickJS-NG build of round 5. Our function order gives QuickJS nothing (1.002×, 0.998–1.009). Against the pair of round 5, `f62247b` is at 1.295× (1.284–1.301), which is the number to compare with 1.257×.

`plain-add` and `throw-add` lift these means. Without them, the headline is 1.216× (1.205–1.220).

| Group | Workloads | `beb90ba`, aligned | `f62247b` | Peak memory of `f62247b` | Slower on |
|---|---:|---:|---:|---:|---:|
| `load` | 4 | 1.284× | 1.293× (1.255–1.330) | 1.45× | 0 |
| `roots` | 3 | 5.073× | 5.082× (4.904–5.173) | 1.28× | 0 |
| `control` | 1 | 1.916× | 1.871× (1.848–1.885) | 0.88× | 0 |
| `micro` | 10 | 1.410× | 1.425× (1.393–1.439) | 1.10× | 2 |
| `real` | 10 | 1.224× | 1.227× (1.205–1.245) | 1.37× | 2 |
| `memory` | 1 | 0.731× | 0.743× (0.673–0.781) | 1.78× | 1 |
| `octane` | 8 | 1.481× | 1.500× (1.470–1.528) | 1.26× | 0 |
| `app` | 3 | 1.099× | 1.098× (1.075–1.129) | 1.25× | 0 |
| `quickjs` | 15 | 1.079× | 1.144× (1.130–1.162) | 1.33× | 6 |
| `everyday` | 23 | 1.051× | 1.072× (1.058–1.083) | 1.30× | 9 |
| `code` | 6 | 1.350× | 1.374× (1.327–1.396) | 1.44× | 0 |
| All | 84 | 1.256× | 1.282× (1.270–1.286) | 1.30× | 20 |

The step lets `delete` keep an object's shape when no site knows it, remembers integer keys of ordinary objects at the shared sites, and converts between numbers and short texts directly. It gives 1.021× (1.014–1.027) over the build before it: `mb-int-text` 1.60×, `mb-prop-shape` 1.47×, `number-text` 1.31×, `int` 1.07×. No workload takes reliably over 5% longer. The largest certain loss is `short-loop` at 2.4%.

**The options and the placement of the loop each help.** On `beb90ba`, the four LLVM options alone give 1.019× (1.014–1.026), and keeping the dispatch block in one cache line adds 1.012× (1.006–1.017). Together they give 1.032× (1.026–1.036). That settles the doubt from round 5: both parts of the gain are real.

The widest gaps are `mb-bigint` at 0.35×, `mb-typed` at 0.54×, `collections` at 0.63× and `churn` at 0.74×.

[Raw samples](speed-round6.json.gz) have 15 interleaved timings and three memory readings per verified pair, and a load average of 0.18 at the start. In the file, `m-collections-al` has the engine of `beb90ba` and `m-numbers-al` that of `f62247b`, both with the options and alignment. `m-collections-cross` has the options without the alignment, `m-collections-pgo` neither. `qjs-plain-16` and `qjs-ng` are the references, `qjs` is the QuickJS build of the earlier rounds, and `qjs-order` has the function order alone. `m-steps-al` has the next engine changes. They wait for a repeat, because `mb-string-join` took 6.3% longer.

## Speed phase round 5: 1.257× as a release build

**Built with the [release command](../docs/release.md), `bfbebec` and the four LLVM options of `d7e7d94` run the 84 tuning workloads at 1.257× the speed of the faster reference** (95% interval 1.249–1.265×), with peak memory at 1.27×. 22 of the 84 are still slower. `899826f` from round 4 is at 1.164× in the same session, and the phase started at 0.614×.

**One reference got faster.** Both references were also built with our four options and a function order of their own. That makes QuickJS-NG 1.035× (1.030–1.039×) as fast, so its new build is now the reference. QuickJS gets 1.9% slower and keeps its old build. Against the pair of the earlier rounds, the same engine is at 1.262× (1.252–1.270×), which is the number to compare with round 4's 1.175×.

`plain-add` and `throw-add` lift these means. Without them, the headline is 1.191× (1.183–1.200×).

| Group | Workloads | `899826f` | `beb90ba`, without the options | `bfbebec` with the options | Peak memory, with the options | Slower on, with the options |
|---|---:|---:|---:|---:|---:|---:|
| `load` | 4 | 1.309× | 1.300× (1.257–1.348) | 1.291× (1.269–1.339) | 1.45× | 0 |
| `roots` | 3 | 4.709× | 4.838× (4.583–4.940) | 4.993× (4.693–5.091) | 1.24× | 1 |
| `control` | 1 | 1.632× | 1.641× (1.596–1.684) | 1.880× (1.859–1.955) | 0.83× | 0 |
| `micro` | 10 | 1.295× | 1.343× (1.329–1.355) | 1.407× (1.394–1.424) | 1.07× | 2 |
| `real` | 10 | 1.159× | 1.197× (1.179–1.213) | 1.232× (1.217–1.254) | 1.34× | 2 |
| `memory` | 1 | 0.641× | 0.705× (0.670–0.745) | 0.695× (0.675–0.725) | 1.76× | 1 |
| `octane` | 8 | 1.368× | 1.396× (1.363–1.423) | 1.470× (1.427–1.499) | 1.24× | 0 |
| `app` | 3 | 1.016× | 1.086× (1.063–1.115) | 1.106× (1.091–1.135) | 1.24× | 0 |
| `quickjs` | 15 | 1.004× | 1.040× (1.030–1.051) | 1.078× (1.061–1.088) | 1.24× | 7 |
| `everyday` | 23 | 0.957× | 1.037× (1.025–1.047) | 1.058× (1.045–1.070) | 1.31× | 9 |
| `code` | 6 | 1.254× | 1.339× (1.270–1.353) | 1.344× (1.309–1.368) | 1.36× | 0 |
| All | 84 | 1.164× | 1.221× (1.213–1.225) | 1.257× (1.249–1.265) | 1.27× | 22 |

All three are release builds. Each step against the one before it:

| Step | Speed | Largest gains |
|---|---:|---|
| Named elements, empty shapes, for-in, instanceof and string reads, `899826f` to `f1a48dc` | 1.012× (1.007–1.016) | `string-case` 1.24×, `regexp-validate` 1.14×, `string-codec` 1.10× |
| Loops over literals, script names, `s[i]` in the loop and array patterns, to `bfbebec` | 1.031× (1.025–1.037) | `mb-destruct` 1.43×, `recursion-search` 1.35×, `string` 1.25× |
| Map and Set, to `beb90ba` | 1.005× (0.999–1.011) | `mb-weakmap` 1.16×, `map-cache` 1.11×, `set-algebra` 1.08× |
| The four LLVM options, on `bfbebec` | 1.035× (1.029–1.044) | `navier-stokes` 1.20×, `mb-iterate` 1.17×, `mb-loops` 1.15× |

**The options may owe part of their gain to a lucky address.** Every instruction of a script goes through one short block of machine code. In the build with the options it fits in one cache line, and in the build without them it crosses into a second. `02f9b0b` now always places it inside one line. No build with Map and Set, the options and that placement has been timed yet.

Without the options, `mb-prop-rw` takes 6.4% longer since `bfbebec`, 39.9 against 37.5 ms. With them it takes 38.1 ms. No other workload reliably loses over 5% in any step. `startup`, timed over 20 more loads of each build, is level.

The widest gaps are `mb-bigint` at 0.35×, `mb-typed` at 0.57×, `collections` at 0.63× and `churn` at 0.69×, against the older pair of references.

[Raw samples](speed-round5.json.gz) have 15 interleaved timings and three memory readings per verified pair. In the file, `m-hosts-pgo` has the engine of `899826f`, `m-reads-pgo` that of `f1a48dc`, `m-literals-pgo` that of `bfbebec` and `m-collections-pgo` that of `beb90ba`. `m-literals-cg` adds the options. `qjs` and `qjs-ng` are the references of the earlier rounds, and `qjs-ng-both` is the new build of QuickJS-NG.

## Speed phase round 4: 1.013×, then 1.175× as a release build

`7af873e` runs the 84 tuning workloads at 1.013× the speed of the faster reference (95% interval 1.008–1.016×), up from 0.939× for `15f0a8b` in the same session. It is the first ordinary build of the phase that is reliably faster than the reference. Peak memory is at 1.71× the reference's and 46 of the 84 are still slower.

**With the next step, `899826f`, a [release build](../docs/release.md) reaches 1.175× (1.167–1.179×), with peak memory at 1.25×.** 27 of the 84 are slower than the faster reference. It gives the command line two host layers in place of about 19, so each engine function copies less, and runs 1.071× (1.066–1.077×) as fast as `7af873e` in ordinary builds. `mb-prop-rw` read 5.8% slower than at `15f0a8b` in this session, so it was timed again before landing. Over 31 timings the step itself adds 1.9% to it, 38.8 against 39.6 ms, and all steps since `15f0a8b` together 7% (37.0 ms). Release builds show no loss there. No release build of `7af873e` was in this session.

`plain-add` and `throw-add` lift these means. Without them, `7af873e` is at 0.961× and the release build of `899826f` at 1.111×. The references use a profile too, but not the function order that the release command adds.

| Group | Workloads | `15f0a8b` | `7af873e` | `899826f`, release build | Peak memory, release build | Slower on, release build |
|---|---:|---:|---:|---:|---:|---:|
| `load` | 4 | 1.17× | 1.179× (1.152–1.205) | 1.327× (1.295–1.356) | 1.37× | 0 |
| `roots` | 3 | 3.33× | 3.625× (3.511–3.674) | 4.809× (4.690–4.882) | 1.23× | 1 |
| `control` | 1 | 1.92× | 1.924× (1.886–1.981) | 1.628× (1.588–1.674) | 0.84× | 0 |
| `micro` | 10 | 1.25× | 1.267× (1.255–1.282) | 1.311× (1.299–1.327) | 1.07× | 2 |
| `real` | 10 | 0.91× | 1.005× (0.992–1.020) | 1.163× (1.149–1.180) | 1.36× | 4 |
| `memory` | 1 | 0.46× | 0.492× (0.470–0.506) | 0.667× (0.629–0.691) | 1.79× | 1 |
| `octane` | 8 | 1.27× | 1.292× (1.280–1.315) | 1.371× (1.357–1.399) | 1.24× | 1 |
| `app` | 3 | 0.87× | 0.885× (0.862–0.909) | 1.037× (0.995–1.068) | 1.24× | 1 |
| `quickjs` | 15 | 0.74× | 0.862× (0.849–0.870) | 1.007× (0.993–1.016) | 1.22× | 7 |
| `everyday` | 23 | 0.71× | 0.785× (0.776–0.792) | 0.970× (0.959–0.977) | 1.28× | 10 |
| `code` | 6 | 1.05× | 1.059× (1.034–1.070) | 1.253× (1.201–1.275) | 1.26× | 0 |
| All | 84 | 0.939× | 1.013× (1.008–1.016) | 1.175× (1.167–1.179) | 1.25× | 27 |

No workload takes over 5% longer on `7af873e` than on `15f0a8b`. The slowest is `mb-prop-rw` at 0.962× (0.927–1.001×). The release build of `899826f` takes 6.9% longer on `int` than that of `15f0a8b`, 32.4 against 30.3 ms, and stays at 2.26× the faster reference. That loss came with `7af873e` or a step before it: its release build takes 32.8 ms in the repeat, and the host layers add nothing. The ordinary builds are level.

The widest gaps in that release build are `mb-bigint` at 0.34×, `mb-typed` at 0.54×, `string-case` at 0.59× and `collections` at 0.62×.

[Raw samples](speed-round4.json.gz) have 15 interleaved timings and three memory readings per verified pair, and a load average of 0.31 at the start. In the file, `m-spread` has the engine of `15f0a8b`, `m-iter` that of `6931b08`, `m-lookup` that of `ac25bd3`, `m-sorts` that of `7af873e`, and `m-hosts` that of `899826f`. `m-spread-pgo` and `m-hosts-pgo` are release builds.

## Speed phase round 3: 1.070× as a release build

**Built with the [release command](../docs/release.md), `15f0a8b` runs the 84 tuning workloads at 1.070× the speed of the faster reference** (95% interval 1.064–1.075×), with peak memory at 1.26× the reference's. 38 of the 84 are still slower. The ordinary build of the same commit reaches 0.939× (0.933–0.944×). `ab0f925` from round 1 is at 0.747× in this session.

Two workloads carry a large part of this: `plain-add` and `throw-add` run about ten times as fast as the references. Without them, the release build is at 1.013× and the ordinary build at 0.892×. The references use a profile too, but not yet the function order that the release command adds.

**The held-out set gives 0.957× (0.949–0.963×) for the same release build**, 10.6% below the tuning headline and inside the 15% limit. It was at 0.612× when the phase started. Peak memory is 1.22× the reference's, and 15 of the 28 are slower. Without the three workloads whose definitions a worker saw, it is 0.935× (0.927–0.942×), 12.6% below.

The two sets hold different groups, and that explains the gap. The held-out set has nothing from `octane`, `micro` and `roots`, where the tuning set does best. If the tuning groups counted as often as they do in the held-out set, the tuning headline would be about 0.90×. In the three groups with more than one held-out workload, the held-out ones do better: 0.93× against 0.86× in `quickjs`, 0.93× against 0.85× in `everyday` and 1.27× against 1.19× in `code`.

| Group | Workloads | `ab0f925` | `15f0a8b` | `15f0a8b`, release build | Peak memory, release build | Slower on, release build |
|---|---:|---:|---:|---:|---:|---:|
| `load` | 4 | 0.88× | 1.189× (1.152–1.216) | 1.317× (1.286–1.346) | 1.38× | 0 |
| `roots` | 3 | 2.97× | 3.416× (3.314–3.453) | 4.300× (4.190–4.373) | 1.34× | 1 |
| `control` | 1 | 1.58× | 1.887× (1.831–1.928) | 1.602× (1.589–1.637) | 0.85× | 0 |
| `micro` | 10 | 1.07× | 1.255× (1.241–1.273) | 1.298× (1.277–1.315) | 1.06× | 2 |
| `real` | 10 | 0.71× | 0.910× (0.900–0.919) | 1.036× (1.022–1.047) | 1.38× | 7 |
| `memory` | 1 | 0.45× | 0.470× (0.451–0.486) | 0.611× (0.584–0.623) | 1.67× | 1 |
| `octane` | 8 | 1.14× | 1.255× (1.232–1.273) | 1.327× (1.308–1.348) | 1.26× | 1 |
| `app` | 3 | 0.71× | 0.870× (0.844–0.882) | 0.976× (0.953–0.999) | 1.28× | 2 |
| `quickjs` | 15 | 0.57× | 0.743× (0.737–0.752) | 0.860× (0.849–0.872) | 1.23× | 9 |
| `everyday` | 23 | 0.52× | 0.707× (0.700–0.713) | 0.850× (0.844–0.858) | 1.28× | 14 |
| `code` | 6 | 0.84× | 1.031× (1.005–1.046) | 1.193× (1.167–1.209) | 1.28× | 1 |
| All | 84 | 0.747× | 0.939× (0.933–0.944) | 1.070× (1.064–1.075) | 1.26× | 38 |

The release build took over 5% longer than the ordinary one on `short-loop` (+17.8%), `crypto` (+11.1%), `mb-loops` (+8.7%) and `mb-array-rw` (+5.8%). All four stay ahead of both references. `mb-int-text` grew a little with most changes of the phase and now takes 5.8% longer in the ordinary build than at `ab0f925`.

The widest gaps in the release build are `mb-bigint` at 0.33×, `mb-string-join` at 0.34×, `string-case` at 0.53× and `object-shapes` at 0.54×.

[Raw samples](speed-round3.json.gz) have 15 interleaved timings and three memory readings per verified pair, and a load average of 0.55 at the start. In the file, `m-s10-main` has the engine of `ab0f925`, `m-regexp` that of `eaefac4`, `m-spread` that of `15f0a8b`, and `m-spread-pgo` is its release build. `963e330` was not in this session.

## Speed phase round 2: 0.904×, and 1.005× as a release build

`963e330` runs the 84 tuning workloads at 0.904× the speed of the faster reference (95% interval 0.898–0.907×), up from 0.750× for `ab0f925` in the same session. Peak memory is level at 1.68× the reference's, and 50 of the 84 are still slower.

**Built with the [release command](../docs/release.md), `1299367` reaches 1.005× (1.000–1.010×)** with peak memory at 1.25×, slower on 47. That command adds a profile and a function order. The references use a profile too, but not yet the function order. No release build of `963e330` has been timed. The held-out set has not run since the baseline.

| Group | Workloads | `ab0f925` | `1299367` | `963e330` | `1299367`, release build | Peak memory of `963e330` | Slower on |
|---|---:|---:|---:|---:|---:|---:|---:|
| `load` | 4 | 0.88× | 0.90× | 1.187× (1.141–1.196) | 1.01× | 1.73× | 2 |
| `roots` | 3 | 2.97× | 2.93× | 2.986× (2.925–3.026) | 3.86× | 1.81× | 1 |
| `control` | 1 | 1.60× | 1.89× | 1.883× (1.802–1.976) | 1.62× | 1.31× | 0 |
| `micro` | 10 | 1.07× | 1.22× | 1.236× (1.207–1.246) | 1.29× | 1.51× | 3 |
| `real` | 10 | 0.72× | 0.85× | 0.882× (0.870–0.897) | 1.00× | 1.76× | 8 |
| `memory` | 1 | 0.44× | 0.45× | 0.462× (0.440–0.477) | 0.57× | 2.10× | 1 |
| `octane` | 8 | 1.15× | 1.20× | 1.217× (1.200–1.237) | 1.28× | 1.58× | 1 |
| `app` | 3 | 0.71× | 0.77× | 0.841× (0.812–0.850) | 0.91× | 1.67× | 3 |
| `quickjs` | 15 | 0.58× | 0.66× | 0.720× (0.711–0.728) | 0.81× | 1.68× | 10 |
| `everyday` | 23 | 0.53× | 0.62× | 0.662× (0.656–0.666) | 0.78× | 1.72× | 19 |
| `code` | 6 | 0.85× | 0.98× | 1.026× (1.008–1.040) | 1.15× | 1.77× | 2 |
| All | 84 | 0.750× | 0.848× | 0.904× (0.898–0.907) | 1.005× | 1.68× | 50 |

The release build is not faster everywhere. On `1299367` it took over 5% longer than the ordinary build on `short-loop` (+17.1%), `mb-loops` (+8.8%), `crypto` (+7.8%) and `mb-array-rw` (+6.6%, with an interval that includes no change). All four stay ahead of both references.

`typed-matrix` lost 3.8% and `string` 1.1% between `1299367` and `963e330`, over 31 timings. The widest gaps in `963e330` are `mb-bigint` at 0.24×, `mb-string-join` at 0.25×, and `string-case` and `object-shapes` at 0.37×. The best results are `plain-add` at 8.05×, `throw-add` at 7.81× and `int` at 2.40×.

[Raw samples](speed-round2.json.gz) have 15 interleaved timings and three memory readings per verified pair, and a load average of 0.42 at the start. In the file, `m-s10-main` has the engine of `ab0f925`, `m-prom` that of `1299367`, `m-image` that of `963e330`, and names ending in `-pgo` are release builds. `m-next`, `m-lit` and `m-loops` are steps in between. The repeat with 31 timings is not in it.

## Speed phase round 1: 0.749× the faster reference

`ab0f925` runs the 84 tuning workloads at 0.749× the speed of the faster reference (95% interval 0.745–0.753×), up from 0.614× for `4a4e3c1` in the same session. Its peak memory is 1.68× the reference's, down from 2.65×. It is still slower on 60 of the 84.

`main` has two more changes that were timed on their own and not yet together with these: callbacks (`a61bbe7`, 1.058×) and joined loop ends (`dec209a`, 1.020×). If their gains multiply, `dec209a` is near 0.81×. That is an estimate until the next session.

| Group | Workloads | `4a4e3c1` | `cad824e` | `ab0f925` | Peak memory of `ab0f925` | Slower on |
|---|---:|---:|---:|---:|---:|---:|
| `load` | 4 | 0.77× | 0.86× | 0.910× (0.897–0.931) | 1.74× | 3 |
| `roots` | 3 | 0.54× | 2.98× | 2.958× (2.880–3.015) | 1.73× | 1 |
| `control` | 1 | 1.57× | 1.59× | 1.647× (1.510–1.704) | 1.31× | 0 |
| `micro` | 10 | 0.92× | 1.05× | 1.066× (1.054–1.080) | 1.53× | 4 |
| `real` | 10 | 0.64× | 0.66× | 0.715× (0.709–0.725) | 1.73× | 9 |
| `memory` | 1 | 0.35× | 0.37× | 0.436× (0.422–0.472) | 2.04× | 1 |
| `octane` | 8 | 0.94× | 0.94× | 1.146× (1.127–1.160) | 1.59× | 2 |
| `app` | 3 | 0.68× | 0.69× | 0.711× (0.699–0.722) | 1.68× | 3 |
| `quickjs` | 15 | 0.51× | 0.56× | 0.570× (0.562–0.577) | 1.69× | 11 |
| `everyday` | 23 | 0.44× | 0.50× | 0.526× (0.520–0.530) | 1.72× | 20 |
| `code` | 6 | 0.77× | 0.79× | 0.856× (0.841–0.867) | 1.72× | 6 |
| All | 84 | 0.614× | 0.707× | 0.749× (0.745–0.753) | 1.68× | 60 |

**Two workloads carry a large part of the first step.** `plain-add` and `throw-add` ran 12 times as fast after `cad824e`, which alone moved the headline from 0.666× to 0.707×.

The widest gaps in `ab0f925` are `array-edit` at 0.07×, `mb-array-fill` at 0.13×, `mb-bigint` at 0.17× and `mb-string-join` at 0.22×. Callbacks ran `array-edit` 3.80× and `mb-array-fill` 2.40× as fast.

[Raw samples](speed-round1.json.gz) have 15 interleaved timings and three memory readings per verified pair, and a load average of 0.33 at the start. In the file, `s4` has the engine of `cad824e`, `s10` that of `ab0f925`, `r1` that of `6cd2b72`, `cb` is `r1` with the callback change and `inc` is `r1` with joined loop ends. These engines were built with `blood build --release --lto full shell.main`, without a profile. The references use one.

## Speed phase baseline: 0.617× the faster reference

`4a4e3c1` runs the 84 tuning workloads at 0.617× the speed of the faster reference (95% interval 0.615–0.621×). Its peak memory is 2.65× the reference's as a geometric mean, and it is slower on 66 of the 84. The held-out set gives 0.612× (0.607–0.616×) and 2.66×, slower on 24 of 28.

These numbers can't be compared with the rounds below. The references are now the [fast builds](../docs/references.md#the-fast-builds-are-the-fastest-we-measured), about 1.2× as fast as the ordinary ones, and 74 of the 112 workloads are new.

| Group | Workloads | Speed vs faster reference | Peak memory | Slower on |
|---|---:|---:|---:|---:|
| `load` | 4 | 0.790× (0.765–0.805) | 2.72× | 3 |
| `roots` | 3 | 0.537× (0.519–0.551) | 2.92× | 3 |
| `control` | 1 | 1.618× (1.536–1.676) | 2.41× | 0 |
| `micro` | 10 | 0.934× (0.922–0.951) | 2.54× | 4 |
| `real` | 10 | 0.643× (0.633–0.651) | 2.65× | 10 |
| `memory` | 1 | 0.375× (0.348–0.400) | 3.05× | 1 |
| `octane` | 8 | 0.936× (0.925–0.951) | 2.33× | 4 |
| `app` | 3 | 0.678× (0.665–0.692) | 2.60× | 3 |
| `quickjs` | 15 | 0.507× (0.501–0.513) | 2.70× | 11 |
| `everyday` | 23 | 0.445× (0.441–0.450) | 2.70× | 21 |
| `code` | 6 | 0.770× (0.752–0.784) | 2.78× | 6 |

The widest gaps are `array-edit` at 0.071×, `mb-array-fill` at 0.139×, `mb-typed` and `mb-string-join` at 0.153× and `mb-bigint` at 0.161×. The best results are `int` at 1.986×, `float` at 1.861× and `crypto` at 1.832×. QuickJS is the faster reference on 75 workloads and QuickJS-NG on nine.

[Raw samples](speed-baseline.json.gz) of the tuning set have 15 interleaved timings and three memory readings per verified pair. The load average was 1.66 at the start, because the builds had just finished. No build ran during the measurement. The file also holds the first candidate builds of the phase, which ran in the same session: `07-1`, `10b-1`, `11-1`, `08-1` and `all4`. Raw held-out results stay out of the repository, so that nobody tunes on them.

Build `4a4e3c1` with `blood build --release --lto full shell.main` and the references with `tools/references.sh quickjs-fast quickjs-ng-fast`. The baseline build uses no profile-guided optimization. The references do.

## Round 27: memory accounting and realm collection cost no measurable time

`d5ccf74` ran at 1.017× `1523f9a` across ten workloads (95% interval 0.992–1.044×), so this round claims no speed gain. It landed for correctness and memory. No workload has a clear regression. `5ee2352` took 4.2% longer than `1523f9a` on the interpreter workload. With realm collection added the difference was 3.8%, inside noise. The five commits in `5ee2352` were not timed one by one.

| Median ms | Startup | Agent | Classes | Compiler | Generators | Strings | Interpreter | Peak MiB | Speed vs QuickJS |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| First | 1.07 | — | — | — | — | — | — | 10.43 | — |
| `1523f9a` | 3.22 | 119.15 | 185.08 | 166.32 | 165.06 | 142.26 | 101.26 | 31.18 | 0.860× |
| String memory, error positions, C limits (`5ee2352`) | 3.19 | 121.52 | 177.11 | 165.10 | 163.10 | 141.05 | 105.52 | 31.48 | 0.862× |
| Plus realm collection (`d5ccf74`) | 2.98 | 121.73 | 175.18 | 163.78 | 151.94 | 142.87 | 105.06 | 31.25 | 0.875× |
| QuickJS | 1.53 | 82.06 | 157.01 | 137.12 | 104.04 | 96.21 | 68.18 | 11.50 | 1.000× |
| QuickJS-NG | 1.30 | 86.76 | 180.36 | 204.44 | 98.85 | 101.67 | 75.52 | 18.26 | 0.918× |

| Median ms | Calls | Integers | Arrays |
|---|---:|---:|---:|
| First | 52.56 | 69.44 | 135.02 |
| `1523f9a` | 32.19 | 42.38 | 75.46 |
| Plus realm collection (`d5ccf74`) | 31.14 | 43.27 | 76.10 |
| QuickJS | 34.58 | 94.26 | 106.67 |

One run each of two realm scripts, peak RSS: creating and dropping 400 realms fell from 120.5 to 13.2 MiB, and holding 40 while dropping 400 fell from 126.1 to 36.4 MiB with all 40 still working.

[Raw samples](round27.json.gz) have 15 interleaved timings and three memory readings per verified pair. The load average was 0.99 at the start. Build each commit with `blood build --release --lto full shell.main`.

## Round 26: seven changes land together

Current `main` takes 7.9% less time than `eb4e282` across ten workloads (1.086×, 95% interval 1.069–1.104×), and no workload has a clear regression. The property, constructor and loop changes gave 1.048× (1.031–1.069). Merging RegExp character sets a run at a time took 7.2% less time than those changes alone on patterns compiled at run time (1.078×, 1.024–1.104). Storing native function names on first use saved another 12.8% on startup, and generators did not regress as they had in round 24. All seven landed.

| Median ms | Startup | Agent | Classes | Compiler | Generators | Strings | Peak MiB | Speed vs QuickJS |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| First | 1.04 | — | — | — | — | — | 10.44 | — |
| Round 25 selection | 3.31 | 132.36 | 173.22 | 156.28 | 174.29 | 137.13 | 31.77 | 0.874× |
| Control (`eb4e282`) | 3.55 | 143.47 | 226.91 | 181.60 | 186.83 | 142.03 | 32.84 | 0.806× |
| Properties, constructors, loops (`6eb88da`) | 3.65 | 129.44 | 182.10 | 169.58 | 170.05 | 144.60 | 32.60 | 0.845× |
| Plus RegExp sets (`e65293e`) | 3.39 | 124.28 | 186.27 | 171.36 | 162.02 | 143.34 | 32.94 | 0.860× |
| Plus native names (`1523f9a`) | 2.96 | 123.28 | 184.35 | 167.20 | 164.17 | 145.49 | 31.23 | 0.875× |
| QuickJS | 1.57 | 81.86 | 154.83 | 142.36 | 104.53 | 100.36 | 11.41 | 1.000× |
| QuickJS-NG | 1.32 | 90.30 | 182.33 | 216.82 | 98.81 | 104.82 | 18.10 | 0.913× |

| Median ms | Calls | Integers | Arrays | Interpreter | Run-time RegExp |
|---|---:|---:|---:|---:|---:|
| `eb4e282` | 32.53 | 43.31 | 75.93 | 111.67 | 513.85 |
| `6eb88da` | 32.64 | 43.08 | 77.37 | 106.54 | 493.16 |
| `e65293e` | 32.96 | 42.55 | 75.06 | 105.56 | 457.63 |
| `1523f9a` | 32.13 | 42.67 | 76.47 | 104.10 | not run |
| QuickJS | 35.56 | 94.22 | 107.39 | 72.11 | 428.94 |

The round 25 selection predates the step charges, error positions and run clocks in `eb4e282`. It ran classes 6.4% and the interpreter workload 5.8% faster than `1523f9a`, and overall the two are level (1.001×, 0.982–1.022). The cause of that gap has not been isolated. The load average was 2.50 at the start, so treat small differences with caution.

Check out each commit and build with `blood build --release --lto full shell.main`. Raw samples: [ten workloads](round26.json.gz) and [run-time patterns](round26-regexp.json.gz), each with 15 interleaved timings and three memory readings per verified pair.

## Round 25: constructors run in the main loop

Caching property stores per site, writing top-level `let` bindings without a lookup and running constructors in the interpreter loop cut class time by 16.3% and total time by 3.5% against the matched control (1.036×, 95% interval 1.020–1.061×). Cached stores alone gave 1.026× (1.004–1.052). Adding the `let` change was level with stores alone (0.994×, 0.974–1.019). Strings took 4.7% longer, inside the noise. Select all three, then recheck them on current `main`.

| Median ms | Classes | Agent | Compiler | Calls | Strings | Peak MiB | Speed vs QuickJS |
|---|---:|---:|---:|---:|---:|---:|---:|
| First | — | — | — | 52.27 | — | 10.37 | — |
| Round 24 startup build | 300.40 | 138.52 | 312.80 | 32.23 | 144.14 | 30.43 | 0.797× |
| Control (round 23 direct) | 205.52 | 138.50 | 168.30 | 33.51 | 138.16 | 31.82 | 0.954× |
| Stores | 184.62 | 134.58 | 158.96 | 33.20 | 141.65 | 31.77 | 0.978× |
| Plus `let` | 192.72 | 133.37 | 160.56 | 33.65 | 142.95 | 31.69 | 0.973× |
| Plus frames | 172.05 | 135.43 | 158.65 | 32.68 | 144.60 | 31.85 | 0.988× |
| QuickJS | 153.68 | 83.98 | 144.73 | 34.98 | 98.83 | 11.35 | 1.000× |
| QuickJS-NG | 183.50 | 90.11 | 218.07 | 41.09 | 100.21 | 18.28 | 0.887× |

The round 24 build omits round 23's changes, so most of its gap is not the cost of its own patch. Apply [stores](round25-stores.patch.gz), [`let`](round25-lets.patch.gz) and [frames](round25-frames.patch.gz) in order after the round 23 direct version and build with `blood build --release --lto full shell.main`. All builds gave the same smoke and mock task outcomes, and the changed fixtures matched QuickJS. [Raw samples](round25.json.gz) cover ten workloads with 15 interleaved timings and three memory readings per verified pair. The first executable completed five of them.

### Timer callbacks no longer retain names

`38035b9` lets a collection during a timer callback free property names and symbols. A loop that creates 1.2 million of each over 60 timer rounds peaked at 572.1 MiB on `059b091` and 12.8 MiB on `eb4e282`, the medians of three readings. QuickJS peaked at 4.0 MiB in one run. Builds were running, so its elapsed times are not a benchmark.

## Round 24: faster cold starts did not consistently improve complete programs

Deferring native function metadata saved 9.7%, 21.3% and 8.4% on startup across three code layouts. The eight-workload speed ratios against the matching controls were 1.019× (0.998–1.029), 1.033× (1.023–1.045) and 0.999× (0.988–1.015). Generators took 3.6%, 1.0% and 1.5% longer. Hold this version. It omitted round 23's changes to isolate initialization, so its 16.7% slowdown against the preceding experiment is not the cost of lazy metadata.

| Median ms, original layout | Startup | Generators | Agent | Peak MiB | Speed vs QuickJS |
|---|---:|---:|---:|---:|---:|
| First | 1.02 | — | — | 2.78 | — |
| Round 23 inline | 3.57 | 162.99 | 128.37 | 13.51 | 0.907× |
| Control | 3.18 | 297.98 | 139.51 | 13.35 | 0.763× |
| Lazy metadata | 2.87 | 308.67 | 135.67 | 13.28 | 0.777× |
| QuickJS | 1.56 | 100.03 | 83.71 | 5.17 | 1.000× |
| QuickJS-NG | 1.33 | 97.02 | 87.18 | 4.45 | 0.941× |

Build the round 23 expanded control with and without the [startup patch](round24-boot.patch.gz). For layouts 1 and 2, run [permute.py](round09-permute.py.gz) on `engine/src/interp.blood` with the corresponding seed before full LTO. All six builds agreed on the smoke, differential and five mock task outcomes. [Raw samples](round24.json.gz) include 15 interleaved timings and three memory readings per verified pair. The first executable completed four tasks.

## Round 23: direct generator steps hold up on the larger runtime

Shapes, dense array ends and direct generator steps cut elapsed time by 14.9% against the same runtime without those changes (1.175×, 95% interval 1.158–1.188×). Direct steps alone saved 43.4% on generators without the earlier compiler and class regressions. Forcing inlining took 7.1% more time on calls than control and offered no overall benefit over the direct version. Keep the direct version. The larger runtime still took 7.5% longer than the older round 22 binary overall.

| Median ms | Compiler | Generators | Classes | Calls | Peak MiB | Speed vs QuickJS |
|---|---:|---:|---:|---:|---:|---:|
| First | — | — | — | 53.39 | 10.39 | — |
| Round 22 | 148.75 | 146.20 | 194.49 | 30.76 | 26.31 | 0.897× |
| Expanded control | 282.67 | 298.86 | 277.27 | 31.32 | 32.57 | 0.710× |
| Shapes and array ends | 160.32 | 295.79 | 210.27 | 33.24 | 32.03 | 0.787× |
| Plus direct steps | 159.65 | 167.28 | 207.95 | 32.34 | 31.86 | 0.834× |
| Forced inline instead | 159.11 | 163.25 | 208.35 | 33.53 | 32.11 | 0.832× |
| QuickJS | 135.44 | 104.24 | 152.92 | 35.75 | 11.49 | 1.000× |
| QuickJS-NG | 206.67 | 99.23 | 183.15 | 39.98 | 18.09 | 0.895× |

Use `f9a40c0` with the [expanded runtime](test262-joined27.patch.gz). Apply [shapes](round23-shapes.patch.gz), [array ends](round23-ends.patch.gz) and **one** of [direct](round23-generators.patch.gz) or [inline](round23-inline.patch.gz). Build each with `blood build --release --lto full shell.main`. All four matched on smoke outcomes, differential outputs and five mock workflows. The replacement coordinator rebuilt the controls and references with identical hashes. [Raw results](round23.json.gz) include the startup load warning, 15 interleaved timings and three memory measurements per verified pair. The first executable completed only three of the eleven workloads.

## Round 22: keep the shape cache and array changes, recheck generators

On the round 19 build of `50ea8c2`, caching multiple object shapes and handling dense array ends directly saved 11.6% across 11 workloads (1.131×, 95% interval 1.110–1.157×). Compiler time fell 43.4%. Direct generator steps then saved 42.0% on generators, but took 5.4% longer on compilation and 6.3% longer on classes than the first two changes alone. Recheck the third layer on the expanded engine before accepting it. All three together saved 14.0% versus control and 19.6% versus the round 21 candidate, which includes more language features.

| Median ms | Compiler | Generators | Classes | Calls | Peak MiB | Speed vs QuickJS |
|---|---:|---:|---:|---:|---:|---:|
| First | — | — | — | 54.43 | 10.50 | — |
| Round 21 | 297.13 | 317.28 | 292.47 | 31.76 | 29.87 | 0.718× |
| Round 19 control | 266.96 | 280.26 | 263.71 | 31.26 | 26.14 | 0.768× |
| Shapes | 265.52 | 266.10 | 237.31 | 31.72 | 26.26 | 0.787× |
| Plus array ends | 151.10 | 271.22 | 193.70 | 31.53 | 26.27 | 0.869× |
| Plus generators | 159.27 | 157.17 | 205.91 | 32.47 | 26.33 | 0.894× |
| QuickJS | 147.13 | 105.48 | 160.73 | 36.79 | 11.58 | 1.000× |
| QuickJS-NG | 222.07 | 99.40 | 193.26 | 41.97 | 18.29 | 0.890× |

Apply the [shapes](round22-shapes.patch.gz), [ends](round22-ends.patch.gz) and [generators](round22-generators.patch.gz) patches in order after all three round 19 patches. Use `blood build --release --lto full shell.main` at each step. Each passed 2,053 smoke modes, matched 400 differential cases with 20 differences and one unsupported, and ran all five mock tasks. All four changed fixtures matched QuickJS. [Raw samples](round22.json.gz) include 15 timings and three memory readings per verified pair. No concurrent tests or builds. The first executable completed three programs, so it has no 11-workload mean.

## Round 21: faster calls survive the larger runtime, initialization needs another pass

In the expanded build, a single interpreter loop plus string shortcuts reduced latency by 21.8% across 14 workloads (1.278×, 95% interval 1.261–1.299×). Adding the startup changes saved 23.5% total. **Hold that second layer**: it saves 23.2% on startup but adds 8.8% on generators versus the loop alone. The combined build took 4.3% longer than round 19 on the smaller engine. Round 20 measured a different interface.

| Median ms | Startup | Call | Agent | Generator | Peak MiB | Speed vs QuickJS |
|---|---:|---:|---:|---:|---:|---:|
| First | 0.97 | 52.43 | — | — | 10.43 | — |
| Round 19 | 2.36 | 30.87 | 128.06 | 267.06 | 26.09 | 0.945× |
| Expanded control | 3.36 | 58.14 | 165.17 | 308.47 | 30.48 | 0.693× |
| Loop and strings | 3.21 | 31.30 | 132.97 | 282.70 | 30.65 | 0.885× |
| Plus startup | 2.46 | 30.50 | 134.10 | 307.58 | 29.10 | 0.906× |
| QuickJS | 1.49 | 34.98 | 85.28 | 102.97 | 11.49 | 1.000× |
| QuickJS-NG | 1.22 | 41.50 | 87.79 | 96.52 | 18.17 | 0.939× |

For the [samples](round21.json.gz), build `blood build --release --lto full shell.main` on `a0433a9` with the [control delta](round21-control.patch.gz) to reproduce the parser before the stack fix. Apply either [loop and strings](round21-loop.patch.gz) or the [combined patch](round21-combined.patch.gz) to that same control. All three passed the same 2,054 smoke modes, matched 401 differential cases with 20 differences and completed all five mock tasks. The harness verified output and took 15 interleaved measurements and three RSS readings per pair. No tests or builds ran alongside it. The first executable lacked a complete set of verified outputs.

## Round 20: reduce initialization work in fresh and reused VMs

On `0c5e916` the [startup changes](round20-startup.patch.gz) save 52.0% on fresh VMs and 37.0% on reused isolated programs (1.586×, 95% interval 1.564–1.613×). Each VM creates fewer temporary shapes and defers native function metadata. This also leaves less data to copy for each new run. For later revisions with restricted `Function.prototype` properties, materialize its `length` and `name` before installing `caller` and `arguments` to preserve key order.

| Median ms per 500 | Lookup | Invoices | Quotes | Retry | Triage | Peak MiB | Speed vs fresh |
|---|---:|---:|---:|---:|---:|---:|---:|
| Fresh | 301.74 | 332.20 | 325.08 | 312.65 | 330.08 | 10.07 | 1.000× |
| Previous reuse | 31.76 | 40.53 | 41.50 | 37.65 | 40.46 | 10.26 | 8.380× |
| New fresh | 138.45 | 163.40 | 158.26 | 147.39 | 162.15 | 9.62 | 2.084× |
| New reuse | 19.49 | 26.42 | 25.84 | 23.19 | 26.27 | 10.02 | 13.293× |

Build `bench/repeat/build.sh fresh . fresh` and `bench/repeat/build.sh current . reuse` before applying the patch. Afterward name the builds `r20-fresh` and `r20-reuse`. Run `python3 tools/reuse.py --tasks fresh=build/repeat/fresh previous=build/repeat/current newfresh=build/repeat/r20-fresh current=build/repeat/r20-reuse --out build/round20.json`. The [samples](round20.json.gz) use the same two control binaries as round 17 and verify every event in every run. No reference or first executable supports the native host. The most recent comparable update is round 17, not the CLI comparison in round 19.

## Round 19: cheaper calls and direct string reads

Select the three layers for a port to the expanded engine. On `50ea8c2` the single interpreter loop gives 1.194× the control's speed. Caching string method lookups and reading lengths directly brings it to 1.230×. A guarded flat-string `charCodeAt` shortcut brings it to 1.247× (95% interval 1.238–1.261×). That last step adds 6.9% to startup versus the intermediate build. Against control, startup is within noise and all 13 other workloads improve. Generator time remains 2.55× QuickJS's time.

| Median ms | Calls | Strings | Agent | Generator | Peak MiB | Speed vs QuickJS |
|---|---:|---:|---:|---:|---:|---:|
| First | 50.82 | — | — | — | 10.38 | — |
| Round 18 candidate | 56.92 | 237.58 | 161.45 | 338.11 | 30.56 | 0.683× |
| `50ea8c2` | 54.73 | 211.09 | 140.64 | 285.35 | 26.01 | 0.760× |
| Single loop | 29.85 | 190.69 | 131.68 | 268.19 | 25.99 | 0.908× |
| + string lookup | 29.87 | 157.42 | 126.47 | 259.18 | 26.07 | 0.934× |
| + code units | 30.08 | 127.19 | 121.36 | 258.95 | 26.02 | 0.947× |
| QuickJS | 34.44 | 94.98 | 79.76 | 101.46 | 11.54 | 1.000× |
| QuickJS-NG | 40.37 | 98.72 | 85.95 | 94.63 | 18.26 | 0.931× |

Use `blood build --release --lto full shell.main` on the control, then after applying each decompressed patch in order: [loop](round19-entry.patch.gz), [lookup](round19-strings.patch.gz), [code units](round19-units.patch.gz). All four builds matched on smoke (2,053/4/21), differential (400/20/1), inherited lookups and five mock tasks. [Raw measurements](round19.json.gz) include 15 interleaved samples after two warmups and three memory readings. The orb started at load 0.82 with no concurrent builds or tests. Peak memory is the maximum across verified tasks. Only complete sets have a 14-workload geometric mean. The first build verified seven. The 27.8% saving against round 18 includes a different engine revision and build flags. The 19.8% saving against control isolates these three changes.

## Round 18: skip unused RegExp results, hold for string regressions

Ignoring an unobserved `exec` result and remembering the property keys of named captures cut log time by 10.4%. String time rose 4.0%, and the seven-workload speed ratio against the matched control was 1.003× (95% interval 0.992–1.015×). Keep this out of main until the interpreter changes settle. The previous CLI candidate is the first layout from round 15. Rounds 16 and 17 used a native host and cannot serve as CLI baselines.

| Median ms | Property | Agent | RegExp log | Dynamic | String | Peak MiB | Speed vs QuickJS |
|---|---:|---:|---:|---:|---:|---:|---:|
| First | 97.25 | — | — | — | — | 2.79 | — |
| Round 15 | 57.68 | 169.74 | 303.39 | 728.43 | 183.55 | 25.23 | 0.593× |
| `8f5c925` | 106.28 | 158.06 | 152.82 | 537.71 | 233.94 | 30.60 | 0.598× |
| Candidate | 105.71 | 163.94 | 136.86 | 538.60 | 243.40 | 30.58 | 0.600× |
| QuickJS | 93.00 | 80.09 | 102.45 | 411.14 | 96.47 | 5.90 | 1.000× |
| QuickJS-NG | 115.47 | 87.06 | 130.41 | 477.86 | 99.90 | 5.45 | 0.902× |

Use `blood build --release shell.main` on `8f5c925` with and without the [patch](round18-captures.patch.gz). The collector must trace cached keys even after the match result dies. The focused guard checks passed. Smoke outcomes and differential results matched, and both ran all five mock tasks. [Raw measurements](round18.json.gz) include startup and cleanup. The first executable verified two programs. The starting load average was 2.63 after the builds finished. No build or test ran during timing.

## Round 17: reuse a prepared program across isolated requests

Keep `AgentProgram` and recycle the storage of completed runs. Across five native tasks on `0c5e916`, a prepared program is 5.015× as fast as a fresh VM. Recycling brings this to 8.504× (95% interval 8.086–8.884×), with 0.14 MiB more peak RSS. This saves 64.5% against the round 16 candidate, which creates fresh VMs on an older engine. The expanded runtime costs 6.6% in elapsed time and 4.71 MiB peak RSS versus the pre-Intl reuse build. This comparison includes all intervening changes, not just locale data.

| Median ms per 500 | Lookup | Invoices | Quotes | Retry | Triage | Peak MiB | Speed vs fresh |
|---|---:|---:|---:|---:|---:|---:|---:|
| Fresh | 322.23 | 347.38 | 336.16 | 326.27 | 365.08 | 10.16 | 1.000× |
| Round 16 | 97.93 | 121.96 | 116.88 | 106.33 | 119.82 | 4.70 | 3.022× |
| Prepared | 60.30 | 70.72 | 73.10 | 67.63 | 67.05 | 10.24 | 5.015× |
| Prepared + reuse | 35.00 | 41.87 | 44.30 | 38.87 | 39.95 | 10.30 | 8.504× |
| Pre-Intl fresh | 303.38 | 320.31 | 313.37 | 305.03 | 320.88 | 5.54 | 1.085× |
| Pre-Intl reuse | 32.09 | 39.15 | 42.42 | 35.50 | 38.59 | 5.59 | 9.070× |

Run `bench/repeat/build.sh fresh . fresh`, `bench/repeat/build.sh prepared . prepared` and `bench/repeat/build.sh current . reuse` on `0c5e916`. For the last two rows use `50ea8c2` with the [program port](round17-pre-intl.patch.gz) and the same `bench/repeat` directory, naming the executables `pre-fresh` and `pre-reuse`. `previous` uses the final build from round 16. The [raw report](round17.json.gz) includes the command, two warmups, 15 interleaved samples and three memory readings. Each batch checks all 500 independent event traces. The first engine, QuickJS and QuickJS-NG lack this native adapter.

## Round 16: halve fresh agent latency

Select all three changes for the port to the full engine. Building a VM creates fewer temporary strings and shapes, restores cached lookups for inherited methods, and stores native function names and lengths only when observed. The last step saved 14.3% over the preceding version. Creating an entirely fresh VM per request now takes 51.9% less time across the five tasks (2.080×, 95% interval 2.048–2.105×). Restoring the inherited lookup alone took 5.7% longer on invoices, within noise. No final workload regressed.

| Median ms per 500 | Lookup | Invoices | Quotes | Retry | Triage | Peak MiB | Speed vs fresh |
|---|---:|---:|---:|---:|---:|---:|---:|
| `27a2580` | 198.04 | 225.96 | 221.58 | 212.95 | 224.60 | 5.06 | 1.000× |
| Fewer allocations | 109.26 | 129.41 | 125.11 | 116.28 | 128.15 | 4.71 | 1.782× |
| Plus inherited reads | 105.42 | 136.73 | 123.73 | 116.56 | 126.76 | 4.66 | 1.783× |
| Plus lazy metadata | 90.45 | 113.55 | 106.45 | 100.16 | 111.25 | 4.70 | 2.080× |

Add the [host](round16-fresh.blood.gz) as `examples/agent_host/src/fresh.blood` on `27a2580`. Build `blood build --release fresh.main` at each level, applying [initialization](round16-realm-garbage.patch.gz), [lookup](round16-realm-inherited-reads.patch.gz) and [metadata](round16-lazy-native-metadata.patch.gz) cumulatively. Use the round 13 program tree's `tools/reuse.py --tasks` with the four executables as in the [raw report](round16.json.gz). All 500 traces per process must agree with each other and the expected events. First hemobyte and the reference adapters cannot run this native host. [Worker instruction counts](round16-worker.txt.gz) are separate from coordinator timings. No other builds ran during measurement.

## Round 15: cheaper entry makes the single loop competitive

Port this version to the current runtime. On `27a2580` it reduces call time 47.0%, closure time 31.1% and property time 41.8%. Across ten workloads, the three layout pairs reach 1.301×, 1.306× and 1.320× their respective controls. The first pair's 95% interval is 1.291–1.326×. The agent task's 6.6% saving on that pair is uncertain. This older branch lacks the iterator and RegExp gains on main: it takes 24.3% longer on that task than the round 14 candidate despite a 25.9% overall saving.

| Median ms | Call | Closure | Agent | Generators | Peak MiB | 10 tasks vs qjs |
|---|---:|---:|---:|---:|---:|---:|
| First | 51.99 | 90.34 | — | — | 2.87 | — |
| Round 14 candidate | 61.00 | 97.94 | 138.33 | 335.70 | 6.93 | 0.788× |
| Matched control | 56.55 | 90.03 | 184.06 | 306.66 | 7.19 | 0.818× |
| Round 9 loop | 34.81 | 62.44 | 190.52 | 305.88 | 7.15 | 0.970× |
| Cheaper entry | 29.98 | 61.99 | 171.98 | 280.89 | 7.18 | 1.064× |
| QuickJS | 35.29 | 67.23 | 81.91 | 101.69 | 4.77 | 1.000× |
| QuickJS-NG | 40.33 | 69.05 | 87.35 | 96.53 | 4.18 | 0.956× |

Rebuilt on the four-CPU coordinator. Compare only within these [samples](round15.json.gz). Build `27a2580` with `blood build --release --lto full shell.main`, with and without the [complete entry patch](round15-entry.patch.gz). Use the [same permutation script](round09-permute.py.gz) as round 9, seeds 0, 1 and 2. `original` uses the round 9 patch instead. `previous` is the release build with all three round 14 patches. All 2,078 smoke and 418 differential outcomes agreed on the matched pair. Both passed five mock tasks. The first executable verified six programs. Starting load average was 2.40. No concurrent builds.

## Round 14: hold all three interpreter changes

Keeping global lexical stores, string length and inherited string method lookups in the interpreter loop saves 30.1% on strings and 12.2% on the agent task against the matching build. Integer time rises 13.5%. The first change alone causes a 9.6% integer loss. Across ten workloads the combined candidate reaches 1.028× the control (95% interval 0.996–1.052×). Isolate string handling before trying again.

| Median ms | Agent | String | Integer | Float | Call | Peak MiB | 10 tasks vs qjs |
|---|---:|---:|---:|---:|---:|---:|---:|
| First | — | — | 57.44 | 52.13 | 43.03 | 10.52 | — |
| Round 12 | 127.52 | 162.79 | 38.51 | 46.98 | 47.94 | 25.15 | 1.074× |
| `b325f8c` | 117.35 | 167.29 | 38.57 | 45.56 | 47.52 | 25.65 | 1.096× |
| Global stores | 112.02 | 166.81 | 42.26 | 45.87 | 47.36 | 25.53 | 1.066× |
| Plus length | 108.03 | 148.40 | 42.99 | 51.59 | 47.52 | 25.60 | 1.076× |
| Plus methods | 103.05 | 116.91 | 43.76 | 44.39 | 47.64 | 25.53 | 1.127× |
| QuickJS | 66.86 | 83.80 | 88.35 | 104.94 | 29.66 | 11.53 | 1.000× |
| QuickJS-NG | 70.80 | 86.20 | 83.45 | 87.33 | 32.72 | 18.16 | 0.960× |

Build `b325f8c` in release mode before changes and after applying each patch cumulatively: [stores](round14-1-global-let.patch.gz), [length](round14-2-string-length.patch.gz), [methods](round14-3-string-methods.patch.gz). `previous` in the [raw report](round14.json.gz) uses the combined round 12 patch on `27a2580`. Round 13 used a different host. The initial build verified seven tasks. The starting load average was 1.01 after the guard run. No concurrent builds. All candidate shells retained every common differential outcome and passed the five mock tasks.

## Round 13: reuse storage across independent native tasks

Recycling storage wins. Port that version to current main before including it in the public API. The fresh control compiles, installs the native tools and builds a realm every time. Both alternatives save an untouched starting VM. Reusing the allocations from a completed run saves another 34.1% versus a new clone. Each run starts with fresh guest and host state. Every host compares all 500 traces in each batch, then the harness checks the full trace against the task contract.

| Median ms per 500 | Lookup | Invoices | Quotes | Retry | Triage | Peak MiB | Speed vs fresh |
|---|---:|---:|---:|---:|---:|---:|---:|
| Fresh | 146.56 | 173.68 | 171.51 | 161.73 | 176.80 | 4.98 | 1.000× |
| Prepared | 28.05 | 34.90 | 36.34 | 33.10 | 34.19 | 4.98 | 4.992× |
| Clone | 27.91 | 34.93 | 36.03 | 31.96 | 33.78 | 4.90 | 5.052× |
| Reuse | 17.49 | 23.28 | 23.65 | 20.75 | 23.62 | 4.94 | 7.664× |

The 95% interval for reuse was 7.294–8.053×. This measures native task batches on `77d0430`, not startup or a speedup against a reference shell. The first engine and reference adapters cannot run this host. In separate copies of `77d0430`, apply the [program patch](round13-program.patch.gz) for `fresh` and `prepared`, or the [image patch](round13-image.patch.gz) for `clone` and `reuse`. Build each with `bench/repeat/build.sh NAME . NAME`, replacing both occurrences of NAME with its variant. From the program copy run `python3 tools/reuse.py --tasks fresh=PATH prepared=PATH clone=PATH reuse=PATH` with the absolute paths to those four `build/repeat/` binaries. [Raw measurements](round13.json.gz) include the hashes and command. No other builds ran during measurement.

## Round 12: bypass repeated calls for unmodified RegExp objects

Keep the direct path and the compilation limits. The seven-workload geometric mean improved 1.173× (95% interval 1.102–1.208×) against round 11. The branches check the receiver, prototype, relevant getters and methods each time. A custom `exec` or other observable change still runs the general algorithm. Log rewriting took 48.3% less time. Dynamic patterns took 20.5% less time, though charging the expanded pattern cost 15.6% compared with the direct path without limits. Dynamic peak RSS was 7.41 MiB versus 7.26 in round 11.

| Median ms | Property | Agent | Cleanup | Log | Dynamic | String | Peak MiB | 7 tasks vs qjs |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `27a2580` | 76.41 | 130.41 | 195.08 | 225.62 | 629.41 | 147.73 | 25.15 | 0.525× |
| Round 11 | 64.01 | 101.20 | 144.31 | 174.60 | 518.13 | 165.13 | 25.20 | 0.612× |
| Fixed keys | 65.82 | 115.97 | 151.53 | 168.89 | 515.88 | 164.08 | 25.09 | 0.603× |
| Limits alone | 64.90 | 123.69 | 228.06 | 250.21 | 580.79 | 158.24 | 25.17 | 0.527× |
| Keys and direct | 64.21 | 103.02 | 128.50 | 98.53 | 356.43 | 161.14 | 25.20 | 0.717× |
| Keys, direct and limits | 64.42 | 101.71 | 143.91 | 90.30 | 411.97 | 136.19 | 25.15 | 0.718× |
| QuickJS | 68.66 | 54.34 | 79.38 | 78.67 | 321.02 | 71.35 | 5.99 | 1.000× |
| QuickJS-NG | 85.19 | 55.41 | 94.15 | 98.60 | 383.05 | 85.95 | 5.48 | 0.899× |

The [raw samples](round12.json.gz) include startup and the exact command. Release patches against `27a2580`: [limits](round12-budget.patch.gz), [keys and direct](round12-direct.patch.gz), [all three](round12-combined.patch.gz). These isolate RegExp work and do not include round 11's iterator and name changes. Against [fixed keys alone](round10-keys.patch.gz) the direct path without limits saved 41.7% on logs and 30.9% on dynamic patterns. Limits alone were level with the unmodified control overall. The first build verified only startup and property. No concurrent builds; starting load average 0.47.

## Round 11: remember iterator methods and skip a built-in call

Keep the eight-slot caches for `Symbol.iterator`, `next` and `return`, and call the built-in array iterator directly when the nesting limit allows. One slot was not enough: it raised the mixed-loop instruction count by 6.5% on the lead's orb. On the coordinator the combined change cut mixed-loop time by 18.1%, agent time by 10.6% and generator time by 10.0% over round 10. Cleanup took 5.7% longer, within noise. The paired speedup was 1.077× (95% interval 1.042–1.115×).

| Median ms | Mixed | Agent | Generators | JSON | Cleanup | Peak MiB | 7 tasks vs qjs |
|---|---:|---:|---:|---:|---:|---:|---:|
| `27a2580` | 25.69 | 156.04 | 217.09 | 173.45 | 211.27 | 25.04 | 0.527× |
| Previous | 25.65 | 141.46 | 217.19 | 171.02 | 167.14 | 25.07 | 0.554× |
| Iterators alone | 20.90 | 142.43 | 187.98 | 172.75 | 189.79 | 25.71 | 0.572× |
| Combined | 21.02 | 126.49 | 195.45 | 147.78 | 176.72 | 25.19 | 0.597× |
| QuickJS | 10.87 | 69.21 | 69.66 | 141.99 | 97.24 | 10.44 | 1.000× |
| QuickJS-NG | 11.47 | 70.31 | 72.44 | 168.55 | 107.12 | 12.01 | 0.918× |

Use the [recorded command](round11.json.gz) with release builds of `27a2580`, the [round 10 engine](round10-both.patch.gz), the [iterator delta](round11-open.patch.gz) alone and the [combined engine](round11-both.patch.gz), each patch relative to `27a2580`. The first executable passed only property (76.17 ms). No builds ran during measurement. Initial load average was 1.50.

## Round 10: reclaim transient names and cache fixed RegExp keys

Keep both. On an eight-stage program that creates and discards property names and symbols, tracing live names cut process peak memory 89.6% and time 17.8% against matched main. All 500 retained objects still passed every check. Reusing fixed keys avoided interning the same names on each match. The combined speedup across eight tasks was 1.054× (1.039–1.147×). JSON and agent medians rose 20.8% and 11.3% with wide intervals. The same binaries in round 11 showed no repeatable loss on either task. Against the unmerged LTO build of round 9, the speed ratio was 0.977× (0.927–1.023×).

| Median ms | Churn | Cleanup | RegExp log | Agent | JSON | Peak MiB | 8 tasks vs qjs |
|---|---:|---:|---:|---:|---:|---:|---:|
| Previous candidate | 1264.96 | 193.60 | 226.11 | 141.69 | 124.87 | 240.70 | 0.592× |
| Round 8 build | 1237.90 | 222.05 | 238.97 | 153.82 | 159.10 | 232.91 | 0.529× |
| `27a2580` | 1301.68 | 235.82 | 233.10 | 123.60 | 139.93 | 240.44 | 0.549× |
| Keys | 1361.44 | 177.19 | 168.86 | 132.88 | 161.05 | 242.29 | 0.569× |
| Names | 1038.65 | 199.42 | 245.24 | 142.43 | 164.91 | 25.74 | 0.549× |
| Combined | 1069.80 | 174.60 | 180.45 | 137.60 | 169.10 | 25.04 | 0.579× |
| QuickJS | 465.32 | 78.62 | 77.39 | 66.23 | 127.21 | 10.44 | 1.000× |
| QuickJS-NG | 521.93 | 104.89 | 93.92 | 65.15 | 149.40 | 11.91 | 0.894× |

The [recorded command](round10.json.gz) uses nine timed runs, two warmups and three memory samples. Apply the [keys](round10-keys.patch.gz), [names](round10-names.patch.gz) or [combined](round10-both.patch.gz) patch to `27a2580` and build with `blood build --release shell.main`. Initial load was 0.81. No builds ran concurrently. The first executable passed only startup and property. The adapted host also passed startup and collections but failed churn, property and cleanup.

## Round 9: keep JavaScript calls inside one interpreter loop

Hold this candidate. On `27a2580` it cut recursive call time 42.9% and closure time 31.8%. The ten-workload speedup was 1.180× (95% interval 1.122–1.200×). But entering the larger interpreter for small amounts of guest work can cost more than the saved calls. Agent time rose 3.1% on this pair and 1.2–3.3% across four layouts of the earlier base. Investigate entry costs before replacing the loop.

| Median ms | Call | Closure | Property | Agent | Peak MiB | 10 tasks vs qjs |
|---|---:|---:|---:|---:|---:|---:|
| Round 8 build | 45.39 | 74.46 | 76.99 | 148.76 | 6.96 | 0.863× |
| Matched control | 44.03 | 72.47 | 75.88 | 131.54 | 7.20 | 0.887× |
| Single loop | 25.12 | 49.46 | 50.18 | 135.59 | 7.20 | 1.047× |
| QuickJS | 29.44 | 56.19 | 84.37 | 61.84 | 4.68 | 1.000× |
| QuickJS-NG | 31.97 | 56.67 | 85.28 | 65.71 | 4.14 | 0.981× |

Use `blood build --release --lto full shell.main` with and without the [candidate](round09-27a2580.patch.gz) and the [recorded command](round09.json.gz). For `base0`–`base3` and `loop0`–`loop3`, use `bb0d108` and its [patch](round09-bb0d108.patch.gz). Run the [permutation script](round09-permute.py.gz) on `engine/src/interp.blood` before building each pair, passing the same file for input and output and the suffix as seed. Zero retains source order. Integer time varied from a 25% reduction to a 13% increase. The first executable passed only six workloads. No builds ran during measurement.

## Round 8: step built-in iterators without a temporary object

Keep `2b15287`. The VM checks the cached `next` function, so replacements and user iterators still run JavaScript. Skipping invisible result objects cut the agent median 27.9% and its p95 from 212.35 to 165.46 ms. Throughput rose from 494 to 686 tickets/s. The property control took 3.2% longer, within noise. The six-task geometric speedup over round 7 was 1.196× (95% interval 1.158–1.242×).

| Median ms | Property | Agent | Collections | Generators | Async | Cleanup | Peak MiB | vs qjs |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Previous `6b0d6c6` | 76.89 | 202.29 | 153.81 | 265.87 | 109.22 | 255.15 | 29.30 | 0.475× |
| Direct steps | 79.36 | 145.75 | 109.78 | 214.80 | 96.18 | 231.21 | 25.05 | 0.568× |
| QuickJS | 84.55 | 65.54 | 50.24 | 70.28 | 111.36 | 93.70 | 10.43 | 1.000× |
| QuickJS-NG | 85.56 | 69.56 | 61.27 | 72.09 | 96.42 | 108.97 | 12.05 | 0.951× |

Use the [recorded command](round08.json.gz) with ordinary release builds. `previous` and `current` use `6b0d6c6` before and after the [direct step patch](round08-step.patch.gz). Repeating that comparison on `bb0d108` (`control` and `candidate`) gave 1.180× (1.129–1.218×). No builds ran during the measurements. Initial load average was 1.95. The first engine passed only property (72.74 ms), and the adapted host failed two workloads. The final integration on `92f7b50` also includes intervening language changes. All smoke outcomes were unchanged and the new observable `next` case matches QuickJS.

## Round 7: compile character sets and reuse RegExp literals

Keep both changes. Matching a literal now shares an immutable program, while `lastIndex` and other mutable state belong to each object. Constructors that receive new pattern text still benefit from merging ordered ranges and filling bitmaps directly. On `c900296`, compilation alone improved the nine-workload geometric mean by 1.241×, sharing alone by 1.242×, and both by 1.348×. Sharing alone made dynamic patterns 3.8% slower, within noise.

| Median ms | Cleanup | Log | Dynamic | Agent | Peak MiB | 9 tasks vs qjs |
|---|---:|---:|---:|---:|---:|---:|
| Previous round build | 725.92 | 611.87 | 1221.62 | 211.01 | 24.93 | 0.472× |
| Matched `cc17170` | 737.40 | 620.07 | 1245.16 | 218.94 | 25.16 | 0.452× |
| Both `6b0d6c6` | 270.25 | 270.79 | 613.19 | 205.53 | 25.09 | 0.604× |
| QuickJS | 97.01 | 79.70 | 344.32 | 68.23 | 5.96 | 1.000× |
| QuickJS-NG | 115.99 | 103.06 | 353.65 | 70.18 | 5.36 | 0.924× |

The combined port ran 1.336× as fast as `cc17170` (95% interval 1.273–1.383×), with cleanup p95 falling from 800.90 to 342.76 ms. Against the previous round build, startup rose 10.6% and the compiler workload 15.3%. The corresponding changes against the matched control were +1.8% and −1.5%, neither conclusive. All five mock tasks and all smoke and differential classifications were unchanged. The guard suite passed 427 tests.

The [raw run](round07.json.gz) records the command, samples and limits. Use the `9256ad1` harness and ordinary release builds. `control`, `compiler`, `literal` and `both` are `c900296` with neither, [compilation](round07-compile.patch.gz), [sharing](round07-literals.patch.gz) or both. `previous` is round 6's `current`. `accepted` and `current` are `cc17170` without and with both changes. The initial load average was 1.56 after correctness checks, with no concurrent builds. The first engine verified only startup, integer and property. The adapted host failed four output or execution checks and has no cross-host speedup.

## Round 6: integer checks and loop literals

Test integer pairs once in bit operations, then keep loop literals in registers when space permits. On `9bb9556` the first change alone was inconclusive, 1.012× (0.962–1.039×), with a 5.3% longer float median. Together the changes ran 1.061× as fast as the unmodified release (1.004–1.112×). Integer p95 fell from 65.16 to 50.77 ms. Short loops took 0.1% longer and the compiler workload took 1.4% longer, both within noise. Keep the combination. Each build preserved the same 366 differential observations, 2,078 smoke classifications and five agent outcomes.

| Median ms | Integer | Float | Short loop | Agent | Peak MiB | 12 tasks vs qjs |
|---|---:|---:|---:|---:|---:|---:|
| First `87adcad` | 56.95 | 51.55 | 85.13 | — | 10.43 | — |
| Previous `9bb9556` | 57.76 | 53.75 | 85.19 | 204.92 | 11.98 | 0.803× |
| Integer checks | 50.13 | 56.61 | 87.85 | 205.22 | 12.01 | 0.812× |
| Both | 38.23 | 46.64 | 85.29 | 190.84 | 12.03 | 0.852× |
| QuickJS | 87.95 | 104.28 | 118.51 | 56.55 | 11.48 | 1.000× |
| QuickJS-NG | 83.01 | 87.64 | 117.53 | 66.28 | 18.25 | 0.948× |

Reproduce the [interleaved run](round06.json.gz) with the harness at `41b2603`. On `9bb9556`, build `previous`, apply [integer checks](round06-bits.patch.gz) for `mainbits`, then [loop literals](round06-main-literals.patch.gz) for `current`. The three `--lto full` builds instead use `a837705` with the [outside shortcut](round05-outside.patch.gz) for `control`, the same integer checks for `bits` and the [original loop change](round06-literals.patch.gz) for `both`. That comparison also favored the combination, 1.070× (1.035–1.106×). Starting load 1.49, no concurrent builds. The extra short-loop control changes the workload mix from round 5. The first engine and the adapted host each lack three verified results.

## Round 5: append outside the hot loop

Accepted `9bb9556` against `8684923`. Plain dense arrays can use space they already own. The slow path checks prototype changes and grows the array. Keeping the shortcut outside `window` avoided increasing the number of spilled registers for other instructions. The ordinary release gained 1.073× across 11 workloads (95% interval 1.038–1.114×). Array p95 dropped from 157.37 to 97.14 ms. Property and cleanup took 1.2% and 1.4% longer, both within noise. The 385 guarded tests passed, all 359 differential observations and 2,078 smoke classifications stayed the same, and all five mock tasks passed.

| Median ms | Array | Property | Agent | Cleanup | Peak MiB | 11 tasks vs qjs |
|---|---:|---:|---:|---:|---:|---:|
| First `87adcad` | 116.53 | 77.94 | — | — | 10.43 | — |
| Previous `8684923` | 145.32 | 78.42 | 227.90 | 734.49 | 12.02 | 0.729× |
| Accepted `9bb9556` | 76.31 | 79.33 | 216.02 | 744.77 | 12.14 | 0.782× |
| QuickJS | 93.84 | 86.70 | 68.31 | 104.94 | 11.48 | 1.000× |
| QuickJS-NG | 102.68 | 92.78 | 72.49 | 114.08 | 18.24 | 0.952× |

The [raw report](round05.json.gz) also compares three full-LTO builds based on `a837705`: `control`, `inside` with the round 3 patch and `outside` with the [new patch](round05-outside.patch.gz). The array medians were 125.60, 61.01 and 77.03 ms. The earlier 5.9% property loss with `inside` shrank to an inconclusive 1.7%. The larger loop frame and sensitivity to code placement make that version a less predictable choice. `outside` cut array time on both source revisions. Only count verified outputs: the first build lacks three application workloads and the adapted host failed three checks. Starting load average 1.42 after builds, no concurrent builds.

## Round 4: prepare a script once per VM

Preparing the same input once removes repeated copies, parsing and compilation. This is an opt-in embedding operation. It does not speed up arbitrary new scripts. In prepared mode hemobyte ran 1.065× as fast as prepared QuickJS across the two inputs (95% interval 1.000–1.171×). Small scripts took 20.5% less time, large scripts 11.1% more. Ordinary evaluation on the changed build vs its unmodified control was inconclusive (1.105×, 0.998–1.222×).

| Engine | Eval small / large ms | Eval peak MiB | Prepared small / large ms | Prepared peak MiB |
|---|---:|---:|---:|---:|
| First `87adcad` | 101.28 / 173.01 | 132.92 | — | — |
| Previous `a837705` | 98.16 / 117.08 | 9.96 | — | — |
| Control `f09daeb` | 109.89 / 118.79 | 9.28 | — | — |
| Control + [prepared script patch](round04-prepared.patch.gz) | 90.57 / 118.08 | 9.25 | 3.61 / 3.81 | 6.26 |
| QuickJS | 76.98 / 183.38 | 4.57 | 4.54 / 3.43 | 3.02 |
| QuickJS-NG | 69.73 / 101.39 | 4.71 | 4.49 / 2.66 | 3.27 |

The [raw report](round04.json.gz) interleaves both modes. Its automatic speedup column uses unprepared QuickJS, so use the prepared QuickJS row instead for cross-engine prepared comparisons. Follow [the host build instructions](../docs/benchmark.md) for each revision. The small input runs 20,000 times. The 128 large runs use the same code with a 1 MiB comment. Both check return values, throws, global state and a previously defined closure. Load average was 1.48 after builds; no build ran during measurement.

## Round 3: fast appends, slower property access

Hold the [append candidate](round03-append.patch.gz). On `a837705`, with full LTO on both builds, the guarded plain-array shortcut cut array time by 53.7% (p95 131.13 → 63.66 ms). Property time rose 5.9% and its interval excluded parity. The overall speedup was 1.102× (95% interval 1.066–1.144×). Compare another code layout before accepting it. The 325 release tests passed, the same 327 differential outcomes and outputs were observed with and without the change, all five mock tasks passed, and no smoke outcome changed.

| Median ms | Array | Property | Compiler | Agent | Cleanup | Peak MiB | 11 tasks vs qjs |
|---|---:|---:|---:|---:|---:|---:|---:|
| First `87adcad` | 113.20 | 74.99 | — | — | — | 10.37 | — |
| Previous `a837705` | 129.29 | 78.44 | 173.60 | 207.02 | 653.34 | 12.58 | 0.748× |
| Same + full LTO | 124.36 | 73.63 | 181.23 | 181.37 | 585.86 | 12.79 | 0.768× |
| Append + full LTO | 57.54 | 78.00 | 178.10 | 175.01 | 593.50 | 12.85 | 0.846× |
| QuickJS | 92.21 | 84.98 | 103.16 | 65.31 | 97.35 | 11.53 | 1.000× |
| QuickJS-NG | 96.20 | 90.12 | 155.32 | 70.54 | 112.32 | 18.27 | 0.944× |

Use the [recorded command](round03.json.gz) with the harness at `aeb27ac`. Build `shell.main` in each extracted tree with `blood build --release`, adding `--lto full` to the two labelled variants. The first revision lacks required language features. Only the eight original tasks are comparable to the first engine (first 1.191×, candidate 1.207× QuickJS). The three added application programs change the overall picture: the candidate runs them at just 0.329× QuickJS. A worker's Callgrind profile attributes 65% of cleanup instructions to RegExp compilation. Compare shared literal matchers with a cheaper compiler next. The coordinator load average was 0.70 at start after building, with no concurrent build.

## Round 2: reclaiming scripts and temporary roots

Accepted `a837705` over `4e9ee40`. The VM now retains a script only while a live function or frame can reach it, and discards temporary operands on a throw. Repeated evaluation took 24.8% less wall time across the two workloads (speedup 1.329×, 95% interval 1.305–1.407×). A getter throwing during spread no longer pinned hundreds of thousands of temporary objects. All 258 differential observations were unchanged, as were all 2,078 smoke outcomes and all five agent traces.

| Engine | 20k small evals, ms | 128 large evals, ms | Reuse peak MiB | Throwing spread, ms | Spread peak MiB | Addition without throws, ms |
|---|---:|---:|---:|---:|---:|---:|
| First `87adcad` | 99.93 | 177.49 | 132.9 | 278.64 | 160.4 | Unsupported |
| Previous `4e9ee40` | 114.76 | 181.64 | 134.9 | 287.22 | 162.4 | 418.55 |
| `a837705` | 98.77 | 119.40 | 10.0 | 151.46 | 5.5 | 401.12 |
| QuickJS | 78.28 | 185.00 | 4.5 | 122.33 | 4.1 | 188.67 |
| QuickJS-NG | 70.97 | 100.35 | 4.8 | 260.19 | 3.2 | 171.85 |

The [reuse run](round02-reuse.json.gz) uses 15 interleaved trials and fresh copies of a short script, with a 1 MiB comment in the large version. See [build commands](../docs/benchmark.md#reuse-one-context-across-evaluations). The [exception and interpreter run](round02-roots.json.gz) uses 12 trials, plus three memory runs and two warmups in both sets. The five interpreter controls together were unchanged (0.930× to 0.931× QuickJS). Calls took 1.7% longer and arrays 3.0% longer, both within noise. Next: bypass ordinary array prototype searches only when a guard proves they are unnecessary.

Use the harness at `0c24d78` and each report's command. `previous` and `current` are the revisions above; `code` is `4e9ee40` plus [code reclamation only](round02-code.patch.gz). All used `--release`. **Exclude `first` on `throw-add` and any averages containing it**: the original script counted a TypeError from missing `repeat` as the expected throw. The getter in `throw-spread` did execute. Subsequent scripts check the thrown value too.

## Round 1: sliding calls win, floating-point arithmetic regresses

Two Opus interpreter loops competed on `7f7bb72`. Both stayed inside the interpreter for ordinary calls. The sliding window also handled object receivers in the loop. It cut call time by 34.3% versus full LTO alone, but took 14.2% longer on floats and 4.4% longer on integers. The fixed window regressed 17.8% on floats. Neither change landed. Next: reduce register pressure and retest on the expanded language implementation.

| Median ms | Call | Closure | Property | Float | Array | Max MiB | Eight-task speed vs qjs |
|---|---:|---:|---:|---:|---:|---:|---:|
| First (`87adcad`) | 43.02 | 70.30 | 72.89 | 54.40 | 115.57 | 10.46 | 1.191× |
| Base (`7f7bb72`) | 41.87 | 71.09 | 75.20 | 54.30 | 116.27 | 10.55 | 1.167× |
| Base + full LTO | 38.53 | 69.07 | 70.35 | 52.19 | 105.12 | 10.47 | 1.238× |
| Fixed + full LTO | 29.69 | 45.62 | 66.18 | 61.45 | 106.99 | 10.50 | 1.313× |
| Sliding + full LTO | 25.30 | 50.80 | 51.56 | 59.60 | 99.12 | 10.44 | 1.389× |
| Expanded engine (`d03bd46`) | 44.55 | 73.18 | 77.46 | 54.95 | 119.69 | 12.46 | 1.091× |
| QuickJS | 29.56 | 56.16 | 82.55 | 104.73 | 91.84 | 11.52 | 1.000× |
| QuickJS-NG | 31.21 | 55.38 | 87.62 | 89.27 | 99.98 | 18.25 | 1.017× |

[Raw measurements](round01.json.gz) include startup, integer and loop, all 15 interleaved timings, p95, throughput, three RSS samples per pair, uncertainty and exact commands. The sliding loop had a 1.082–1.170× interval across all eight workloads against the full-LTO control. Its float interval crossed parity, but the separate worker profile found more instructions on that path. The load average was 0.86 at start; no concurrent build. The expanded engine paid a separate startup cost, 1.49 vs 0.96 ms for the first revision.

Use `git archive` to unpack each revision separately. Build `shell.main` with `blood build --release`, adding `--lto full` only to the three labelled rows. For `fixed` or `slide`, apply the [fixed](round01-call.patch.gz) or [sliding](round01-single-loop.patch.gz) patch to an independent `7f7bb72` tree with `gzip -dc FILE | git apply -`. Use the binary names in `command` in the raw report. `native6b` is `d03bd46`. Both candidates passed 150 release tests and matched 516 of 517 core comparisons; both inherited a mapped arguments bug since fixed on main. The old base also failed the constructor register test.

## 87adcad: first executable, 2026-12-24

Across these eight verified workloads, hemobyte ran at 1.172× QuickJS's speed (interval 1.109–1.214×), or 1.126× excluding startup. QuickJS-NG ran at 1.001× including startup. These programs exercise the core interpreter, not the full JavaScript language. No previous hemobyte baseline exists.

| Median ms | hemobyte | QuickJS | QuickJS-NG |
|---|---:|---:|---:|
| Startup | 1.06 | 1.64 | 1.38 |
| Loop | 60.43 | 102.26 | 111.00 |
| Integer | 57.83 | 88.89 | 83.97 |
| Float | 55.88 | 108.34 | 91.51 |
| Call | 45.16 | 30.22 | 33.42 |
| Closure | 71.75 | 58.89 | 59.62 |
| Property | 78.72 | 85.31 | 91.68 |
| Array | 123.11 | 94.18 | 106.45 |
| Peak RSS range, MiB | 2.8–10.4 | 3.9–11.6 | 3.1–18.3 |

The [raw samples and exact command](87adcad.json.gz) use the same method as below, adding `--engine hemobyte=build/hemobyte-87adcad` and replacing `json` and `interpreter` with `closure` and `property` before `array`. Build with `blood build --release shell.main -o build/hemobyte-87adcad`. Starting load average was 0.64 and variability was high. The property interval crosses parity. Prioritize call overhead, then array writes.

## 0782971: reference baseline, 2026-12-24

No hemobyte executable existed yet. The [raw report](0782971.json.gz) includes the machine, engine hashes, workloads, command, rejected samples, wall and CPU times, p95, throughput and uncertainty intervals. [Build metadata](references.json) pins the binaries. See [method](../docs/benchmark.md) and [reference builds](../docs/references.md).

Median elapsed milliseconds per process / peak RSS in KiB. The harness checked every result, warmed up twice, then collected 15 interleaved timings and three independent memory readings per pair on the coordinator orb.

| Workload | QuickJS | QuickJS-NG |
|---|---:|---:|
| Startup | 1.47 / 4052 | 1.25 / 3252 |
| Loop | 95.98 / 4000 | 103.97 / 3264 |
| Integer | 86.57 / 4136 | 81.22 / 3324 |
| Float | 103.96 / 4028 | 90.49 / 3276 |
| Call | 29.74 / 4068 | 32.81 / 3304 |
| Array | 93.34 / 11864 | 102.19 / 18584 |
| JSON | 137.41 / 10616 | 172.92 / 10256 |
| Interpreter | 56.07 / 4348 | 62.63 / 3552 |

QuickJS-NG ran at 0.970× QuickJS's speed across these eight tasks (geometric mean, interval 0.921–0.988×).

```sh
tools/references.sh
python3 tools/benchmark.py run --engine 'qjs=build/qjs --script' \
  --engine 'qjs-ng=build/qjs-ng --script' \
  --workload startup --workload loop --workload int --workload float --workload call \
  --workload array --workload json --workload interpreter --out build/phase1.json
```
