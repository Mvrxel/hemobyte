# hemobyte coordination

Start 2026-12-24 15:15 UTC. Stop by **23:15 UTC on December 24**, or after 30 improvement rounds, whichever comes first. Use `date -u` to compute time left. One hourly recovery schedule belongs to the coordinating thread. No other schedules or nested workers. Only the coordinator pushes accepted changes to `main`. The exact checkout revision is `git rev-parse HEAD`; measurement records refer to the revision built, not their later reporting commit.

## Phase 0

Base `ff410ec`. The cold setup took 19.4 s, warm setup 1.6 s and resume 0.08 s. The login-shell probe found Blood and Clang, and perf task-clock works. No engine or speed claims. 0/30 rounds, about 7 h 56 min left at 15:19 UTC.

Next: pin reference sources. Divide the reference builds, conformance, differential and benchmark work on the same prepared revision. Validate the runners, including negative controls, and save a coordinator-machine baseline before implementing the engine. No experiments rejected or workers active yet.
