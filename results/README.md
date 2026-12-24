# Performance history

## 87adcad: first executable, 2026-12-24

Across these eight verified workloads, hemobyte ran at 1.172× QuickJS's speed (interval 1.109–1.214×), or 1.126× excluding startup. QuickJS-NG ran at 1.001× including startup. These programs exercise the core interpreter, not the full JavaScript language. No previous hemobyte baseline exists.

| Median ms | hemobyte | QuickJS | QuickJS-NG | PsychoScript (adapted) |
|---|---:|---:|---:|---:|
| Startup | 1.06 | 1.64 | 1.38 | 2.15 |
| Loop | 60.43 | 102.26 | 111.00 | 501.26 |
| Integer | 57.83 | 88.89 | 83.97 | 507.95 |
| Float | 55.88 | 108.34 | 91.51 | 182.32 |
| Call | 45.16 | 30.22 | 33.42 | 59.49 |
| Closure | 71.75 | 58.89 | 59.62 | 174.40 |
| Property | 78.72 | 85.31 | 91.68 | TypeError |
| Array | 123.11 | 94.18 | 106.45 | 572.10 |
| Peak RSS range, MiB | 2.8–10.4 | 3.9–11.6 | 3.1–18.3 | 7.2–191.9 |

The [raw samples and exact command](87adcad.json.gz) use the same method as below, adding `--engine hemobyte=build/hemobyte-87adcad` and replacing `json` and `interpreter` with `closure` and `property` before `array`. Build with `blood build --release shell.main -o build/hemobyte-87adcad`. The harness exits 1 because PsychoScript cannot read `step` on the property workload. Its host differs and its times do not enter the shared comparison. Starting load average was 0.64 and variability was high. The property interval crosses parity. Prioritize call overhead, then array writes.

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
