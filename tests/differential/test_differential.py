"""Check the runner with real engines and with engines that fail on purpose.

Run from anywhere: python3 tests/differential/test_differential.py
Needs build/qjs and build/qjs-ng.
"""

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
QJS = ROOT / "build/qjs"
NG = ROOT / "build/qjs-ng"

# What differs between the pinned references. docs/differential.md explains each one.
UPSTREAM = {
    "06_length.js": ["stdout"],
    "09_mutation.js": ["stdout"],
    "11_proxy_chain.js": ["exit", "stdout", "error"],
    "array-from-async-close.js": ["stdout"],
    "array-from-async-order.js": ["stdout"],
    "array_from_iterator.js": ["stdout"],
    "assign_to_call.js": ["exit", "stdout", "error"],
    "array_ends.js": ["stdout"],
    "array_steps.js": ["stdout"],
    "async-generator-drain.js": ["stdout"],
    "bigint_fraction_order.js": ["stdout"],
    "bigint_messages.js": ["stdout"],
    "bytes-static.mjs": ["stdout"],
    "computed_key_order.js": ["stdout"],
    "constructor_keys.js": ["stdout"],
    "cyclic_labels.js": ["exit", "stdout", "error"],
    "default-arrow-template.js": ["exit", "stdout", "error"],
    "dynamic-error-order.js": ["stdout"],
    "error_messages.js": ["stdout"],
    "eval_completion.js": ["stdout"],
    "for-await-errors.js": ["stdout"],
    "function_positions.js": ["stdout"],
    "generator_messages.js": ["stdout"],
    "generator_steps.js": ["stdout"],
    "host_globals.js": ["stdout"],
    "import_syntax_errors.js": ["stdout"],
    "iterator_prototype.js": ["exit", "stdout", "error"],
    "iterator_receivers.js": ["exit", "stdout", "error"],
    "json_parse.js": ["stdout"],
    "locale_compare.js": ["stdout"],
    "loop_iterators.js": ["stdout"],
    "math_sum_precise.js": ["stdout"],
    "nested_frames.js": ["stdout"],
    "operator_positions.js": ["stdout"],
    "print_objects.js": ["stdout"],
    "print_values.js": ["stdout"],
    "promise-keyed.js": ["stdout"],
    "promise-try-order.js": ["stdout"],
    "proxy_for_in.js": ["stdout"],
    "proxy_for_in_parent.js": ["stdout"],
    "proxy_integrity.js": ["stdout"],
    "restricted_writes.js": ["stdout"],
    "shell-helpers.js": ["stdout"],
    "spread_failed_step.js": ["stdout"],
    "stack_overflow.js": ["error_type"],
    "string_spread.js": ["stdout"],
    "symbol-replace-limit.js": ["stdout"],
    "syntax_error_positions.js": ["stdout"],
    "system_modules.mjs": ["exit", "stdout", "error"],
    "typed_index_immutable.js": ["stdout"],
    "typed_index_messages.js": ["stdout"],
    "view_out_of_bounds.js": ["stdout"],
}

# A parser that reports a syntax error only when execution reaches the statement.
LAZY_PARSER = f"""#!{sys.executable}
import subprocess, sys
source = open(sys.argv[-1]).read()
for statement in source.split(";"):
    result = subprocess.run(["{QJS}", "-e", statement])
    if result.returncode:
        sys.exit(result.returncode)
"""


class DifferentialTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.directory = Path(temporary.name)

    def write(self, name, text):
        path = self.directory / name
        path.write_text(text)
        path.chmod(0o755)
        return path

    def engine(self, body):
        return self.write("engine", f"#!/bin/bash\nqjs={QJS}\n{body}\n")

    def patched(self, javascript):
        patch = self.write("patch.js", javascript)
        return self.engine(f'exec $qjs -I {patch} "$@"')

    def compare(self, *arguments, status):
        process = subprocess.run([sys.executable, ROOT / "tools/differential.py", "--json", "-",
                                  *map(str, arguments)], capture_output=True, text=True)
        self.assertEqual(process.returncode, status, process.stderr)
        return {Path(result["case"]).name: result["comparisons"][0]
                for result in json.loads(process.stdout)["results"]}

    def compare_one(self, source, engine, *arguments, status=1, name="case.js"):
        path = self.write(name, source)
        return self.compare(path, "--engine", engine, *arguments, status=status)[name]

    def test_references_agree_on_the_cases(self):
        self.compare("--engine", NG, status=0)
        self.compare("--engine", QJS, status=0)

    def test_references_differ_only_as_documented(self):
        results = self.compare(HERE / "upstream", "--engine", NG, status=1)
        self.assertEqual({name: result["differences"] for name, result in results.items()},
                         UPSTREAM)

    def test_generated_programs_are_reproducible_and_agree(self):
        for profile in ("core", "full"):
            arguments = ("--generate", 60, "--profile", profile, "--seed", 7, "--engine", NG)
            first = self.compare(*arguments, status=0)
            self.assertEqual(len(first), 60)
            sources = {name: (ROOT / "build/differential" / name).read_text() for name in first}
            self.compare(*arguments, status=0)
            for name, source in sources.items():
                self.assertEqual((ROOT / "build/differential" / name).read_text(), source)

    def test_faulty_builtins_are_detected(self):
        faults = {
            "Math.round = x => Math.floor(x + 0.5)": "numbers.js",
            "const f = Number.prototype.toString; Number.prototype.toString = function (r) "
            "{ return r === undefined || r === 10 ? String(+this.toPrecision(15)) : f.call(this, r); }"
            "; const s = String; globalThis.String = Object.assign(v => typeof v === 'number' "
            "&& isFinite(v) ? s(+v.toPrecision(15)) : s(v), s)": "numbers.js",
            "const f = Array.prototype.sort; Array.prototype.sort = function (c) "
            "{ return f.call(this.reverse(), c); }": "objects.js",
            "Object.assign = (t, s) => { for (const k of Object.keys(s)) t[k] = s[k]; return t; }":
                "side_effects.js",
        }
        for fault, case in faults.items():
            with self.subTest(fault):
                result = self.compare(HERE / "cases/full" / case, "--engine", self.patched(fault),
                                      status=1)[case]
                self.assertEqual((result["outcome"], result["differences"]),
                                 ("mismatch", ["stdout"]))

    def test_generated_programs_detect_faults(self):
        rounding = self.patched("Math.round = x => Math.floor(x + 0.5)")
        self.compare("--generate", 150, "--profile", "full", "--engine", rounding, status=1)
        negative_zero = self.engine('$qjs "$@" | sed "s/number:-0/number:0/g"')
        self.compare("--generate", 20, "--engine", negative_zero, status=1)

    def test_each_kind_of_failure_has_its_own_outcome(self):
        unsupported = 'echo "UnsupportedError: {}" >&2; exit {}'
        scenarios = [
            # source, faulty engine, outcome, differences
            ('print("a");', '$qjs "$@" | tr a b', "mismatch", ["stdout"]),
            ('print("a");', 'printf a', "mismatch", ["stdout"]),
            ('print("a"); throw 1;', '$qjs "$@"; exit 0', "mismatch", ["exit"]),
            ('null.x;', '$qjs "$@" 2>/dev/null', "mismatch", ["error"]),
            ('null.x;', '$qjs "$@" 2> >(sed s/TypeError/RangeError/ >&2); exit 1',
             "mismatch", ["error_type"]),
            ('Promise.reject(new Error("x"));', '$qjs "$@" 2> >(sed "s/^Possibly.*: E/E/" >&2); exit 1',
             "mismatch", ["error_phase"]),
            ('print("a");', 'touch leaked; exec $qjs "$@"', "mismatch", ["files"]),
            ('print("a");', '$qjs "$@"; kill -SEGV $$', "crash", ["status", "exit", "signal"]),
            ('print("a");', '$qjs "$@"; exit 101', "crash", ["exit"]),
            ('print("a");', '$qjs "$@"; echo "blood failure: trap" >&2; exit 1', "crash", ["exit", "error"]),
            ('print("a");', '$qjs "$@"; sleep 60', "timeout", ["status", "exit"]),
            ('print("a");', 'yes', "output_limit", ["status", "exit", "stdout"]),
            ('print("a");', unsupported.format("classes", 2), "unsupported",
             ["exit", "stdout", "error"]),
            # Near misses of the convention stay mismatches.
            ('print("a");', unsupported.format("classes", 1), "mismatch",
             ["exit", "stdout", "error"]),
            ('print("a");', 'echo "TypeError: classes" >&2; exit 2', "mismatch",
             ["exit", "stdout", "error"]),
            ('print("a");', 'exit 2', "mismatch", ["exit", "stdout"]),
        ]
        for source, body, outcome, differences in scenarios:
            with self.subTest(body):
                timeout = 1 if outcome == "timeout" else 10
                result = self.compare_one(source, self.engine(body), "--timeout", timeout)
                self.assertEqual((result["outcome"], result["differences"]), (outcome, differences))
                if outcome == "unsupported":
                    self.assertEqual(result["reason"], "classes")

    def test_late_syntax_error_is_a_phase_mismatch(self):
        lazy = self.write("engine", LAZY_PARSER)
        result = self.compare_one("var a = 1; a +;", lazy)
        self.assertEqual(result["differences"], ["error_phase"])
        self.assertEqual(result["observation"]["error"]["phase"], "runtime")

    def test_phase_probe_reads_directives_modules_and_comments(self):
        cases = [
            ("case.js", '#!/x\n/* "a" */ "use strict";\nvar public;', "early"),
            ("case.js", '// "use strict"\nvar public; null.x;', "runtime"),
            ("case.js", 'eval("1 +");', "runtime"),
            ("case.mjs", 'import { a } from "./other.mjs"; a();', "early"),
            ("case.mjs", 'import "./other.mjs"; null.x;', "runtime"),
        ]
        self.write("other.mjs", "export {};")
        for name, source, phase in cases:
            with self.subTest(source):
                result = self.compare_one(source, NG, status=0, name=name)
                self.assertEqual(result["observation"]["error"]["phase"], phase)
        self.assertEqual(list(self.directory.glob(".differential-probe-*")), [])

    def test_scripts_stay_sloppy_and_imports_select_modules(self):
        # quickjs-ng alone would run the first as a strict module.
        for source, expected in (("print(this === undefined);", "false\n"),
                                 ("// import\nimport('x').catch(() => print(typeof this));", "object\n"),
                                 ("/* */ export {}; print(this === undefined);", "true\n")):
            with self.subTest(source):
                result = self.compare_one(source, NG, status=0)
                self.assertEqual(result["observation"]["stdout"], expected)

    def test_unreliable_references_are_inconclusive(self):
        source = 'print("a");'
        for body in ("kill -SEGV $$", "exit 101", "echo $RANDOM$RANDOM", "sleep 60"):
            with self.subTest(body):
                reference = self.engine(body)
                result = self.compare_one(source, QJS, "--reference", reference, "--timeout", 1)
                self.assertEqual(result["outcome"], "inconclusive")

    def test_missing_files_are_usage_errors(self):
        for arguments in (["--engine", "/missing"], ["/missing.js"], [self.directory]):
            process = subprocess.run([sys.executable, ROOT / "tools/differential.py", *arguments],
                                     capture_output=True)
            self.assertEqual(process.returncode, 2)


if __name__ == "__main__":
    unittest.main()
