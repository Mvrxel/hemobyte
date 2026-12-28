"""Run the published snippets from the repository root after building the hosts."""
import os
import re
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory


def blocks(path, language):
    return re.findall(rf'^```{language}\n(.*?)^```', Path(path).read_text(), re.M | re.S)


def check(command, expected, **kwargs):
    output = subprocess.check_output(command, text=True, **kwargs).strip()
    if output != expected:
        raise SystemExit(f'{command}: expected {expected!r}, got {output!r}')


setup = '.agents/skills/using-hemobyte/SKILL.md'
with TemporaryDirectory(dir='build') as tmp:
    # Reproduce the wheel layout with the local build, without fetching a release.
    package = Path(tmp) / 'hemobyte'
    package.mkdir()
    (package / '__init__.py').symlink_to(Path('examples/c_host/sandbox.py').resolve())
    (package / 'libhemobyte.so').symlink_to(Path('build/libhemobyte.so').resolve())
    for path in ['README.md', 'docs/quickstart.md', 'docs/python.md']:
        check(['python3', '-'], "New regressions: ['cart']", cwd=tmp, input=blocks(path, 'python')[0])
check(['node', '--input-type=module-typescript'], "New regressions: [ 'cart' ]", cwd='wasm', input=blocks('README.md', 'ts')[0])
check(['node', '--input-type=module'], blocks('README.md', 'text')[0].strip(),
      cwd='wasm', input=blocks('README.md', 'js')[0])
for path in ['docs/quickstart.md', 'wasm/README.md', setup]:
    check(['node', '--input-type=module'], "New regressions: [ 'cart' ]", cwd='wasm', input=blocks(path, 'js')[0])
resuming = '.agents/skills/resuming-hemobyte/SKILL.md'
check(['node', '--input-type=module'], blocks(resuming, 'text')[0].strip(), cwd='wasm', input=blocks(resuming, 'js')[0])
check(['node', '--input-type=module'], blocks('docs/approvals.md', 'text')[0].strip(),
      cwd='wasm', input='\n'.join(blocks('docs/approvals.md', 'js')))
check(['node', '--input-type=module'], "[ { order: 17, name: 'Ann' } ]", cwd='wasm', input=blocks('docs/harness.md', 'js')[0])
with TemporaryDirectory(dir='wasm') as tmp:
    adding = '.agents/skills/adding-code-mode/SKILL.md'
    for name, block in zip(['code-mode.mjs', 'demo.mjs'], blocks(adding, 'js')):
        (Path(tmp) / name).write_text(block)
    check(['node', 'demo.mjs'], blocks(adding, 'text')[0].strip(), cwd=tmp)
subprocess.run(['cc', '-std=c11', '-Ibuild', '-x', 'c', '-', '-Lbuild', '-lhemobyte',
                '-Wl,-rpath,$ORIGIN', '-o', 'build/readme-c'], text=True, check=True, input=blocks('README.md', 'c')[0])
check(['build/readme-c'], '42')
check(['build/hemobyte', '-e', 'print(6 * 7)'], '42')
with TemporaryDirectory() as tmp:
    # Another project fetches the engine from Git. It gets a repository of its own, because Git refuses one of another user.
    origin = Path(tmp) / 'origin'
    shutil.copytree('engine', origin / 'engine')
    git = ['git', '-C', str(origin), '-c', 'user.name=check', '-c', 'user.email=check@localhost']
    for command in [['init', '-q'], ['add', '.'], ['commit', '-qm', 'The engine']]:
        subprocess.run([*git, *command], check=True)
    commit = subprocess.check_output([*git, 'rev-parse', 'HEAD'], text=True).strip()
    (Path(tmp) / 'package.blood').write_text('Package { name: "app", src: "src", entry: "app.main", caps: [.Stdio] }')
    (Path(tmp) / 'src').mkdir()
    app, slim = blocks('examples/embed/README.md', 'blood')[:2]
    (Path(tmp) / 'src/app.blood').write_text(app)
    env = os.environ | {'BLOOD_PKG_ALLOW_LOCAL': '1'}
    subprocess.run(['blood', 'pkg', 'add', origin.as_uri(), '--rev', commit, '--path', 'engine', '--name', 'hb'], cwd=tmp, env=env, check=True)
    check(['blood', 'run'], '42.0', cwd=tmp, env=env)
    # The same without Intl. Only then do its tables stay out of the program.
    head, limits = slim.split('    // the other functions')[0], 'hb.Limits { steps: 100_000'
    (Path(tmp) / 'src/app.blood').write_text(app.replace(head.split('\n')[0] + '\n', head).replace(limits, limits + ', intl: false'))
    check(['blood', 'build', '--release', '-o', 'app'], 'ok: built app.main -> app', cwd=tmp, env=env)
    check(['./app'], '42.0', cwd=tmp)
    size = (Path(tmp) / 'app').stat().st_size
    if size > 5_000_000:
        raise SystemExit(f'a program without Intl has {size:,} bytes')
