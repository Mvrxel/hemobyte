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

At 15:24 UTC, 7 h 51 min remain, 0/30 rounds. [Native reference checks](docs/oracles.md) found eight known QuickJS language failures and ten unexpected NG mode failures. The native counts are not comparable. Hardware cycles/instructions are unavailable here; software task-clock and Valgrind work. Next: validate the combined runners, including negative controls, and save a coordinator-machine baseline before implementing the engine. No experiments rejected yet.
