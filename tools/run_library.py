"""Run a program in the C library as the shell runs it, so that tools/release.py can train the library: LIBRARY SOURCE."""
import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'examples' / 'c_host'))
from sandbox import Sandbox, ScriptError

# An indirect eval runs global code, as the shell does. The run then stalls, but only when no job is left.
SCRIPT = '''globalThis.print = (...values) => console.log(...values)
globalThis.scriptArgs = ['program']
;(0, eval)(input)
await new Promise(() => {})'''


async def main(library, source):
    box = Sandbox(library=library, steps=10**12, memory_bytes=1 << 30, stack_slots=1 << 20, native_depth=200, json_bytes=1 << 28, data_bytes=1 << 28)
    try:
        # The same clock and seed give the same counts.
        await box.run(SCRIPT, Path(source).read_text(), seconds=300, log=sys.stdout.write, epoch_ms=1_700_000_000_000, seed=1)
    except ScriptError as error:
        if error.code != 'stalled':
            raise


asyncio.run(main(*sys.argv[1:]))
