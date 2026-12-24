#!/usr/bin/env python3
"""Run identical JavaScript files in a reference engine and others, and compare what they do.

See docs/differential.md. Exit status: 0 all match, 1 any other outcome, 2 usage or setup error.
"""

import argparse
import concurrent.futures
import hashlib
import json
import os
import random
import re
import resource
import selectors
import signal
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CASES = ROOT / "tests/differential/cases"
GENERATED = ROOT / "build/differential"
OUTPUT_LIMIT = 8 << 20
ENVIRONMENT = {"PATH": "/usr/bin:/bin", "LC_ALL": "C.UTF-8", "TZ": "UTC"}
OUTCOMES = ("match", "mismatch", "unsupported", "crash", "timeout", "output_limit", "inconclusive")

# ---------------------------------------------------------------- execution


def spawn(argv, cwd, timeout):
    """Run argv in its own process group and return (status, returncode, stdout, stderr)."""
    process = subprocess.Popen(argv, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                               stderr=subprocess.PIPE, cwd=cwd, env=ENVIRONMENT,
                               start_new_session=True)
    streams = {process.stdout: bytearray(), process.stderr: bytearray()}
    deadline = time.monotonic() + timeout
    status = "exited"
    with selectors.DefaultSelector() as selector:
        for stream in streams:
            selector.register(stream, selectors.EVENT_READ)
        while selector.get_map() and status == "exited":
            ready = selector.select(max(0, deadline - time.monotonic()))
            if not ready:
                status = "timeout"
            for key, _ in ready:
                chunk = os.read(key.fd, 1 << 16)
                if not chunk:
                    selector.unregister(key.fileobj)
                streams[key.fileobj] += chunk
                if len(streams[key.fileobj]) > OUTPUT_LIMIT:
                    status = "output_limit"
    if status == "exited":
        try:
            process.wait(max(0, deadline - time.monotonic()))
        except subprocess.TimeoutExpired:
            status = "timeout"
    try:
        os.killpg(process.pid, signal.SIGKILL)
    except ProcessLookupError:
        pass
    process.wait()
    stdout, stderr = (bytes(streams[s]) for s in (process.stdout, process.stderr))
    process.stdout.close()
    process.stderr.close()
    if status == "exited" and process.returncode < 0:
        status = "signaled"
    return status, process.returncode, stdout, stderr


def snapshot(directory):
    """Describe every path a script left in its working directory."""
    found = {}
    for path in sorted(directory.rglob("*")):
        name = str(path.relative_to(directory))
        if path.is_symlink():
            found[name] = "symlink:" + os.readlink(path)
        elif path.is_file():
            found[name] = "sha256:" + hashlib.sha256(path.read_bytes()).hexdigest()
        else:
            found[name] = "directory" if path.is_dir() else "special"
    return found


def command(engine, path, module):
    return [engine["path"], *(["-m"] if module else engine["script_arguments"]), str(path)]


def identify(path, timeout):
    """quickjs-ng runs any file that parses as a module in module mode unless given --script."""
    engine = {"path": str(path), "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
              "script_arguments": []}
    with tempfile.TemporaryDirectory(prefix="differential-") as cwd:
        script = Path(cwd, "mode.js")
        script.write_text('if (this === undefined) throw "module mode";\n')
        if b"module mode" in spawn(command(engine, script, False), cwd, timeout)[3]:
            forced = engine | {"script_arguments": ["--script"]}
            if spawn(command(forced, script, False), cwd, timeout)[:2] == ("exited", 0):
                return forced
    return engine


REJECTION = "Possibly unhandled promise rejection: "
ERROR = re.compile(r"([\w$]*Error)(?:: (.*))?", re.S)


def parse_error(stderr):
    """Extract the first reported exception. Both engines print it, then indented stack frames."""
    text = stderr.decode("utf-8", "backslashreplace")
    if not text.strip():
        return None
    rejected = text.startswith(REJECTION)
    head = re.split(r"\n(?:    at |\n|$)", text.removeprefix(REJECTION), maxsplit=1)[0]
    error = ERROR.fullmatch(head)
    return {"type": error[1] if error else None,
            "message": (error[2] or "") if error else head,
            "phase": "rejection" if rejected else "runtime"}


