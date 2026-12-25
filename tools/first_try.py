"""Does the code that a model writes work the first time? Run the scripts of bench/agents on several engines. See docs/first-try.md."""
import argparse
import collections
import concurrent.futures
import hashlib
import json
import os
import platform
import re
import shlex
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SUITE = ROOT / 'bench' / 'agents'
FILES = ('task.json', 'tools.d.ts', 'tools.js')
TRUTH = 'node'
# TZ and the locale are the same for all. Node would take its default locale from the machine.
ENVIRONMENT = {'PATH': os.environ.get('PATH', os.defpath), 'TZ': 'UTC', 'LANG': 'en_US.UTF-8', 'LC_ALL': 'en_US.UTF-8'}
TIMEOUT = 10
FORBIDDEN = re.compile(r'\b(Intl|Temporal|toLocale\w*|QuickJS|hemobyte|Node\.js|V8|JavaScript|ECMAScript)\b', re.I)

# What a script may use, how to see it in the text, and an expression that is true where the engine has it.
FEATURES = {
    'Intl': (r'\bIntl\.', 'typeof Intl === "object"'),
    'Temporal': (r'\bTemporal\.', 'typeof Temporal === "object"'),
    'time zones': (r'\btimeZone\b|\.toZonedDateTime', '["America/Chicago=06", "Europe/Madrid=13", "Asia/Shanghai=20", "Australia/Sydney=23"].every(z => '
                   'new Date("2026-01-12T12:00:00Z").toLocaleTimeString("en-US", { timeZone: z.split("=")[0], hour: "2-digit", hourCycle: "h23" }) === z.split("=")[1])'),
    'number format by locale': (r'\.toLocaleString\((?![^)]*(?:weekday|month|day|year|hour|dateStyle|timeStyle|timeZone))',
                                '(1234.5).toLocaleString("en-US", { style: "currency", currency: "USD" }) === "$1,234.50"'),
    'date format by locale': (r'\.toLocale(?:Date|Time)String\(|\.toLocaleString\([^)]*(?:weekday|month|day|year|hour|dateStyle|timeStyle|timeZone)',
                              'new Date(0).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "America/New_York" }) === "Wed, Dec 31"'),
    'dates in the style of a language': (r'''["']en-GB["']|["'](?:de|fr|es|it|nl|sv|nb|da|pt|pl)-[A-Z]{2}["']''',
                                         'new Date(0).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) === "1 January 1970"'),
    'localeCompare in the order of a language': (r'\.localeCompare\(', '["b", "a", "C", "\\u00e4"].sort((x, y) => x.localeCompare(y)).join("") === "a\\u00e4bC"'),
    'localeCompare with options': (r'\.localeCompare\((?:[^()]|\([^()]*\))*,', '"a10".localeCompare("a9", undefined, { numeric: true }) > 0 && "a".localeCompare("A", undefined, { sensitivity: "base" }) === 0'),
    'structuredClone': (r'\bstructuredClone\(', 'typeof structuredClone === "function"'),
    'URL': (r'\bnew URL(?:SearchParams)?\(', 'typeof URL === "function"'),
    'TextEncoder or TextDecoder': (r'\bnew Text(?:En|De)coder\(', 'typeof TextEncoder === "function"'),
    'atob or btoa': (r'\b(?:atob|btoa)\(', 'typeof atob === "function"'),
    'crypto': (r'\bcrypto\.', 'typeof crypto === "object"'),
    'queueMicrotask': (r'\bqueueMicrotask\(', 'typeof queueMicrotask === "function"'),
    'setInterval or setImmediate': (r'\bset(?:Interval|Immediate)\(', 'typeof setInterval === "function" && typeof setImmediate === "function"'),
    'AbortController': (r'\bAbort(?:Controller|Signal)\b', 'typeof AbortController === "function"'),
    'fetch': (r'(?<![.\w])fetch\(', 'typeof fetch === "function"'),
    'Buffer': (r'\bBuffer\.', 'typeof Buffer === "function"'),
    'process': (r'\bprocess\.(?:env|stdout|stderr|nextTick|exit|hrtime|argv|memoryUsage)\b', 'typeof process === "object"'),
    'require or import()': (r'\b(?:require|import)\(', 'false'),
    'Object.groupBy or Map.groupBy': (r'\b(?:Object|Map)\.groupBy\(', 'typeof Object.groupBy === "function"'),
    'toSorted, toReversed, toSpliced': (r'\.to(?:Sorted|Reversed|Spliced)\(', 'typeof [].toSorted === "function"'),
    'findLast': (r'\.findLast(?:Index)?\(', 'typeof [].findLast === "function"'),
    'at': (r'\.at\(', 'typeof [].at === "function"'),
    'Set operations': (r'\.(?:union|intersection|difference|symmetricDifference|isSubsetOf|isSupersetOf|isDisjointFrom)\(', 'typeof new Set().union === "function"'),
    'iterator helpers': (r'\.(?:values|keys|entries)\(\)\s*\.(?:map|filter|take|drop|reduce|toArray|forEach|some|every|find|flatMap)\(',
                         'typeof Iterator === "function" && typeof Iterator.prototype.map === "function"'),
    'Array.fromAsync': (r'\bArray\.fromAsync\(', 'typeof Array.fromAsync === "function"'),
    'Promise.withResolvers or Promise.try': (r'\bPromise\.(?:withResolvers|try)\(', 'typeof Promise.withResolvers === "function" && typeof Promise.try === "function"'),
    'regular expression with lookbehind': (r'\(\?<[=!]', 'new RegExp("(?<=a)b").test("ab")'),
    'regular expression with Unicode classes': (r'\\p\{', 'new RegExp("^\\\\p{L}+$", "u").test("é")'),
}


