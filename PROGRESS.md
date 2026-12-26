# hemobyte coordination

## Speed phase

Started 2026-12-24 23:16 UTC from `4a4e3c1`. **It has no end time.** [Speed phase](docs/speed.md) has the target and the gate, and the [experiment log](results/experiments.md) has every idea tried. The coordinator is `T-01a2aa57-07c7-76a4-bcdc-f3497a1f94ff`. Everyone runs Claude Opus 5.6 at xhigh effort. The suite is frozen with 84 tuning and 28 held-out workloads.

The [checkpoint after ten hours](results/README.md) puts the interpreter, `shell.main` at `602855e`, at 1.415× the faster reference and the native tier, `native.main`, at 2.234×. The held-out set gives 1.204× and 1.742×. The phase started at 0.614× and 0.612×. `shell.main` stays the standard build. One held-out workload still takes 11% longer in the native tier, and the native tier's peak memory is at 1.52×, over the limit of 1.5×.

**Since 14:28 UTC agents come first**: code that a model writes has to work the first time, and features count more than speed. [Speed phase](docs/speed.md#agents-come-first) has the goal. The [fourth code mode round](results/README.md) runs the agents' scripts at 1.74× the faster reference through the C library and at 1.89× through the Blood API. One script, `search`, is level with the reference in a release build of the C library. The [first-try benchmark](docs/first-try.md) runs 300 scripts that a model wrote: hemobyte gets 299 right, QuickJS 275.

**Blood 0.0.23 is the toolchain since 2026-12-26**, for its fix of triangular pair loops that 0.0.22 compiled wrongly. Against 0.0.22 on the same source it [loses no test and no speed](results/README.md): 1.002× on the 84 tuning programs in both shells, 0.996× and 1.005× on the 12 code mode scripts through the C library and the Blood API, and no program over 3.6% slower. Its build cache lives in `~/.cache/blood/v1/ws/` and is not evicted until 0.0.24, so delete it there to free disk space. The engine tests compile in more than 4 GiB, so on a 4 GiB orb run them one package at a time with swap.

| # | Thread | Assignment |
|---|---|---|
| 01 | `T-01a2aa62-b7fd-77b5-b633-8a32d46ba0ec` | Benchmark machine, and the first-try benchmark for the npm package |
| 09 | `T-01a2aa66-0705-7275-bcf5-8af22903b53d` | A checkpoint of every run, marks for tools that only read, hooks around tool calls |
| 08 | `T-01a2aa65-effd-7689-8fd3-daefe0e76ab0` | Errors with a kind, a place and suggestions |
| 11 | `T-01a2aa66-2cc5-7758-a9bc-444f5f81a047` | Saving a paused VM in the npm package |
| 10a | `T-01a2aa66-1451-7326-ba84-752089ea45b7` | Sessions that keep their variables |
| 05a | `T-01a2aa65-bf8e-71ae-8b27-ea3a8b4bf67d` | TypeScript by erasing types |
| 07 | `T-01a2aa65-e3d2-7252-9aa4-adfd6c736aa6` | Long dates in the words that Node uses, such as "at" between date and time |
| 12 | `T-01a2aa66-369a-7657-9c91-53aadc1612ee` | yt-dlp: a prebuilt binary, and memory on that workload |
| 10b | `T-01a2aa66-1ed0-7289-80d8-2608719ad54a` | The time limit inside long built-in functions |

13a `T-01a2aa66-429e-7467-bbb1-23ae123234b8` has stopped too. The second interpreter loop is held, as experiment 103.

These have stopped: 02 `T-01a2aa65-89ed-704c-bcbc-13a9e802bfb7`, 03 `T-01a2aa65-9e7b-75d9-a398-30016b6a8c96`, 04a `T-01a2aa65-a8a2-7134-a24f-387e0f3230b1`, 04b `T-01a2aa65-b496-70f1-9671-cfcbbf9af4f4`, 05b `T-01a2aa65-cea9-7029-bd55-5c3fe3847044`, 06 `T-01a2aa65-d922-769c-b6d8-ebd65277b75e` and 13b `T-01a2aa66-5079-7434-ab53-1ce94f1e45a2`.

An unofficial pass over the 38 existing workloads, five timings each on the coordinator's orb, put `4a4e3c1` at 0.96× QuickJS. The widest gaps were typed arrays 0.38×, name churn and mixed iterators 0.50×, startup 0.54×, raytrace 0.55×, collections 0.57×, and sorting and throwing 0.60×. These numbers chose the first assignments and are not results.

Everything below is the record of the previous phase.

Start 2026-12-24 15:15 UTC. Stop by **23:15 UTC on December 24**, or after 30 improvement rounds, whichever comes first. Use `date -u` to compute time left. One hourly recovery schedule belongs to the coordinating thread. No other schedules or nested workers. Only the coordinator pushes accepted changes to `main`. The exact checkout revision is `git rev-parse HEAD`; measurement records refer to the revision built, not their later reporting commit.

Opus 5.6 xhigh leads implementation and owns performance work. Astra coordinates, codes independent features, runs correctness checks and handles the separate private comparison. At milestones Astra gives the two highest-impact problems, practical costs and proposed changes. No detailed Astra code reviews or approval gates.

Send a thread update immediately after every measured benchmark round, including rejections. Compare the first verified hemobyte, previous update, candidate, QuickJS and NG. Include measured wall time, relative speed, peak RSS and latency change, reason, gap and next bottleneck. Mark unavailable results. Never run extra measurements for reporting or post time-based updates.

## Phase 0

Base `ff410ec`. The cold setup took 19.4 s, warm setup 1.6 s and resume 0.08 s. The login-shell probe found Blood and Clang, and perf task-clock works. No engine or speed claims. 0/30 rounds, about 7 h 56 min left at 15:19 UTC.

## Phase 1 assignments

All workers start at `115166e` on separate orbs. Each returns its own staged patch and tests. No worker pushes. The coordinator reruns controls and measures on the original orb. Engine work depends on all four checks.

| Owner | Scope | Acceptance |
| --- | --- | --- |
| A `T-01a2a8a2-afab-72bd-a4ec-ff7e82849950` | Reference builds | Rebuild pinned releases, verify outputs and record provenance |
| B `T-01a2a8a2-b70b-74f4-a58c-81ccf4d96056` | Conformance | QuickJS tests and test262 modes, negative controls and timeouts |
| C `T-01a2a8a2-bf24-73a3-aa18-6a3d4a1a1aae` | Differential | Detect divergent outputs, errors, phases and side effects |
| D `T-01a2a8a2-c9d6-7468-a70a-f3959e531460` | Timings | Verify outputs before counting and record individual interleaved samples |
| Lead `T-01a2a8a4-15b7-7013-8ac3-d27155e340fa` | Reference study | Agree on shared interfaces before any engine code |

Phase 1 cleared at `0782971`. The common smoke suite ran 2,074 modes: QuickJS 2,045 pass, 29 unsupported; NG 2,038 pass, 7 fail, 29 unsupported. No crashes or timeouts. The pins agreed on 2,000 generated programs. The expanded suite at `f747978` has 86 shared cases and 14 [known differences](docs/differential.md). [Native suites](docs/oracles.md) use different selections. The [eight-workload reference baseline](results/README.md) was measured on the coordinator. Hardware cycles/instructions are unavailable; software task-clock and Valgrind work.

## Phase 2: first execution

At 16:27 UTC, 6 h 48 min remain, 0/30 improvement rounds. `f747978` joined the independent GitHub and Amp main histories. The coordinator pushes verified commits to both `origin` (Amp) and `github` (Mvrxel/hemobyte). Recheck their heads before resuming.

`edf7835` compiles and verifies 1,080 generated scripts. The other 1,210 report unsupported spread elements. This checks bytecode generation, not execution. Both QuickJS pins agree on 123 shared differential cases at `66fb548`. The RegExp matcher does not yet handle Unicode property escapes or the v flag. For `-2147483648n / -1n` keep the positive result required by ECMAScript and returned by NG, despite the negative result on the Bellard pin.

`80f2a93` expanded the smoke suite to 2,078 modes. QuickJS passes 2,047 and NG passes 2,040 with 7 failures. Each has 31 unsupported and no crashes or timeouts. All three references completed all five [mock agent tasks](docs/agents.md); no native tool calls were tested. Known gaps include finite powers differing by one ULP, shortest decimal and radix spelling differences on some powers of two, no collection of interned property names and ISO-only date parsing in UTC.

`87adcad` is the first runnable engine. Release and guard passed 150 tests. All 514 core differential comparisons matched. On the wider set 43 matched, 44 differed and 36 were unsupported. Conformance: 0 passed, 1,458 failed, 620 unsupported, no crashes or timeouts. All five agent workflows stopped at unsupported spread. The coordinator owns the CLI and native integration. Next: connect the builtins, iterators, promises and spread, then rerun all three checks.

The [first measurements](results/README.md) put the engine at 1.172× QuickJS over eight workloads, but calls took 49% longer. The lead's sampling profile attributes about 60% of recursive call work to frame management and interpreter reentry. Compare a fixed register window against a variable base on the same source including the arguments and BigInt change. No performance candidates accepted or rejected yet.

| Owner | Assignment and boundary |
|---|---|
| Lead | Compiler and VM delivered. Profile and specialize calls in the fixed register window. |
| `T-01a2a8e0-c66d-7573-a5e5-bd71f2697790` | Competing single-loop interpreter using a variable register base. |
| C | Value representation and BigInt arithmetic delivered. BigInt builtins, family 16. |
| A, B, D | RegExp Unicode extensions, parser early errors, [profiling](docs/profiling.md) respectively. |
| `T-01a2a8af-38da-71b6-b125-deba7f91a733` | Blood contract probes complete. Bound retained compiler state across evaluations. |
| `T-01a2a8af-5940-74b6-b8a5-b317423d9b9c` | Heap, atoms, ropes, memory accounting and collection. |
| `T-01a2a8af-61c3-7046-a3ce-d38b257fd5ae` | Property storage delivered. Symbol keys and family 9. |
| `T-01a2a8b6-0b64-75af-8f50-1e19c3eee29f` | Lexer delivered. Family 10, iterator protocol and loop records. |
| `T-01a2a8b6-18f3-7324-ab27-00df7ee98b39` | Text delivered. String methods, family 4. |
| `T-01a2a8b6-21e8-7516-a0f8-7c8d803f12d4` | Number and Boolean, family 5. For-of and for-in emitter. |
| `T-01a2a8b6-2f89-737a-81f7-30da422251d4` | Numeric output delivered. Spread and destructuring emitter. |
| `T-01a2a8b6-3715-70b0-9506-bb3a59ddb732` | QuickJS value inspection and Error, family 8. |
| `T-01a2a8af-7cd7-70af-b670-b8e054d8cb38` | UTC Date, family 14. RegExp symbol methods. |
| `T-01a2a8af-6c19-7004-a617-0c7eda4fb98e` | Agent-task harness delivered. Bounded job queue and Promise, family 12. |
| `T-01a2a8af-4165-74f9-afaa-8490c36241ba` | Synchronous typed host prototype and first embedding example. |
| `T-01a2a8af-49e3-7522-aac1-7407e351799d` | Resumable host and URI primitives delivered. Family 11, Map and Set. |
| `T-01a2a8c2-d013-7329-91eb-a3d5b2a8b3b2` | Object methods, family 1. |
| `T-01a2a8c2-d8e8-73a9-9c55-b69a517e0510` | Function methods, family 2. Classes in parser and emitter. |
| `T-01a2a8c2-b738-7464-8a10-1e4b0bb64bf5` | Array methods, family 3. |
| `T-01a2a8c2-bf03-7076-b4c6-9f39ae8661a4` | Math functions, family 6. |
| `T-01a2a8c2-c5f8-76f3-819b-99deaa107fce` | JSON, family 7. RegExp constructor and execution, family 13. |
| `T-01a2a8af-7408-71c9-b729-870f20c4033c` | Milestone evaluation delivered. Static module linking. |

## Live integration

At 19:33 UTC, 3 h 42 min remain. Latest verified engine: `b325f8c`. Run `blood build --release shell.main -o build/hemobyte`, `blood test --guard`, `python3 tools/conformance.py --engine build/hemobyte`, `python3 tools/differential.py --engine build/hemobyte tests/differential/cases tests/differential/upstream` and `python3 tools/agents.py compare qjs hemobyte` at the root. A nonzero suite exit can indicate incomplete language coverage. Inspect each category.

| Revision | Smoke pass / fail / unsupported | New behavior |
|---|---:|---|
| `9171182` | 1248 / 238 / 592 | Native families, iterator and symbol protocols, collections, BigInt and host callbacks |
| `7197b97` | 1364 / 174 / 540 | Promise jobs and host tickets, loop iteration, Reflect, RegExp including Unicode property escapes and v sets |
| `cbbfcc2` | 1412 / 172 / 494 | Classes, ArrayBuffer, Unicode normalization and a native recursion limit |
| `d03bd46` | 1563 / 172 / 343 | Spread, destructuring, public fields, static blocks, raw JSON and property cache guards |
| `f97f6c8` | 1668 / 184 / 226 | Async functions, module graphs, early errors and forwarding `super(...args)` |
| `9e8d054` | 1786 / 56 / 236 | Reclaimable code, TypedArray, DataView and Proxy. Ten cases now reach the missing array buffer detachment hook. |
| `aeb27ac` | 1958 / 78 / 42 | Generators, async generators, dynamic functions and imports, top-level await, built-in Proxy targets and native agent runs. No prior pass lost; many more modules now reach `eval`. |
| `f09daeb` | 1970 / 78 / 30 | Weak collections, private classes, error stacks, tagged templates and resource disposal. The harness now supports buffer detachment. |
| `8684923` | 1971 / 78 / 29 | Prepared scripts, Array.fromAsync, labeled breaks and object key ordering. |

These smoke runs had zero crashes or timeouts. `9e8d054` passed 328 guarded tests. Differential including upstream: 269 matched, 12 differed, 10 unsupported. Known differences include prototype key order, math rounding and loop captures. Keep the current per-iteration captures: imitating the two pinned `continue` results would regress four test262 modes. All five mock agent workflows pass. The async embedding example used actual host calls, handled missing input and ignored a cancelled reply. The independent comparison stays separate from optimization and published results.

[Round 1 of 30](results/README.md), 17:01 UTC, 6 h 14 min left. Fixed and sliding loops on `7f7bb72` reached 1.313× and 1.389× QuickJS. Neither landed because floats regressed against the LTO control. The sliding owner is porting to `d03bd46` and investigating register pressure; the lead owns array appends. Keep current coverage and verify on the coordinator before accepting either.

[Round 2 of 30](results/README.md): accepted `a837705`. Reusing one context took 24.8% less time, with peak RSS down from 134.9 to 10.0 MiB. Catching a throwing getter took 47.3% less time. The CLI workloads now check the thrown value as well as the count. Next: measure the lead's append patch against `a837705` and profile three new application programs.

[Round 3 of 30](results/README.md): hold the append shortcut. It more than doubles array speed but properties took 5.9% longer. The lead owns a follow-up and integer dispatch, sliding owns call overhead, A and D compete on RegExp compiler cost vs sharing literal matchers. The last accepted performance base is still `a837705`.

`aeb27ac` passed 355 guarded tests. Differential: 310 matched, 13 differed and 4 unsupported. The new difference drains all seven async generator requests, as NG does, while the Bellard pin strands three. All five tasks pass in both [native and mock modes](docs/agents.md). The native host tracks root settlement and total tool spending separately from simultaneous tickets.

[Round 4 of 30](results/README.md): accepted prepared scripts. Preparing once reduces the small repeated script from 90.57 to 3.61 ms. Prepared QuickJS is faster on the large input, 3.43 vs 3.81 ms. This addresses the repeated compilation cost Astra identified. Its other finding, the inability to interrupt an active turn, is with the typed host owner.

`8684923` passed 383 guarded tests and five mock tasks. Differential: 345 matched, 13 differed and 1 was unsupported. No smoke crashes or timeouts. With the buffer hook QuickJS passes 2,057 modes, NG passes 2,050 and fails 7, and each has 21 unsupported. Keep the spec-based close and disposal order even where a pin differs.

[Round 5 of 30](results/README.md): accepted `9bb9556`. The lead's shortcut outside the hot loop saves 47.5% on arrays and 6.8% overall without a clear regression elsewhere. The agent and cleanup programs still take 3.2× and 7.1× QuickJS's time. Next: measure the lead's bit operations followed by loop literal reuse, including a short-loop control.

`13d8c36` passed 394 guarded tests, 1,971 smoke modes (78 failed, 29 unsupported, zero crashes or timeouts), five mock workflows and 352 differential cases (12 mismatches, one unsupported). The shell exposes arguments and a monotonic clock. The Iterator and Date selections passed 2,650 modes, with 16 failures for `toTemporalInstant` and eight unsupported cross-realm hooks. Keep the singleton `sort` behavior required by test262 despite both pins accessing element zero.

Current assignments: A and D own RegExp compilation and literal reuse, the sliding interpreter owner handles calls and the lead profiles the agent program. C handles eval, B arguments, heap name reclamation, Function `with`, lexer full test262, Number JSON modules and the Blood expert compiler budgets. Integrate the typed host's cooperative cancellation and new Promise methods next.

Astra's two findings: fresh agent runs still pay to compile each time, and hosts duplicate the logic for moving tool data safely. Opus owners `T-01a2a92c-79ee-75dc-adaa-6732c1345469` and `T-01a2a92c-8234-737a-ad75-1b1a127b7965` compete on shared code vs fresh snapshots. The module and resumable host owners compare owned Blood values with bounded JSON bytes. Neither design may run guest code to read tool inputs.

[Round 6 of 30](results/README.md): accepted `80a58c3`. Combined integer checks and loop literal reuse save 33.8% on integers and 5.8% on the full selection. Keep a compact source copy for register exhaustion retries. Retaining callers' excess buffer capacity failed two memory-limit tests. `cc17170` passes all 426 guarded tests, the 12 agent checks, all five native and mock workflows, 357 differential comparisons (12 mismatches, one unsupported), and 1,971 smoke modes (78 failures, 29 unsupported, zero crashes or timeouts). The owned tree won over JSON bytes for in-process tools because the host can use the result without parsing it.

The [first complete test262 run](results/test262-77d0430.json.gz) on `77d0430` had 79,270 passes, 14,761 failures, 9,939 unsupported and zero crashes or timeouts. Temporal accounts for 9,256 failing modes and Intl for 6,872 unsupported modes. Lexer owns Temporal shared helpers and Instant, Math Duration, Text Time and DateTime, Object Date and its partial forms, Date ZonedDateTime. The resumable host and Array owners handle single-agent SharedArrayBuffer and Atomics. C owns eval and parameter defaults, B scope and directives, Function `with`, Number JSON and deferred imports. Preserve strict directives and per-iteration scope even where both pins differ.

[Round 7 of 30](results/README.md): keep both matcher changes (`e26604e`, `6b0d6c6`). Compared with `cc17170`, cleanup takes 63.4% less time and runtime-built patterns 50.8% less. The combined release saved 25.1% across nine workloads. The lead's next hypothesis is that direct iterator steps will remove most of the 24% of agent instructions spent in `loop_next`. Measure on `bb0d108` and `6b0d6c6`. Then compare single-loop calls with matched LTO builds and layouts.

`1ccac93` passed 445 guarded tests. Smoke: 2,053 pass, 4 fail on missing QuickJS system modules, 21 unsupported, no crashes or timeouts. No earlier pass lost. Differential: 381 match, 11 mismatch, no unsupported. Five mock workflows pass. Eval and `with` now resolve surrounding scopes. JSON imports share default bindings, and single-agent shared buffers and Atomics work without claiming parallel workers or pending async waits. A focused selection has 15 import attribute failures: seven text imports and eight cases where the pins also reject an unknown key before a missing export.

Astra's next two findings: an agent request needs a wrapper to call a module export, and a retry after a failed task can duplicate a completed write. The module and typed host owners compare one-shot and reusable designs. The jobs owner demonstrates host-side write identity and reconciliation. Temporal ISO integration is ready for local checks, with named zones gated on all consumers. The resumable host owner now handles WeakRef and finalization, and the Number owner handles deferred imports.

[Round 8 of 30](results/README.md): keep `2b15287`. Direct steps saved 16.4% on six workloads and 27.9% on agent execution. Peak RSS fell 14.5%. Guard passed 445 tests, smoke stayed at 2,053/4/21, differential reached 382 matches with the same 11 mismatches and all five mock tasks passed. The lead is investigating iterator opening and closing. The single-loop competition now includes four matched dispatch layouts, to separate faster calls from accidental code placement. C owns number conversion and Number owns import attributes after deferred imports.

[Round 9 of 30](results/README.md): hold the single loop. Calls took 42.9% less time but the agent program took 3.1% longer. The sliding owner is reducing entry costs. Compare the heap owner's name reclamation against D's cached RegExp keys and both together on `27a2580`. Check memory on transient keys as well as ordinary JS latency. Next compare prepared programs and reusable images with identical native tasks on `77d0430`.

`868cc76` added ISO Temporal and `3026f72` added named zones. Guard passed 477 tests. All 9,256 built-in Temporal modes and 1,222 Date modes passed; six Date modes lack the realm hook. Smoke stayed at 2,053/4/21 with no crash or timeout, five mock tasks passed, and differential reached 382 matches with 12 differences. The new duration witness requires Temporal, absent from the default reference. Non-ISO calendar work belongs to the lexer owner with providers from Date, Number, Text and Array.

Current assignments: B handles direct eval after parameter and scope corrections. The Blood expert delivered RegExp budgets. The coordinator integrates these, deferred and text imports, WeakRef and one-shot module invocation. Astra found two obstacles to agent use: unresponsive guests can block unrelated requests and the sample grants every run all tools. The jobs owner is building a supervised worker and the typed host owner explicit grants. The coordinator owns Intl registration and locale negotiation, with Locale and Collator from the module owner, Segmenter and DurationFormat from Text, ListFormat and DisplayNames from Array, NumberFormat from C, PluralRules from Math, DateTimeFormat from Object and RelativeTimeFormat from the resumable host owner.

[Round 10 of 30](results/README.md): accept the heap owner's live-name tracing and D's fixed RegExp keys on `27a2580`. Transient-key peak RSS fell from 240.44 to 25.04 MiB and the eight-task time fell 5.1%. Check the apparent agent and JSON losses in the next comparison.

[Round 11 of 30](results/README.md): accept the lead's iterator method caches and guarded direct open on top of round 10. Time fell 7.2% overall. Agent and JSON were faster, not slower, against both controls. Round 12 tests direct built-in RegExp operations and compilation budgets separately and together. The coordinator will merge the accepted engine changes and verify again on expanded main.

`4d3f05f` passed 504 guarded tests and 2,053 smoke modes (four failed, 21 unsupported, no crashes or timeouts). The pre-reclassification differential run matched 394 and differed on 15. Both default pins lack Temporal. Experimental QuickJS agrees on seven Temporal fixtures and differs on duration arithmetic. All five native and mock tasks passed and 20 mismatched grant profiles were refused. Module entry points, supervised execution and write reconciliation work in the examples.

The Function owner handles source imports, Date byte imports, jobs CLI timers, typed host CLI std, Error JSON positions, property constructor order and the Blood expert nested execution limits. The two fresh-agent owners compare program reuse and cloning, and investigate startup allocations. The lead owns interpreter exits. Next: integrate traced names before WeakRef, complete Intl and calendar wiring, and measure both fresh-agent strategies with the same native calls.

[Round 12 of 30](results/README.md): keep guarded RegExp scans. With compilation limits the combined build took 14.7% less time than the round 11 binary and 48.3% less on logs. Dynamic patterns rose 15.6% against the version with no new limits. `3eadf8b` and `b325f8c` integrate rounds 10–12 with expanded main. Guard passed 515 tests. Smoke: 2,053 pass, four fail, 21 unsupported, no crashes or timeouts. Differential: 397 match, ten differ. Five mock tasks pass.

[Round 13 of 30](results/README.md): select image reuse. Over five native tasks on `77d0430`, it saved 87.0% versus fresh execution. The image owner is porting this design to `b325f8c` before acceptance. The lead's next candidates reduce interpreter exits on global stores, string length and inherited methods. The single-loop owner checks the cheaper entry path and the program owner reduces realm creation waste.

Astra identified two more integration costs. A non-Blood service must implement its own transport to use native tools. The module and Number owners compare framed requests and line-oriented JSON with a Python host. Bytes currently cost an entire tree of number values or a base64 string. Array and resumable host owners compare scoped views against owned slices with per-run caps. Intl now passes 6,832 modes in isolation, leaving 16 casing and two time-zone failures with Text and Object, and 22 missing realm hooks. The coordinator integrates the language and shell changes before Intl.

The [complete test262 run](results/test262-17fce1f.json.gz) on `17fce1f` passed 95,298 modes with 649 failures, 8,023 unsupported and no crashes or timeouts. It retained every one of the 79,270 earlier passes. Of the unsupported modes, 6,872 require Intl. `de1fb82` passes 536 guarded tests, 21 shell checks, all five mock workflows and the 11 differential runner checks. The last engine comparison had 399 matches and 17 differences. Smoke: 2,053 pass, four fail, 21 unsupported. The QuickJS WeakRef assertion expects immediate collection, while the engine keeps a target alive until the job ends. Three shell tests still need system capabilities.

At 19:41 UTC, 3 h 34 min remain. The heap owner is proving shared-heap realms and an opt-in conformance host. Number owns IsHTMLDDA; the resumable host owner handles pending Atomics waits. Date owns setYear, Function decorators, the lexer register ceilings, B direct eval, Error inferred names, property restricted function properties and D legacy RegExp. The Blood expert is addressing unbounded string flattening after fixing eval and Function. Next integrate those limits, namespace checks, Intl and the chosen host examples. Measure the lead's interpreter exits and the competing call layout on the coordinator.

[Round 14 of 30](results/README.md): hold the three interpreter changes. The combined build saves 30.1% on strings and 12.2% on the agent script, but costs 13.5% on integers. The lead is separating string lookup from global stores. The next comparison measures cheaper entry to the competing single-loop interpreter across three matched full-LTO layouts on `27a2580`. Starting with round 15 the coordinator has four logical CPUs and a 6 GiB memory limit. Rebuild every control and reference on this host and compare only within a round.

Astra's two findings: C and Rust callers have to supervise a subprocess even for a trusted script, and a host cannot safely choose recovery from guest-controlled error strings. The module and typed host owners compare pull and callback C libraries. The jobs and Object owners compare an owned failure record and tagged failures. The coordinator chose a single-run JSON lines worker for Python over a persistent length-prefixed session: Python owns the deadline, tool grants and writes, and the worker cannot retain state between runs. For bytes, use a scoped read for immediate decoding, a snapshot when ownership must cross a task boundary, and one vector transfer for both host replies and byte imports.

At 20:04 UTC, 3 h 11 min remain. `50ea8c2` passed 540 guarded tests, 29 CLI and 10 Python host checks. Smoke: 2,053 pass, four fail, 21 unsupported. Differential: 401 match, 17 differ. Both main remotes have this revision.

[Round 15 of 30](results/README.md): select the cheaper single-loop entry for a port to `50ea8c2`. Matched builds on `27a2580` improved 1.301–1.320× across three layouts, with calls now faster than QuickJS. Preserve the iterator, RegExp and scope changes on current main. The lead handles strings and profiling generators and classes. The image owner supplies the same five-task host for the expanded runtime. The coordinator picked the pull C library over callbacks because callers can service multiple requests out of order and retain ownership of I/O. Jobs handles pipes, typed host files, resumable host workers and JSON extended parsing.

`ec61e19` adds Intl, non-ISO calendars, wide lexical scopes, binary host transfers, cooperative Atomics waits and the C API. [Intl](results/intl-ec61e19.json.gz) passed 6,850 modes, with 22 waiting on cross-realm support. Nine of ten Intl differential files match experimental QuickJS. Smoke: 2,053 pass, five fail, 20 unsupported, no crashes or timeouts. QuickJS expects a US-style date for en-GB; keep CLDR's British order. Differential: 399 match, 20 differ, including locale-sensitive cases on the default QuickJS build without Intl. All five mock and native tasks passed, as did the 31 CLI checks, the C sessions and the 10 Python host checks. The combined tree including AgentProgram passed 633 guarded tests. Before accepting reuse, time it again against fresh runs on this expanded engine.

Astra's milestone findings: C and Python cannot run the same multi-file task, and interpreter changes targeting strings have slowed unrelated integer loops. The module owner and coordinator are adding a bounded map of sources shared across adapters. The lead is isolating hot string sites. Next measure reduced startup allocation, inherited lookup caching and deferred native metadata on fresh runs of all five tasks.

[Round 16 of 30](results/README.md): select all three startup patches on `27a2580`. A fresh VM per agent task costs 51.9% less time with 4.70 vs 5.06 MiB peak RSS. The startup owner is porting them to `8f5c925`. Independently measure prepared programs and buffer reuse with the new Intl realm. `34021a2` runs the shared three-file invoice task and all 12 stream tests. The full test262 run on `8f5c925` is with Text. At 20:13 UTC, 3 h 2 min remain.

[Round 17 of 30](results/README.md): `0c5e916` keeps program reuse. Across five tasks it takes 88.2% less time than a fresh VM with identical features. Peak RSS was 10.30 vs 10.16 MiB. The pre-Intl reuse build used 5.59 MiB. Next compare RegExp result elision and cached capture keys, tracing those keys through collection. Then recheck the single-loop interpreter with and without the lead's string changes on `50ea8c2`.

The [full suite on 8f5c925](results/test262-8f5c925.json.gz) passed 102,590 modes in 54,111 files. It kept every previous pass, fixed 376 failures and supported 6,916 more modes. There were 273 failures, 1,107 unsupported and zero crashes or timeouts. On those same failures, [QuickJS with experimental features](results/qjs-on-8f5c925-failures.json.gz) passed 37 and failed 236. All 37 concern restricted function properties. The [QuickJS suite](results/quickjs-8f5c925.json.gz) passed five, failed five and lacked two capabilities, versus [ten passes and two unsupported on QuickJS](results/quickjs-6daaa0f-experimental-control.json.gz).

At 20:23 UTC, 2 h 52 min remain. Astra identified different resource ceilings in C and Python, which can stop a task only after it has performed writes, and mandatory locale tables in small embeddings. The architecture owner is implementing preflight requirements with host-owned limits. Text is building reduced locale data with explicit fallbacks. The worker and jobs owners are investigating shared buffers and cross-VM wakeups. The heap owner handles realms and opt-in conformance hooks. The lead owns property and generator costs, and the compiler and property owners handle scope and restricted properties. The coordinator integrates module maps, files, pipes and workers.

[Round 18 of 30](results/README.md): hold the named group and exec shortcut. Logs took 10.4% less time but strings took 4.0% more, with the overall result inside noise. `1546c7c` passed 639 guarded tests, 48 shell checks and five mock tasks. C ran both the original host tests and the module map, producing the same two calls, write and answer as the single-file invoice. Smoke: 2,054 pass, four fail, 20 unsupported. Differential: 401 match, 20 differ. Next compare the ported interpreter and two incremental string optimizations in full-LTO builds. The coordinator is combining workers, script completions, decorators and owned agent failure reports. Number is running the new full selection. At 20:35 UTC, 2 h 40 min remain.

[Round 19 of 30](results/README.md): select the single loop, string method cache and guarded code-unit reads. The matched full-LTO build on `50ea8c2` saved 19.8% overall, 45.0% on calls and 39.7% on strings. The sliding owner ports all three onto workers, decorators and typed failures. The lead is targeting generator suspension (2.55× QuickJS's time) and classes. Recheck the startup changes with Intl and program reuse next. The coordinator is checking C and Python preflight with shared task limits. Legacy RegExp and reduced locale data are pending. At 20:40 UTC, 2 h 35 min remain.

[Round 20 of 30](results/README.md): startup on `0c5e916` saves 52.0% on fresh VMs and 37.0% with isolated reuse. Before landing, combine it with the single loop and settle `Function.prototype` before installing restricted properties on the expanded engine. Compare both layers with an identical full-LTO control. The compiler owner is investigating a guarded nested-eval stack overflow. The coordinator is integrating shared worker buffers, Atomics waits, typed C and Python failure handling, locale data and legacy RegExp. At 20:51 UTC, 2 h 24 min remain.

Astra identified two costs: C rebuilds each module on every request, and unreachable file receivers can exhaust all 256 handles after GC. Architecture and typed host owners compare separate prepared handles with restartable sessions. The worker owner adds VM-owned resources that drain outside GC. Function implements ShadowRealm, heap owns the opt-in realm host, and jobs and Number own test262 agents and blocking capabilities.

[Round 21 of 30](results/README.md): select the loop and strings for the expanded runtime. It saved 21.8% overall, including 46.2% on calls. Adding the startup work saved 23.5% total but regressed generators 8.8% against the loop. Hold startup until the image owner identifies the cause. The lead is profiling constructors. Compare polymorphic reads, dense array ends and direct generator steps on the same round 19 control next.

On `1546c7c` with the [integration patch](results/test262-joined26.patch.gz), the [full test262 run](results/test262-joined26.json.gz) retained all 102,590 prior passes. It passed 102,828 modes, failed 194 and lacked support for 948, with no crashes or timeouts. This run preceded the final parser and agent changes. `a0433a9` passed 655 guarded tests, 57 CLI checks, the C and Python preflight checks and all five native and mock workflows. Smoke: 2,054 pass, three fail, 21 unsupported. Differential: 401 match, 20 differ. The compiler owner moved assignment parsing out of the common recursion path after a guarded nested eval overflow. The coordinator is integrating realms, shared workers, legacy RegExp and locale data. At 21:04 UTC, 2 h 11 min remain.

[Round 22 of 30](results/README.md): shapes and dense array ends saved 11.6% overall and 43.4% on the compiler. Hold the additional generator shortcut: it saves 42.0% on generators but adds 5.4% on compiler and 6.3% on classes. The lead will isolate it on the expanded engine, then measure constructor shortcuts. `f9a40c0` is on both remotes. Text runs the full suite with realms. Jobs has delivered the agent host. The coordinator is verifying the merged interpreter, realms, shared workers, locale data, native file cleanup, function positions and prepared C API. Choose a distinct handle per run so a late cancellation cannot end the next request.

Astra found that two large integer IDs can reach a write as the same number and that 136 invoice rows exceed one reply's byte budget. Architecture is implementing an opt-in safe-integer policy. The typed host owner adds paged invoice reads with one final write, preserving default caps. At 21:10 UTC, 2 h 5 min remain.

`2219b26` [passed 103,938 test262 modes](results/test262-2219b26.json.gz), failed 32, and had no unsupported modes, crashes or timeouts. The [pre-agent run](results/test262-joined27.json.gz) had lost two previous passes on native getter source syntax. Both are restored. The native getter retains its name even if punctuation prevents printing that name in source. All 124 ShadowRealm modes pass. `95f5f91` passed 687 guarded tests, 81 CLI checks and 24 stream checks. The paged C and Python examples both reported 1,506,250 cents over ten pages and one write. The optional exact integer check rejects unsafe numeric IDs before dispatch.

`7d2d791` passed 4,202 focused modes and 21 release regression checks, including constructor errors across realms and RegExp memory pressure. The memory test now reserves the same workload allowance after measuring live intrinsics. Smoke: 2,073 pass, three fail, two unsupported. Differential: 402 match and 24 mismatch, including the last duplicate key's source spelling and legacy RegExp properties missing from both pins. All five native and mock workflows passed. Keep the full constructor key comparison. The full release suite is with Text.

At 21:40 UTC, 1 h 35 min and eight rounds remain. The replacement coordinator has eight logical CPUs and a 13.75 GiB memory limit. All reference, first and previous binaries rebuilt with identical hashes. Compare only within each round. Round 23 retests the array and shape port plus two generator variants. The lead owns constructors, the startup owner lazy native metadata, A Unicode case expansion and error positions, and the Blood owner recursive call budgets. Astra found that C hosts cannot signal running JavaScript and that an undeclared tool requirement can fail after earlier writes. Architecture and Jobs compare cancellation tokens against a host poll callback. The module owner checks required tools before starting a task.

[Round 23 of 30](results/README.md): select direct generator steps with shape caching and array ends. On the expanded runtime this saved 14.9% against control, including 44.0% on generators. Forced inlining took 7.1% more time on calls. The larger engine still took 7.5% longer than the previous binary. Recheck startup across three matched layouts, then measure the lead's constructor stores, top-level lexical writes and nested frames separately. At 21:47 UTC, 88 minutes remain.

Both remotes have `4c158c3`. The coordinator is verifying tool preflight, token-based C interruption, private pipe streams and the selected optimizations together. Tokens belong to one run so a late request cannot cancel the next invocation. The host owner exercises paged invoices and interrupted prepared runs. Function investigates invalid bound function source syntax; the differential comparison remains unfiltered. Text is running all release tests without cached verdicts.

`059b091` [passed 103,948 test262 modes](results/test262-059b091.json.gz) and failed 22. Ten gains, no lost passes, unsupported modes, crashes or timeouts. The coordinator's binary hash matches the full run. Release with guard passed all 689 tests, the shell passed 86 checks and the stream host passed 26. All five native and mock tasks passed. Smoke: 2,073 pass, three fail, two unsupported. Differential: 405 match, 24 differ. Both remotes have `525a19b`.

[Round 24 of 30](results/README.md): hold lazy metadata. Cold starts saved 8.4–21.3%, but generator time rose 1.0–3.6% and the aggregate was unchanged in the third layout. The startup owner is checking inherited reads in later realms. Next measure cached stores, lexical writes and the revised constructor frames on the round 23 direct version. Follow with Unicode case expansion on `059b091`.

Astra found that C and Python always use the Unix epoch and the same random sequence, and that C inherits pipe-sized limits. Architecture and Jobs added optional run-specific clocks and seeds. The module owner is adding a bounded C profile. The coordinator is checking these with exact integer replies, the CLI heap budget, indirect call charges and date corrections. A wrapper and a JavaScript target cost two steps; direct calls still cost one. At 22:02 UTC, 73 minutes and six rounds remain.

`eb4e282` [passed 103,953 test262 modes](results/test262-eb4e282.json.gz) and failed 17, with five gains, no lost passes and no unsupported modes, crashes or timeouts. All 695 guarded tests, 89 shell checks, 31 stream checks, the C session and interruption checks and all five native and mock tasks passed. Smoke: 2,073 pass, three fail, two unsupported. Differential: 404 match, 26 differ; the two new differences print bound function source. It adds host-supplied clocks and seeds in C and Python, exact integer output, `--memory-limit`, operator error positions, CLDR month and AM/PM names, and step charges for constructors, accessors and callbacks. Names created in timer callbacks can now be freed: 572.1 to 12.8 MiB on a loop that makes 2.4 million.

[Round 25 of 30](results/README.md): select cached stores, `let` writes and constructor frames. They saved 16.3% on classes and 3.5% overall. Round 26 compares these with two further loop changes, faster RegExp case expansion and the revised startup change on `eb4e282`.

At 22:31 UTC the user limited all work to Claude Opus 5.6. The Astra workers get no new assignments, including milestone evaluations and the private comparison. Their finished patches stay eligible after coordinator checks. At 22:39 UTC, 36 minutes and five rounds remain.

[Round 26 of 30](results/README.md): landed as seven commits ending at `1523f9a`. Cached stores, `let` writes, constructor and getter frames, vectorized line lookup, array loop steps, RegExp set merging and native names stored on first use saved 7.9% overall against `eb4e282` with no clear regression. `1523f9a` [passed 103,953 test262 modes](results/test262-1523f9a.json.gz), the same ones as `eb4e282`, and 699 guarded tests.

[Round 27 of 30](results/README.md): no measurable speed change (1.017×, 0.992–1.044). Landed as six commits ending at `d5ccf74` for correctness and memory. Text of joined strings in use now counts against the memory limit, unreachable realms are freed, all of a class is strict code, syntax errors from `eval`, `Function` and `import()` carry a position, and C hosts can raise their source, JSON and data limits.

## State at the stop

`d5ccf74` [passed 103,956 test262 modes](results/test262-d5ccf74.json.gz) and failed 14, with three gains, no lost passes and no unsupported modes, crashes or timeouts. The pinned QuickJS fails the same 14: 13 Mozilla staging modes, mostly about `caller` and `arguments` on functions, and `assign-to-global-undefined.js` in strict mode. All 710 guarded tests passed in dev and release on the same engine source. One memory test was then corrected and passed with the other ShadowRealm tests in release. All 89 shell checks, 31 stream checks, the C session and interruption checks and all five native and mock tasks passed. Smoke: 2,073 pass, three fail, two unsupported. Differential: 410 match, 26 differ, the same 26 cases as `1523f9a`. When evaluating `key` in `super[key]` replaces the prototype, hemobyte now follows the specification instead of the pins.

Open work, in order of expected value:

- Startup takes about 1.9 times QuickJS's time, and strings, generators, agent and interpreter workloads take about 1.5 times. Profile the interpreter workload first: the five commits up to `5ee2352` made it 4.2% slower and were not timed one by one. String memory accounting is the one that changes the main loop.
- `construct_here` collects with `wants_collect` and `collect`. `vm.safe_point()?` at that line would report a full heap at the `new`, as bound constructors do. It is untested.
- [Shell file names](results/pending-file-names.patch.gz) shows paths as the user typed them. It is on `525a19b` and conflicts with `--memory-limit` in three files.
- [Null `super` base](results/pending-super-null-base.patch.gz) follows the specification where both pins differ from it. Undecided.
- A script that nearly fills its heap and then drops data can still run out before the next collection.
- Forced collection at every safe point passed 1,085 realm and import modes on `1523f9a` plus realm collection, but was not run together with string memory accounting. Seven differential cases were too slow to finish under it.
