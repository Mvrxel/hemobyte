"""Run the published snippets from the repository root after building the hosts."""
import re
import subprocess
from pathlib import Path


def blocks(path, language):
    return re.findall(rf'^```{language}\n(.*?)^```', Path(path).read_text(), re.M | re.S)


def check(command, expected, **kwargs):
    output = subprocess.check_output(command, text=True, **kwargs).strip()
    if output != expected:
        raise SystemExit(f'{command}: expected {expected!r}, got {output!r}')


for path in ['README.md', 'docs/quickstart.md']:
    check(['python3', '-'], '42', input=blocks(path, 'python')[0])
check(['node', '--input-type=module-typescript'], '42', cwd='wasm', input=blocks('README.md', 'ts')[0])
check(['node', '--input-type=module'], blocks('README.md', 'text')[0].strip(),
      cwd='wasm', input=blocks('README.md', 'js')[0])
check(['node', '--input-type=module'], '42', cwd='wasm', input=blocks('docs/quickstart.md', 'js')[0])
check(['node', '--input-type=module'], '[ { id: 17, cents: 500 } ] 0\nTypeError 1\n1 1',
      cwd='wasm', input='\n'.join(blocks('docs/refunds.md', 'js')))
subprocess.run(['cc', '-std=c11', '-Ibuild', '-x', 'c', '-', '-Lbuild', '-lhemobyte',
                '-Wl,-rpath,$ORIGIN', '-o', 'build/readme-c'], text=True, check=True, input=blocks('README.md', 'c')[0])
check(['build/readme-c'], '42')
check(['build/hemobyte', '-e', 'print(6 * 7)'], '42')
