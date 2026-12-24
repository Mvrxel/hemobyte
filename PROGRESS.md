# hemobyte coordination

Start 2026-12-24 15:15 UTC. Stop by **23:15 UTC on December 24**, or after 30 improvement rounds, whichever comes first. Use `date -u` to compute time left. One hourly recovery schedule belongs to the coordinating thread. No other schedules or nested workers. Only the coordinator pushes accepted changes to `main`. The exact checkout revision is `git rev-parse HEAD`; measurement records refer to the revision built, not their later reporting commit.

Opus 5.6 xhigh leads implementation and owns performance work. Astra coordinates, codes independent features, runs correctness checks and handles the separate private comparison. At milestones Astra gives the two highest-impact problems, practical costs and proposed changes. No detailed Astra code reviews or approval gates.

Send a thread update immediately after every measured benchmark round, including rejections. Compare the first verified hemobyte, previous update, candidate, QuickJS, NG and comparable Blood PsychoScript. Include measured wall time, relative speed, peak RSS and latency change, reason, gap and next bottleneck. Mark unavailable results. Never run extra measurements for reporting or post time-based updates.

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

At 16:19 UTC, 6 h 56 min remain, 0/30 rounds. `f747978` joined the independent GitHub and Amp main histories. The coordinator pushes verified commits to both `origin` (Amp) and `github` (Mvrxel/hemobyte). Recheck their heads before resuming. `4234fc7` passes 146 component tests in release, guarded and UBSan builds. No runnable VM or accepted or rejected performance experiments yet.

`edf7835` compiles and verifies 1,080 generated scripts. The other 1,210 report unsupported spread elements. This checks bytecode generation, not execution. Both QuickJS pins agree on 123 shared differential cases at `66fb548`. The RegExp matcher does not yet handle Unicode property escapes or the v flag. For `-2147483648n / -1n` keep the positive result required by ECMAScript and returned by NG, despite the negative result on the Bellard pin.

`80f2a93` expanded the smoke suite to 2,078 modes. QuickJS passes 2,047 and NG passes 2,040 with 7 failures. Each has 31 unsupported and no crashes or timeouts. All three references completed all five [mock agent tasks](docs/agents.md); no native tool calls were tested. Known gaps include finite powers differing by one ULP, shortest decimal and radix spelling differences on some powers of two, no collection of interned property names and ISO-only date parsing in UTC.

The first target is running arithmetic, variables, loops, functions, output and errors in a register interpreter. The coordinator owns the CLI and integration. Use `blood build --release shell.main -o build/hemobyte` when the VM and CLI land. Run the full supported checks before timing. First measure startup, loop, int, float and call with the same flags as the reference baseline. Profile the dominant paths before choosing dispatch experiments.

| Owner | Assignment and boundary |
|---|---|
| Lead | Compiler, register VM, calls, errors and native dispatch. Owns optimization. |
| C | Value representation and BigInt arithmetic delivered. BigInt builtins, family 16. |
| A, B, D | RegExp Unicode extensions, parser early errors, [profiling](docs/profiling.md) respectively. |
| `T-01a2a8af-38da-71b6-b125-deba7f91a733` | Blood contract probes complete: no outstanding views across host reentry. |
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
| `T-01a2a8af-7408-71c9-b729-870f20c4033c` | Milestone evaluation: retain handles and code explicitly; bound async work. |

Both embedding prototypes passed host-only tests. Prefer a typed host for synchronous calls, with a bounded job pump and single-use pending tickets for asynchronous work. Validate with live JavaScript before committing to a public API. Keep independent comparison separate from optimization and published results.
