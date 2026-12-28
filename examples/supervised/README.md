# Supervise independent requests

From the workspace root on Linux with Blood 0.0.23:

```sh
blood run supervised.main
blood test examples/supervised/src/supervised_tests.blood
```

The first command runs the process check. It returns zero only if all four requests have the expected outcomes. A typical completion order is:

```text
healthy: 42
busy: VM cancelled
blocked: process timeout
recovery: 14
```

1. `std.sys.run_batch_each` runs at most two children at once. Each starts a fresh `hb.AgentRun`.
2. The parent reports replies as they arrive, so `healthy` can finish while `blocked` sleeps in a native tool.
3. `Host.cancelled` checks a monotonic 100 ms deadline at VM checkpoints and stops `busy` inside a Promise job. The sleeping tool cannot poll.
4. The parent gives each process one second from spawn, then kills and reaps it.
5. Only after the first batch ends does `recovery` check that the earlier globals are absent.

## Limits

Each request gets 16 MiB of VM heap, 8,192 stack slots, native depth 64, 250 million steps, one tool call and no pending tickets. The worker accepts only fixed example names, disables module loading, discards guest prints and returns one signed integer on success.

These limits do not bound total process memory or undo external writes. **Process separation alone is not a security sandbox.**
