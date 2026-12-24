#!/usr/bin/env bash
# Show where a Blood program spends its time: functions, source lines and instructions, with
# inlining undone. See docs/profiling.md.
set -euo pipefail

rows=15 rate=999
while getopts n:F: option; do
    case $option in
        n) rows=$OPTARG ;;
        F) rate=$OPTARG ;;
        *) echo "usage: $0 [-n ROWS] [-F SAMPLES_PER_SECOND] BINARY [ARGUMENT...]" >&2; exit 2 ;;
    esac
done
shift $((OPTIND - 1))
[[ $# -gt 0 ]] || { echo "usage: $0 [-n ROWS] [-F SAMPLES_PER_SECOND] BINARY [ARGUMENT...]" >&2; exit 2; }

sections=$(readelf -SW "$1")
if [[ $sections != *.symtab* ]]; then
    echo "$1 has no symbols; build it with: blood build --release --symbols" >&2
    exit 1
fi
names=short
if [[ $sections != *.debug_line* ]]; then
    names=linkage
    echo "$1 has no line table: inlined functions count as their callers"
fi

data=$(mktemp -d)
trap 'rm -rf "$data"' EXIT
TIMEFORMAT='%U %S'
# This machine has no cycle counter, so sample CPU time. A failed program is not worth a profile.
{ time perf record -q -F "$rate" -e task-clock:u --call-graph fp -o "$data/perf" -- "$@" > /dev/null 2> "$data/errors"; } \
    2> "$data/time" || { cat "$data/errors" >&2; echo "$1 failed" >&2; exit 1; }
perf script -i "$data/perf" --no-inline -F ip,sym,dso,dsoff > "$data/samples" 2> /dev/null

python3 - "$(realpath "$1")" "$rows" "$data" "$names" <<'EOF'
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

binary, rows, data, names = sys.argv[1], int(sys.argv[2]), Path(sys.argv[3]), sys.argv[4]


def run(*command, **options):
    return subprocess.run(command, check=True, capture_output=True, text=True, **options).stdout


def short(name):
    """Drop the hashes from a symbol. Symbols keep their package prefix, which debug names don't have."""
    return re.sub(r'^blood\$|(_[0-9a-f]{32,})?\$[0-9a-f]{32}$', '', name)


# perf reports file offsets, and the symbolizer and disassembler want virtual addresses.
segments = [[int(field, 16) for field in line.split()[1:5]]
            for line in run('readelf', '-lW', binary).splitlines() if line.split()[:1] == ['LOAD']]


def address(offset):
    return next(offset - start + virtual for start, virtual, _, size in segments if start <= offset < start + size)


frame = re.compile(r'\s*[0-9a-f]+ (.*?) \((.*?)(?:\+0x([0-9a-f]+))?\)$')
stacks = []
for block in (data / 'samples').read_text().split('\n\n'):
    frames = [frame.match(line) for line in block.splitlines() if line.strip()]
    if frames and all(frames):
        stacks.append([(address(int(f[3], 16)) if f[2] == binary else None, f[1]) for f in frames])
if not stacks:
    sys.exit('no samples; use a longer run')

# A return address belongs to the call before it, so step back one byte in every frame but the first.
wanted = sorted({a - (depth > 0) for stack in stacks for depth, (a, _) in enumerate(stack) if a is not None})
answer = run('llvm-symbolizer-19', f'--obj={binary}', '--inlines', f'--functions={names}',
             input='\n'.join(map(hex, wanted)) + '\n')
places = {}
for a, block in zip(wanted, answer.split('\n\n')):
    lines = block.splitlines()
    places[a] = [(short(name), '' if place.endswith(':0:0') else re.sub(r':\d+$', '', place.rsplit('/', 1)[-1]))
                 for name, place in zip(lines[::2], lines[1::2])]


def frames(a, symbol, caller):
    """The Blood functions at an address, innermost first."""
    return places[a - caller] if a is not None else [(symbol, '')]


here, total, lines, instructions = Counter(), Counter(), Counter(), Counter()
for stack in stacks:
    chain = [frames(a, symbol, depth > 0) for depth, (a, symbol) in enumerate(stack)]
    top = chain[0]
    here[top[0][0]] += 1
    lines[top[0], tuple(name for name, _ in top[1:])] += 1
    if stack[0][0] is not None:
        instructions[stack[0][0]] += 1
    total.update({name for level in chain for name, _ in level})

user, system = map(float, (data / 'time').read_text().split())
print(f'{len(stacks)} samples of user time. The run took {user:.2f} s user and {system:.2f} s system; '
      'system time is not sampled.')


def share(count):
    return f'{count / len(stacks):6.1%}'


def within(names):
    return ' < '.join(names[:3]) + (' < ...' if len(names) > 3 else '')


print('\nFUNCTIONS\n  self   total')
for name, count in here.most_common(rows):
    print(f'{share(count)} {share(total[name])}  {name}')

if any(place for (_, place), _ in lines):
    print('\nLINES\n  self   function, then the functions it was inlined into')
    for ((name, place), outer), count in lines.most_common(rows):
        print(f'{share(count)}  {place or "no line":24} {within((name, *outer))}')

print('\nINSTRUCTIONS\n  self   The cost often belongs to the instruction before the one shown.')
for a, count in instructions.most_common(rows):
    listing = run('llvm-objdump-19', '-d', '--no-show-raw-insn', f'--start-address={a:#x}', f'--stop-address={a + 1:#x}', binary)
    code = ' '.join(listing.splitlines()[-1].partition(':')[2].split())
    code = re.sub(r'blood\$[^+>]*', lambda match: short(match[0]), code)
    (name, place), *outer = places[a]
    print(f'{share(count)}  {a:x}  {code[:60]:60} {place:20} {within((name, *(n for n, _ in outer)))}')
EOF