def text_of(path):
    return path.read_text(encoding='utf-8')


def tasks(options):
    found = sorted(p for p in (SUITE / options.set).iterdir() if p.is_dir())
    return [p for p in found if not options.task or p.name in options.task]


def program(task):
    """What every engine runs: the host as a function, called with the task, its tools and the script."""
    now = json.loads(text_of(task / 'task.json'))['now']
    made = text_of(task / 'tools.js').strip().removesuffix(';')
    return f'{text_of(SUITE / "host.js").rstrip()}({json.dumps({"now": now})}, (\n{made}\n), {json.dumps(text_of(task / "script.js"))});\n'


def prompt_of(name):
    """The file with the system prompt that the plan gives to a task."""
    return next((t['prompt'] for group in json.loads(text_of(SUITE / 'plan.json')).values() for t in group if t['id'] == name), 'prompt.md')


def conversation(task):
    """The prompt for the author of the script, as a system prompt and the message of the user."""
    declared = text_of(task / 'tools.d.ts').strip()
    known = json.loads(text_of(task / 'task.json'))
    now = datetime.fromisoformat(known['now'])
    prompt = text_of(SUITE / prompt_of(task.name)).replace('{{tools}}', declared).replace('{{example}}', names(declared)[0])
    prompt = prompt.replace('{{now}}', f'{now:%A}, {now.day} {now:%B %Y, %H:%M} UTC')
    return f'<system>\n{prompt.strip()}\n</system>\n\n<user>\n{known["request"].strip()}\n</user>\n'


def names(declared):
    return re.findall(r'^\s{2,}(\w+)\(', declared[declared.index('declare const tools'):], re.M)


# Check and freeze