MARKER = "hemobyte-phase-probe"
TRIVIA = r"(?>\s|//[^\n]*|/\*.*?\*/)*+"
DIRECTIVE = re.compile(TRIVIA + r"""("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')\s*;?""", re.S)
# The rule of JS_DetectModule in the reference, applied here so every engine gets the same -m.
MODULE = re.compile(rf"(?:#![^\n]*)?{TRIVIA}(?:export\b|import\b(?!{TRIVIA}[.(]))", re.S)


def probe_source(source):
    """Prefix a throw, so code that gets past parsing and linking reports the marker instead."""
    text = source.decode("utf-8", "surrogateescape")
    if text.startswith("#!"):
        text = "//" + text[2:]
    strict, position = False, 0
    while directive := DIRECTIVE.match(text, position):
        strict |= directive[1][1:-1] == "use strict"
        position = directive.end()
    prefix = ('"use strict";' if strict else "") + f'throw "{MARKER}";'
    return (prefix + text).encode("utf-8", "surrogateescape")


def is_early(engine, case, timeout):
    """True when the engine rejects the program before running its first statement."""
    with tempfile.TemporaryDirectory(prefix="differential-") as cwd:
        # A module's relative imports only resolve next to the original file.
        directory = case["path"].parent if case["module"] else cwd
        with tempfile.NamedTemporaryFile(dir=directory, prefix=".differential-probe-",
                                         suffix=case["path"].suffix) as probe:
            probe.write(probe_source(case["path"].read_bytes()))
            probe.flush()
            _, _, _, stderr = spawn(command(engine, probe.name, case["module"]), cwd, timeout)
    return MARKER.encode() not in stderr


def observe(engine, case, timeout):
    started = time.monotonic()
    with tempfile.TemporaryDirectory(prefix="differential-") as cwd:
        status, code, stdout, stderr = spawn(
            command(engine, case["path"], case["module"]), cwd, timeout)
        files = snapshot(Path(cwd))
    seconds = round(time.monotonic() - started, 4)
    error = parse_error(stderr) if status == "exited" else None
    # Any output proves evaluation began, so only silent failures need the second run.
    if error and code and not stdout and error["phase"] == "runtime":
        if is_early(engine, case, timeout):
            error["phase"] = "early"
    return {
        "status": status,
        "exit": code if status == "exited" else None,
        "signal": signal.Signals(-code).name if status == "signaled" else None,
        "error": error,
        "files": files,
        "stdout": stdout.decode("utf-8", "backslashreplace"),
        "stdout_sha256": hashlib.sha256(stdout).hexdigest(),
        "stderr": stderr.decode("utf-8", "backslashreplace"),
        "seconds": seconds,
    }


# --------------------------------------------------------------- comparison


def differences(reference, other):
    """List the observable dimensions that differ, and advisory ones that do not fail a case."""
    found = [name for name in ("status", "exit", "signal", "files")
             if reference[name] != other[name]]
    if reference["stdout_sha256"] != other["stdout_sha256"]:
        found.append("stdout")
    notes = []
    left, right = reference["error"], other["error"]
    if (left is None) != (right is None):
        found.append("error")
    elif left:
        found += ["error_" + name for name in ("type", "phase") if left[name] != right[name]]
        if left["message"] != right["message"]:
            notes.append("error_message")
    return found, notes


def first_stdout_difference(reference, other):
    left, right = (side["stdout"].split("\n") for side in (reference, other))
    for number, pair in enumerate(zip(left + [None], right + [None]), 1):
        if pair[0] != pair[1]:
            return {"line": number, "reference": pair[0], "engine": pair[1]}
    return None


def is_unsupported(observation):
    """Engines decline a program by writing "UnsupportedError: reason" to stderr and exiting 2."""
    return observation["exit"] == 2 and (observation["error"] or {}).get("type") == "UnsupportedError"


