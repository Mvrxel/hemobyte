"""Link the release binary once more with the interpreter loop's dispatch block inside one 64-byte cache line.

release.py's linker wrapper runs this after the link: align.py OBJECT ORDER [LINKER ARGUMENT ...]. OBJECT is the machine code
that link-time optimization made, and ORDER is the function order. docs/release.md says why it matters."""
import re
import subprocess
import sys
import tempfile
from pathlib import Path

LINE = 64
# Every instruction of a script goes through the block, which picks its case from a table. Other tables are smaller. The bound
# check before the jump tells how large a table is. An opcode is one byte, so a larger constant there is another comparison,
# such as one with a value's tag.
CASES = range(64, 256)


def run(*command):
    done = subprocess.run([str(c) for c in command], capture_output=True, text=True)
    if done.returncode:
        sys.exit(f'align.py: {command[0]} failed\n{done.stderr}')
    return done.stdout


def dispatch(obj):
    """Return the section of the main loop, and where its dispatch block starts and ends there."""
    sections = set(re.findall(r'\.text\S*hemobyte_hb\.window\$[0-9a-f]+', run('llvm-readelf-19', '-SW', obj)))
    if len(sections) != 1:
        sys.exit(f'align.py: expected one section for the main loop, found {sorted(sections)}')
    section = sections.pop()
    listing = run('llvm-objdump-19', '-d', '--no-show-raw-insn', '-j', section, obj)
    code = [(int(at, 16), text) for at, text in re.findall(r'^\s*([0-9a-f]+):\s+(\S.*?)\s*$', listing, re.M)]
    ends = []
    for i, (_, text) in enumerate(code):
        if re.match(r'jmpq?\s+\*%r', text):
            bounds = [int(n, 16) for _, t in code[max(0, i - 10):i] for n in re.findall(r'^cmp\w*\s+\$0x([0-9a-f]+),', t)]
            if any(n in CASES for n in bounds):
                ends.append(code[i + 1][0])
    if len(ends) != 1:
        sys.exit(f'align.py: expected one dispatch block in the main loop, found {len(ends)}. If the loop now has several on '
                 'purpose, change this step in tools/release.py and tools/align.py.')
    end = ends[0]
    targets = {int(to, 16) for _, text in code for to in re.findall(r'^j\w+\s+(?:0x)?([0-9a-f]+)\b', text)}
    # Cases jump back to different places in the block. The first one within a line of its end starts it.
    inside = [t for t in targets if end - LINE <= t < end]
    if not inside:
        sys.exit('align.py: nothing jumps to the dispatch block of the main loop')
    return section, min(inside), end


def words(arguments):
    """The linker arguments, with those from response files, and without the bitcode that OBJECT replaces."""
    for a in arguments:
        if a.startswith('@'):
            yield from words(Path(a[1:]).read_text().split())
        elif not a.startswith('-') and Path(a).is_file() and Path(a).read_bytes()[:4] == b'BC\xc0\xde':
            continue
        else:
            yield a


def link(obj, order, arguments, offset=None):
    """Link again with the block at this offset in its line, by default in the middle of the free space."""
    section, start, end = dispatch(obj)
    if offset is None:
        offset = (LINE - (end - start)) // 2
    names = order.read_text().splitlines()
    loop = section[section.index('blood$'):]
    with tempfile.TemporaryDirectory(prefix='align-') as directory:
        moved, source, pad, functions = (Path(directory) / n for n in ('loop.o', 'pad.s', 'pad.o', 'order'))
        run('llvm-objcopy-19', '--set-section-alignment', f'{section}=1', obj, moved)
        # The padding starts a line, and the main loop follows it without a gap.
        source.write_text('.section .text.hot.hemobyte_pad,"ax",@progbits\n.globl hemobyte_pad\n.p2align 6\nhemobyte_pad:\n'
                          f'.fill {LINE + (offset - start) % LINE}, 1, 0xcc\n')
        run('clang-19', '-c', source, '-o', pad)
        functions.write_text('\n'.join(['hemobyte_pad', loop, *(n for n in names if n != loop)]) + '\n')
        replaced = [f'-Wl,--symbol-ordering-file={functions}' if a.startswith('-Wl,--symbol-ordering-file=') else a for a in words(arguments)]
        run('clang-19', moved, pad, *replaced, '-Wl,--undefined=hemobyte_pad')
    check(obj, section, start, end, Path(arguments[arguments.index('-o') + 1]), offset)


def check(obj, section, start, end, program, offset):
    """Find the block in the finished program and check its address."""
    with tempfile.TemporaryDirectory(prefix='align-') as directory:
        text = Path(directory) / 'text'
        run('llvm-objcopy-19', '-O', 'binary', f'--only-section={section}', '--set-section-flags', f'{section}=alloc', obj, text)
        block = text.read_bytes()[start:end]
    data, places = program.read_bytes(), []
    at = data.find(block)
    while at >= 0:
        places.append(at)
        at = data.find(block, at + 1)
    if len(places) != 1:
        sys.exit(f'align.py: found the dispatch block {len(places)} times in {program}')
    for at, address, size in re.findall(r'^\s*LOAD\s+(0x[0-9a-f]+)\s+(0x[0-9a-f]+)\s+\S+\s+(0x[0-9a-f]+)', run('llvm-readelf-19', '-lW', program), re.M):
        if int(at, 16) <= places[0] < int(at, 16) + int(size, 16):
            place = places[0] - int(at, 16) + int(address, 16)
            if place % LINE != offset:
                sys.exit(f'align.py: the dispatch block starts at {place:#x}, not {offset} bytes into a cache line')
            return
    sys.exit('align.py: the dispatch block is in no segment')


if __name__ == '__main__':
    link(Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:])