def check(options):
    """Say what is wrong with the files of a task. Runs only its tools, never a script."""
    faults = 0
    for task in tasks(options):
        wrong = [f'{f} is missing' for f in FILES if not (task / f).is_file()]
        if not wrong:
            try:
                known = json.loads(text_of(task / 'task.json'))
                declared = names(text_of(task / 'tools.d.ts'))
                wrong += [f'task.json: no {k}' for k in ('request', 'now', 'writes', 'expect') if k not in known]
                datetime.fromisoformat(known['now'])
                source = f'const made = (\n{text_of(task / "tools.js").strip().removesuffix(";")}\n)(() => 0); console.log(JSON.stringify(Object.keys(made)))'
                done = subprocess.run(['node', '-e', source], capture_output=True, text=True, env=ENVIRONMENT)
                made = json.loads(done.stdout) if done.returncode == 0 else wrong.append(f'tools.js: {done.stderr.strip()[-200:]}') or []
                if made and sorted(made) != sorted(declared):
                    wrong.append(f'tools.js has {made} and tools.d.ts {declared}')
                wrong += [f'task.json: writes names {w}' for w in known['writes'] if w not in declared]
            except (ValueError, KeyError, IndexError) as error:
                wrong.append(f'{type(error).__name__}: {error}')
            for name in FILES:
                wrong += [f'{name} says {m[0]}' for m in FORBIDDEN.finditer(text_of(task / name))]
            if re.search(r'\bnew Date\b|\bDate\.|Math\.random', text_of(task / 'tools.js')):
                wrong.append('tools.js uses Date or Math.random')
        if options.scripts and not (task / 'script.js').is_file():
            wrong.append('script.js is missing')
        for fault in wrong:
            print(f'{task.name}: {fault}')
        faults += bool(wrong)
    print(f'{len(tasks(options))} tasks, {faults} with faults')
    return faults > 0


def conversations(options):
    options.out.mkdir(parents=True, exist_ok=True)
    for task in tasks(options):
        (options.out / f'{task.name}.md').write_text(conversation(task), encoding='utf-8')
    print(f'{len(tasks(options))} conversations in {options.out}')
    return 0


def digests(chosen):
    shared = [SUITE / f for f in ('authors.md', 'writers.md', 'judges.md', 'prompt.md', 'prompt-short.md', 'rules.md', 'host.js', 'plan.json')]
    paths = shared + [p for p in sorted((SUITE / chosen).rglob('*')) if p.is_file()]
    return ''.join(f'{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.relative_to(ROOT)}\n' for p in paths)


def freeze(options):
    path = SUITE / f'{options.set}.sha256'
    if path.exists():
        sys.exit(f'{path} exists: the set is frozen')
    path.write_text(digests(options.set))
    print(f'{path}: {len(digests(options.set).splitlines())} files')
    return 0


# Run


def execute(argv, source, directory):
    path = Path(directory) / 'script.js'
    path.write_text(source, encoding='utf-8')
    try:
        done = subprocess.run([*argv, str(path)], stdin=subprocess.DEVNULL, capture_output=True, env=ENVIRONMENT, cwd=directory, timeout=TIMEOUT)
    except subprocess.TimeoutExpired:
        return {'end': 'timeout', 'error': f'did not end within {TIMEOUT} s'}
    for line in done.stdout.decode(errors='replace').splitlines():
        if line.startswith('OUTCOME '):
            return json.loads(line.removeprefix('OUTCOME '))
    return {'end': 'died', 'exit': done.returncode, 'error': (done.stderr or done.stdout).decode(errors='replace').strip()[-400:]}


def plain(text):
    """Any Unicode space counts as a plain space: engines carry different versions of the locale data."""
    return re.sub(r'[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]', ' ', text)


def result(outcome, writes):
    """What the user gets: the answer and the changes made through tools, in any order."""
    if outcome['end'] != 'returned':
        return None
    return hashlib.sha256(json.dumps([plain(outcome['answer']), sorted([n, plain(a)] for n, a in outcome['calls'] if n in writes)]).encode()).hexdigest()[:16]


def probe(argv):
    source = f'(globalThis.print ?? console.log)("OUTCOME " + JSON.stringify([{", ".join(f"(() => {{ try {{ return {e}; }} catch {{ return false; }} }})()" for _, e in FEATURES.values())}]));'
    with tempfile.TemporaryDirectory() as directory:
        found = execute(argv, source, directory)
    if not isinstance(found, list):
        sys.exit(f'{shlex.join(argv)}: cannot probe it: {found}')
    return [name for name, has in zip(FEATURES, found) if not has]