def compare(reference, other):
    found, notes = differences(reference, other)
    outcome = "mismatch" if found else "match"
    reason = None
    if reference["status"] != "exited":
        # Agreeing with a crashed or killed reference is not evidence of correct behavior.
        outcome, reason = "inconclusive", "reference " + reference["status"]
    elif reference["exit"] == 101 or reference["stderr"].startswith("blood failure:"):
        outcome, reason = "inconclusive", "reference trapped"
    elif other["status"] != "exited":
        outcome = {"signaled": "crash"}.get(other["status"], other["status"])
    elif other["exit"] == 101 or other["stderr"].startswith("blood failure:"):
        outcome, reason = "crash", f'Blood runtime failure (exit {other["exit"]})'
    elif is_unsupported(other):
        outcome, reason = "unsupported", other["error"]["message"]
    result = {"outcome": outcome, "differences": found, "notes": notes}
    if reason:
        result["reason"] = reason
    if "stdout" in found:
        result["first_stdout_difference"] = first_stdout_difference(reference, other)
    return result


def run_case(case, reference, engines, timeout):
    expected = observe(reference, case, timeout)
    comparisons = []
    repeated = None
    for engine in engines:
        observation = observe(engine, case, timeout)
        result = compare(expected, observation)
        if result["outcome"] not in ("match", "unsupported", "inconclusive"):
            repeated = repeated or observe(reference, case, timeout)
            if differences(expected, repeated)[0]:
                result |= {"outcome": "inconclusive", "reason": "reference is not deterministic"}
        comparisons.append({"engine": engine["path"], **result, "observation": observation})
    return {"case": case["name"], "path": str(case["path"]), "module": case["module"],
            "source_sha256": hashlib.sha256(case["path"].read_bytes()).hexdigest(),
            "reference": expected, "comparisons": comparisons}


# --------------------------------------------------------------- generation

CORE_PRELUDE = """\
function show(v) {
  if (typeof v === "number" && v === 0 && 1 / v < 0) return "number:-0";
  if (typeof v === "function") return "function";
  return typeof v + ":" + v;
}
var trace = "";
function log(tag, v) { trace = trace + tag; return v; }
"""

FULL_PRELUDE = """\
function show(v, depth = 0) {
  if (Object.is(v, -0)) return "-0";
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "bigint") return v + "n";
  if (typeof v === "symbol") return v.toString();
  if (typeof v === "function") return `function ${v.name}/${v.length}`;
  if (v === null || typeof v !== "object") return String(v);
  if (depth > 4) return "...";
  if (v instanceof Error) return v.name;
  if (v instanceof Map) return "Map" + show([...v], depth + 1);
  if (v instanceof Set) return "Set" + show([...v], depth + 1);
  const fields = Reflect.ownKeys(v).map(k => {
    const d = Object.getOwnPropertyDescriptor(v, k);
    const flags = (d.writable ? "w" : "") + (d.enumerable ? "e" : "") + (d.configurable ? "c" : "");
    return `${String(k)}<${flags}>:${"value" in d ? show(d.value, depth + 1) : "accessor"}`;
  });
  return Object.prototype.toString.call(v) + "{" + fields.join(",") + "}";
}
let trace = "";
function log(tag, v) { trace += tag; return v; }
"""


