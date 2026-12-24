# Performance history

## 0782971: reference baseline, 2026-12-24

No hemobyte executable existed yet. The [raw report](0782971.json.gz) includes the machine, engine hashes, workloads, command, rejected samples, wall and CPU times, p95, throughput and uncertainty intervals. [Build metadata](references.json) pins the binaries. See [method](../docs/benchmark.md) and [reference builds](../docs/references.md).

Median elapsed milliseconds per process / peak RSS in KiB. The harness checked every result, warmed up twice, then collected 15 interleaved timings and three independent memory readings per pair on the coordinator orb.

| Workload | QuickJS | QuickJS-NG | PsychoScript (Blood, adapted) |
|---|---:|---:|---:|
| Startup | 1.47 / 4052 | 1.25 / 3252 | 1.95 / 7384 |
| Loop | 95.98 / 4000 | 103.97 / 3264 | 481.77 / 7620 |
| Integer | 86.57 / 4136 | 81.22 / 3324 | 499.85 / 7712 |
| Float | 103.96 / 4028 | 90.49 / 3276 | 176.19 / 7604 |
| Call | 29.74 / 4068 | 32.81 / 3304 | 59.55 / 7488 |
| Array | 93.34 / 11864 | 102.19 / 18584 | 534.99 / 196444 |
| JSON | 137.41 / 10616 | 172.92 / 10256 | 141.93 / 37572 |
| Interpreter | 56.07 / 4348 | 62.63 / 3552 | 126.35 / 16328 |

QuickJS-NG ran at 0.970× QuickJS's speed across these eight tasks (geometric mean, interval 0.921–0.988×). PsychoScript runs strict code with its own host and output envelope. Its results give context only and do not enter that mean.

```sh
tools/references.sh
python3 tools/benchmark.py run --engine 'qjs=build/qjs --script' \
  --engine 'qjs-ng=build/qjs-ng --script' \
  --engine 'psychoscript=build/psychoscript-blood --file' --adapter psychoscript=psychoscript \
  --workload startup --workload loop --workload int --workload float --workload call \
  --workload array --workload json --workload interpreter --out build/phase1.json
```