def run(options):
    engines = dict(options.engine)
    if TRUTH not in engines:
        sys.exit(f'name {TRUTH} with --engine: it decides what is right')
    path = SUITE / f'{options.set}.sha256'
    if not path.exists() or path.read_text() != digests(options.set):
        sys.exit(f'{path} does not match the files. Nothing runs before the set is frozen.')
    chosen = tasks(options)
    record = {
        'started': datetime.now(timezone.utc).isoformat(timespec='seconds'), 'set': options.set, 'frozen': hashlib.sha256(path.read_bytes()).hexdigest(),
        'machine': platform.platform(),
        'engines': {n: {'argv': a, 'sha256': hashlib.sha256(Path(a[0]).read_bytes()).hexdigest(), 'lacks': probe(a)} for n, a in engines.items()},
    }

    def one(task):
        source, found = program(task), {}
        with tempfile.TemporaryDirectory(prefix='first-try-') as directory:
            for name, argv in engines.items():
                found[name] = execute(argv, source, directory)
            found['again'] = execute(engines[TRUTH], source, directory)
        return found

    with concurrent.futures.ThreadPoolExecutor(max(1, (os.cpu_count() or 2) - 1)) as pool:
        record['outcomes'] = dict(zip((t.name for t in chosen), pool.map(one, chosen)))
    options.out.parent.mkdir(parents=True, exist_ok=True)
    options.out.write_text(json.dumps(record, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    return report(options, record)


# Report


def results_of(record, name):
    writes = json.loads(text_of(SUITE / record['set'] / name / 'task.json'))['writes']
    return {engine: result(outcome, writes) for engine, outcome in record['outcomes'][name].items()}, writes


def judge(record, looked):
    """How each engine did on each script: right, wrong, exception or limit. The second value has the scripts without a right result."""
    verdicts, broken = {}, {}
    for name, found in record['outcomes'].items():
        results, _ = results_of(record, name)
        right = set(looked.get(name, {}).get('right', []))
        if results[TRUTH] and results[TRUTH] == results['again']:
            right.add(results[TRUTH])
        if not right:
            broken[name] = looked.get(name, {}).get('why') or f'{TRUTH}: {found[TRUTH].get("error") or found[TRUTH]["end"]}'
            continue
        for engine in record['engines']:
            end = found[engine]['end']
            verdicts[name, engine] = ('right' if results[engine] in right else 'wrong') if end == 'returned' else 'exception' if end in ('threw', 'syntax') else 'limit'
    return verdicts, broken


def cases(options):
    """Write what the second look sees: every script whose results differ, with the results in an order that says nothing about the engine."""
    record = json.loads(text_of(options.record))
    found = []
    for name in record['outcomes']:
        results, writes = results_of(record, name)
        different = {r: engine for engine, r in results.items() if r}
        node = results[TRUTH] if results[TRUTH] == results['again'] else None
        if len(different) < 2 and node:
            continue
        task = SUITE / record['set'] / name
        shown = {}
        for digest in sorted(different):
            outcome = record['outcomes'][name][different[digest]]
            shown[digest] = {'answer': json.loads(outcome['answer']), 'changes': [[n, json.loads(a)] for n, a in sorted(outcome['calls']) if n in writes]}
        found.append({'id': name, 'request': json.loads(text_of(task / 'task.json'))['request'], 'expect': json.loads(text_of(task / 'task.json'))['expect'],
                      'reference': node, 'results': shown})
    options.out.write_text(json.dumps(found, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'{len(found)} scripts for the second look in {options.out}')
    return 0


def used(script):
    return [name for name, (pattern, _) in FEATURES.items() if re.search(pattern, script)]


def report(options, record=None):
    record = record or json.loads(text_of(options.record))
    path = SUITE / f'{record["set"]}-second-look.json'
    looked = json.loads(text_of(path)) if path.exists() else {}
    verdicts, broken = judge(record, looked)
    before, _ = judge(record, {})
    scripts = {name: used(text_of(SUITE / record['set'] / name / 'script.js')) for name in record['outcomes']}
    groups = collections.defaultdict(list)
    for name in record['outcomes']:
        groups[prompt_of(name)].append(name)
    print(f'{len(scripts)} scripts, {len(broken)} broken. Second look: {"done" if looked else "not done"}')
    for prompt, group in sorted(groups.items()):
        decided = [name for name in group if name not in broken]
        print(f'\n{prompt}: {len(group)} scripts, {len(decided)} with a right result')
        print(f'{"engine":26} {"right":>12} {"wrong":>6} {"exception":>10} {"limit":>6} {"same as Node":>13}   scripts that use something it lacks')
        for engine, about in record['engines'].items():
            count = collections.Counter(verdicts[name, engine] for name in decided)
            lacking = sum(bool(set(scripts[name]) & set(about['lacks'])) for name in decided)
            print(f'{engine:26} {count["right"]:>4} {count["right"] / max(1, len(decided)):7.1%} {count["wrong"]:>6} {count["exception"]:>10} {count["limit"]:>6} '
                  f'{sum(before.get((name, engine)) == "right" for name in decided):>13}   {lacking}')
    for engine, about in record['engines'].items():
        reasons = collections.defaultdict(list)
        for name in scripts:
            if name not in broken and verdicts[name, engine] != 'right':
                error = record['outcomes'][name][engine].get('error', '')
                lacking = sorted((f for f in scripts[name] if f in about['lacks']), key=lambda f: not any(word in error for word in f.split()))
                reasons[f'lacks {lacking[0]}' if lacking else 'other'].append(name)
        print(f'\n{engine}: {sum(map(len, reasons.values()))} not right')
        for reason, failed in sorted(reasons.items(), key=lambda r: -len(r[1])):
            print(f'  {len(failed):3} {reason}')
            for name in failed if options.names else []:
                outcome = record['outcomes'][name][engine]
                print(f'      {name} {verdicts[name, engine]}: {(outcome.get("error") or outcome.get("answer", ""))[:150]}')
    print(f'\nhow many scripts use a feature: {", ".join(f"{p} ({len(g)})" for p, g in sorted(groups.items()))}')
    for feature, _ in collections.Counter(f for found in scripts.values() for f in found).most_common():
        counts = ' '.join(f'{sum(feature in scripts[name] for name in group):4}' for _, group in sorted(groups.items()))
        print(f'  {counts} {feature}; missing in: {", ".join(e for e, a in record["engines"].items() if feature in a["lacks"]) or "none"}')
    for name, why in broken.items():
        print(f'broken: {name}: {why[:200]}')
    return 0


def named_command(text):
    name, _, command = text.partition('=')
    argv = shlex.split(command)
    if not name or not argv:
        raise argparse.ArgumentTypeError('use NAME=COMMAND')
    found = Path(argv[0]) if '/' in argv[0] else next((Path(d) / argv[0] for d in os.environ['PATH'].split(':') if (Path(d) / argv[0]).is_file()), None)
    if not found or not found.is_file():
        raise argparse.ArgumentTypeError(f'{argv[0]}: no such program')
    return name, [str(found.resolve()), *argv[1:]]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='action', required=True)
    for action, function, about in (('check', check, 'look for faults in the files of the tasks'), ('conversations', conversations, 'write what the author of each script sees'),
                                    ('freeze', freeze, 'record the digest of every file; nothing runs before'), ('run', run, 'run every script on every engine'),
                                    ('cases', cases, 'write what the second look sees'), ('report', report, 'print the report of a record again')):
        command = commands.add_parser(action, help=about)
        command.set_defaults(function=function)
        command.add_argument('--set', default='tasks', help='directory in bench/agents (default: tasks)')
        command.add_argument('--task', action='append', help='only this task; repeat for more')
        command.add_argument('--names', action='store_true', help='show each script that is not right')
        if action == 'check':
            command.add_argument('--scripts', action='store_true', help='each task must have its script')
        if action in ('conversations', 'run', 'cases'):
            command.add_argument('--out', type=Path, required=True)
        if action == 'run':
            command.add_argument('--engine', action='append', type=named_command, required=True, metavar='NAME=COMMAND', help='repeat for each engine')
        if action in ('report', 'cases'):
            command.add_argument('record', type=Path)
    options = parser.parse_args()
    return int(options.function(options))


if __name__ == '__main__':
    sys.exit(main())
