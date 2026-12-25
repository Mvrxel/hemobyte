"""Write the task files that the hosts read. usage: tasks.py QJS OUT NAME..."""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def field(text):
    data = text.encode()
    return b'%d\n%s\n' % (len(data), data)


def pack(name, source, answer='', input='null', tools=(), calls=()):
    """A task: a script, its input, its tools as (name, sync), and the calls that it must make as (tool, arguments, reply, reject)."""
    data = field(name) + field(source) + field(input) + field(answer) + b'%d\n' % len(tools)
    for tool, sync in tools:
        data += b'%d\n' % sync + field(tool)
    data += b'%d\n' % len(calls)
    for tool, arguments, reply, reject in calls:
        data += b'%d\n%d\n' % (tool, reject) + field(arguments) + field(reply)
    return data


def record(qjs, name):
    """Run a script once with its JavaScript tools in QuickJS's shell. Return its task file and what happened."""
    tools = HERE / 'tools' / f'{name}.js'
    done = subprocess.run([qjs, '--std', HERE / 'record.js', HERE / 'scripts' / f'{name}.js', *[tools] * tools.exists()],
                          capture_output=True, text=True, timeout=60)
    if done.returncode or done.stderr or not done.stdout.startswith('{'):
        sys.exit(f'{name}: {done.stdout[:2000]}{done.stderr[:2000]}')
    task = json.loads(done.stdout)
    return pack(name, task['source'], task['answer'], task['input'], [(t['name'], t['sync']) for t in task['tools']],
                [(c['tool'], c['args'], c['reply'], c['reject']) for c in task['calls']]), task