class Generator:
    """Write a terminating program whose every statement reports its result or exception."""

    NUMBERS = ("0", "-0", "1", "-1", "2", "3", "7", "10", "31", "32", "255", "0.1", "0.5", "-1.5",
               "2.5", "1e21", "1e-7", "123456789012345680000", "2147483647", "-2147483648",
               "4294967295", "4294967296", "9007199254740991", "9007199254740993", "5e-324",
               "1.7976931348623157e308", "0.49999999999999994", "NaN", "Infinity", "-Infinity")
    STRINGS = ('""', '"a"', '"b"', '"abc"', '"0"', '" 12 "', '"1e3"', '"0x1f"', '"-0"', '"NaN"',
               '"\\u00e9"', '"\\ud83d\\ude00"', '"10"', '"9"')
    OTHERS = ("true", "false", "null", "undefined")
    BINARY = ("+", "-", "*", "/", "%", "&", "|", "^", "<<", ">>", ">>>", "<", "<=", ">", ">=",
              "==", "!=", "===", "!==", "&&", "||", "??")
    # Only functions whose results the specification fixes exactly.
    MATH = ("abs", "ceil", "floor", "round", "trunc", "sign", "sqrt", "fround", "clz32")

    def __init__(self, profile, seed, index):
        self.random = random.Random(f"{profile}:{seed}:{index}")
        self.full = profile == "full"
        # Message text would leak into later results, so keep only the kind of exception.
        self.caught = ("(e instanceof Error ? e.name : e)" if self.full
                       else '(typeof e === "object" ? "object" : e)')
        self.names = ["a", "b", "c"]
        self.functions = []
        self.counter = 0

    def fresh(self, prefix):
        self.counter += 1
        return f"{prefix}{self.counter}"

    def literal(self):
        pool = self.random.choices((self.NUMBERS, self.STRINGS, self.OTHERS), (6, 3, 2))[0]
        return self.random.choice(pool)

    def expression(self, depth=3):
        pick = self.random
        if depth <= 0 or pick.random() < 0.15:
            return pick.choice(self.names) if pick.random() < 0.5 else f"({self.literal()})"
        sub = lambda: self.expression(depth - 1)
        forms = [
            *[lambda: f"({sub()} {self.binary()} {sub()})"] * 5,
            lambda: f"({pick.choice(('-', '+', '!', '~', 'typeof ', 'void '))}{sub()})",
            lambda: f"({sub()} ? {sub()} : {sub()})",
            lambda: f"({pick.choice(self.names)} = {sub()})",
            lambda: f"({pick.choice(self.names)}{pick.choice(('++', '--'))})",
            lambda: f'log("{pick.choice("xyz")}", {sub()})',
            lambda: f"({sub()}, {sub()})",
        ]
        if self.functions:
            forms.append(lambda: f"{pick.choice(self.functions)}({sub()}, {sub()})")
        if self.full:
            forms += [
                lambda: f"Math.{pick.choice(self.MATH)}({sub()})",
                lambda: f"Math.{pick.choice(('min', 'max', 'imul'))}({sub()}, {sub()})",
                lambda: f"[{sub()}, {sub()}, ...[{sub()}]]",
                # String() fixes when the key converts, where quickjs-ng is known to differ.
                lambda: f"({{k: {sub()}, [String({sub()})]: {sub()}, 1: {sub()}}})",
                # A literal result keeps conversions from recursing until the stack overflows.
                lambda: f"({{valueOf() {{ return log('v', {self.literal()}); }}, toString() {{ return log('s', 't'); }}}})",
                lambda: f"String({sub()}).{pick.choice(self.STRING_CALLS)}",
                lambda: f"Number({sub()}).{pick.choice(self.NUMBER_CALLS)}",
                lambda: f"[{sub()}, {sub()}, {sub()}, {sub()}].{pick.choice(self.ARRAY_CALLS)}",
                lambda: f"`<${{{sub()}}}|${{{sub()}}}>`",
                lambda: f"({sub()})?.{pick.choice(('length', 'k', 'name', '[0]'))}",
                lambda: f"BigInt.asIntN({pick.choice((8, 32, 64))}, BigInt(Math.trunc(Number({sub()}))) {pick.choice('+-*')} {pick.choice((3, 255, 2**65))}n)",
                lambda: f"JSON.stringify({{v: {sub()}, w: [{sub()}]}})",
                lambda: f"new {pick.choice(('Map([[', 'Set([['))}{sub()}, {sub()}]])",
            ]
        return pick.choice(forms)()

    STRING_CALLS = ("length", "charCodeAt(1)", "codePointAt(0)", "slice(-2)", "at(-1)", "trim()",
                    "toUpperCase()", 'padStart(6, "ab")', 'split("")', 'indexOf("a")', "repeat(2)",
                    'replace(/[0-9]+/g, "<$&>")', "match(/(?<d>\\d)|(.)/)")
    NUMBER_CALLS = ("toString(2)", "toString(36)", "toFixed(2)", "toFixed(0)", "toPrecision(3)",
                    "toPrecision(17)", "toExponential(4)", "toString()")
    # Sort strings: how often a comparator or toString runs is up to the engine.
    ARRAY_CALLS = ("map(String).sort()", "map(String).sort((x, y) => x.length - y.length)",
                   "map(x => typeof x)", 'join("-")',
                   "indexOf(NaN)", "includes(NaN)", "flat()", "reverse()", "slice(1, -1)",
                   "reduce((x, y) => x + y)", "findLast(x => x)", "toSpliced(1, 2)")

    def binary(self):
        return self.random.choice(self.BINARY + (("instanceof", "in") if self.full else ()))

    def block(self, depth):
        return " ".join(self.statement(depth - 1) for _ in range(self.random.randint(1, 2)))

    def statement(self, depth=2):
        pick = self.random
        assign = lambda: f"{pick.choice(self.names)} = {self.expression()};"
        if depth <= 0:
            return assign()
        loop = self.fresh("i")
        forms = [
            assign, assign,
            lambda: f"if ({self.expression()}) {{ {self.block(depth)} }} else {{ {self.block(depth)} }}",
            lambda: f"for (let {loop} = 0; {loop} < {pick.randint(1, 4)}; {loop}++) {{ if ({self.expression(1)}) {pick.choice(('break', 'continue'))}; {self.block(depth)} }}",
            lambda: f"try {{ {self.block(depth)} throw {self.expression(1)}; }} catch (e) {{ {pick.choice(self.names)} = {self.caught}; }} finally {{ log('f'); }}",
            lambda: f"switch ({self.expression(1)}) {{ case {self.literal()}: {self.block(depth)} case {self.literal()}: {self.block(depth)} break; default: {assign()} }}",
        ]
        if self.full:
            forms += [
                lambda: f"[{pick.choice(self.names)}, ...{pick.choice(self.names)}] = [{self.expression()}, {self.expression()}];",
                lambda: f"({{k: {pick.choice(self.names)} = {self.expression(1)}}} = {self.expression()});",
                lambda: f"for (const {loop} of [{self.expression()}, {self.expression()}]) {{ {self.names[0]} = {loop}; {self.block(depth)} }}",
            ]
        return pick.choice(forms)()

    def function(self):
        name = self.fresh("f")
        outer, self.names = self.names, self.names + ["p", "q"]
        body = f"function {name}(p, q) {{ {self.block(1)} return {self.expression()}; }}"
        self.names = outer
        self.functions.append(name)
        return body

    def program(self):
        lines = [FULL_PRELUDE if self.full else CORE_PRELUDE]
        lines += [f"var {name} = {self.literal()};" for name in self.names]
        lines += [self.function() for _ in range(self.random.randint(1, 3))]
        for number in range(self.random.randint(5, 10)):
            lines.append(f"try {{ {self.statement()} }} catch (e) "
                         f'{{ print("{number} threw " + {self.caught}); }}')
            shown = ' + " " + '.join(f"show({name})" for name in self.names)
            lines.append(f'print("{number} " + trace + " " + {shown}); trace = "";')
        return "\n".join(lines) + "\n"


def generate(profile, seed, count):
    GENERATED.mkdir(parents=True, exist_ok=True)
    for index in range(count):
        path = GENERATED / f"{profile}-{seed}-{index}.js"
        path.write_text(Generator(profile, seed, index).program())
        yield path


# ------------------------------------------------------------- command line


def executable(value):
    path = Path(value).absolute()
    if not (path.is_file() and os.access(path, os.X_OK)):
        raise argparse.ArgumentTypeError(f"{value} is not an executable file")
    return path


def positive(kind):
    def convert(value):
        number = kind(value)
        if not number > 0:
            raise argparse.ArgumentTypeError("must be positive")
        return number
    return convert


def collect(arguments):
    paths = []
    for given in arguments.inputs or ([] if arguments.generate else [CASES]):
        if given.is_dir():
            paths += sorted(p for p in given.rglob("*")
                            if p.suffix in (".js", ".mjs") and p.is_file())
        elif given.is_file():
            paths.append(given)
        else:
            raise FileNotFoundError(f"{given} does not exist")
    if arguments.generate:
        paths += generate(arguments.profile, arguments.seed, arguments.generate)
    cases = []
    for path in map(Path.absolute, paths):
        name = path.relative_to(ROOT) if path.is_relative_to(ROOT) else path
        source = path.read_text(encoding="utf-8", errors="replace")
        cases.append({"name": str(name), "path": path,
                      "module": arguments.module or path.suffix == ".mjs"
                      or bool(MODULE.match(source))})
    return cases


def describe(comparison):
    parts = [comparison["outcome"]]
    if comparison["outcome"] == "unsupported":
        return " | ".join([*parts, comparison["reason"]])
    if comparison["differences"]:
        parts.append(",".join(comparison["differences"]))
    if "reason" in comparison:
        parts.append(comparison["reason"])
    if line := comparison.get("first_stdout_difference"):
        parts.append(f"line {line['line']}: {str(line['reference'])[:120]!r}"
                     f" became {str(line['engine'])[:120]!r}")
    return " | ".join(parts)


def main():
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("inputs", nargs="*", type=Path,
                        help="JS files or directories (default: tests/differential/cases)")
    parser.add_argument("--reference", type=executable, default=str(ROOT / "build/qjs"))
    parser.add_argument("--engine", type=executable, action="append",
                        help="engine to check, repeatable (default: build/qjs-ng)")
    parser.add_argument("-m", "--module", action="store_true",
                        help="run every input as a module, not only .mjs files and files that"
                             " start with import or export")
    parser.add_argument("--generate", type=positive(int), metavar="N",
                        help="also run N generated programs, or only them without inputs")
    parser.add_argument("--profile", choices=("core", "full"), default="core",
                        help="generated programs use only print, or standard builtins too")
    parser.add_argument("--seed", type=int, default=1)
    parser.add_argument("--timeout", type=positive(float), default=10, metavar="SECONDS")
    parser.add_argument("--memory", type=positive(int), default=1024, metavar="MIB",
                        help="data segment limit of each engine process")
    parser.add_argument("--jobs", type=positive(int), default=os.cpu_count())
    parser.add_argument("--json", metavar="PATH", help="write the full report, - for stdout")
    arguments = parser.parse_args()
    engines = arguments.engine
    try:
        engines = engines or [executable(ROOT / "build/qjs-ng")]
        cases = collect(arguments)
    except (OSError, argparse.ArgumentTypeError) as error:
        parser.error(str(error))
    if not cases:
        parser.error("no JavaScript files found")

    # Children inherit these, which avoids preexec_fn in a threaded process.
    resource.setrlimit(resource.RLIMIT_CORE, (0, resource.getrlimit(resource.RLIMIT_CORE)[1]))
    resource.setrlimit(resource.RLIMIT_DATA,
                       (arguments.memory << 20, resource.getrlimit(resource.RLIMIT_DATA)[1]))

    reference, *engines = [identify(path, arguments.timeout)
                           for path in (arguments.reference, *dict.fromkeys(engines))]
    with concurrent.futures.ThreadPoolExecutor(arguments.jobs) as pool:
        results = list(pool.map(
            lambda case: run_case(case, reference, engines, arguments.timeout), cases))

    summary = {engine["path"]: dict.fromkeys(OUTCOMES, 0) for engine in engines}
    human = sys.stderr if arguments.json == "-" else sys.stdout
    for result in results:
        for comparison in result["comparisons"]:
            summary[comparison["engine"]][comparison["outcome"]] += 1
            if comparison["outcome"] != "match":
                print(f"{result['case']} [{Path(comparison['engine']).name}] "
                      f"{describe(comparison)}", file=human)
    for engine, counts in summary.items():
        print(f"{engine}: " + ", ".join(f"{n} {name}" for name, n in counts.items() if n),
              file=human)

    if arguments.json:
        report = json.dumps({
            "schema": 1,
            "reference": reference,
            "engines": engines,
            "settings": {"timeout": arguments.timeout, "memory_mib": arguments.memory,
                         "output_limit": OUTPUT_LIMIT, "environment": ENVIRONMENT},
            "summary": summary,
            "results": results,
        }, indent=1) + "\n"
        if arguments.json == "-":
            sys.stdout.write(report)
        else:
            Path(arguments.json).write_text(report)
    return any(n for counts in summary.values() for name, n in counts.items() if name != "match")


if __name__ == "__main__":
    sys.exit(main())
