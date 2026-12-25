"""Link the release binary with the code of the interpreter loop laid out in 64-byte lines.

release.py's linker wrapper runs this for the link: align.py ASSEMBLY [LINKER ARGUMENT ...]. ASSEMBLY is the program as link-time
optimization wrote it. docs/release.md says why it matters."""
import re
import subprocess
import sys
import tempfile
from collections import Counter
from pathlib import Path

LINE = 64
# A block with this many jumps to it is the end of many cases of the loop.
SHARED = 5
LABEL = re.compile(r'(\.LBB\w+):')
JUMP = re.compile(r'\s+j\w+\s+(\.LBB\w+)')
STOP = re.compile(r'\s+(jmpq?|retq?|ud2)\b')
DISPATCH = re.compile(r'\s+jmpq\s+\*%r')


def run(*command):
    done = subprocess.run([str(c) for c in command], capture_output=True, text=True)
    if done.returncode:
        sys.exit(f'align.py: {command[0]} failed\n{done.stderr}')


def split(program):
    """Return the text before the main loop, its label, its lines, and the text after them."""
    found = list(re.finditer(r'^blood\$hemobyte_hb\.window\$\w+:.*\n', program, re.M))
    if len(found) != 1:
        sys.exit(f'align.py: expected one main loop, found {len(found)}')
    end = program.index('\n.Lfunc_end', found[0].end())
    return program[:found[0].start()], found[0][0], program[found[0].end():end].split('\n'), program[end:]


def shared(loop):
    """Return the first line of each shared block, and the line after the jump that ends its code. Of several in a row, only the first counts."""
    jumps = Counter(m[1] for line in loop if (m := JUMP.match(line)))
    blocks, block = [], None
    for i, line in enumerate(loop):
        if block is None and (label := LABEL.match(line)) and jumps[label[1]] >= SHARED:
            block = i
        if STOP.match(line) and block is not None:
            blocks.append((block, i + 1))
            block = None
    if sum(bool(DISPATCH.match(loop[end - 1])) for _, end in blocks) != 1:
        sys.exit('align.py: expected one shared block that jumps to the cases of the main loop. If the loop now has several on '
                 'purpose, change this step.')
    return blocks


def assemble(directory, program, blocks, padded):
    """Assemble with a new line of code after each jump that is always taken, and before the padded blocks. Return the object, and
    where each block starts and ends in the loop."""
    head, name, loop, tail = program
    start, end = {b: i for i, (b, _) in enumerate(blocks)}, {e: i for i, (_, e) in enumerate(blocks)}
    lines = []
    for i, line in enumerate([*loop, '']):
        if i in end:
            lines.append(f'.Lalign_end{end[i]}:')
        # The assembler pads with instructions that do nothing. Only those before a padded block can ever run.
        if i and STOP.match(loop[i - 1]) or i in padded:
            lines.append('\t.p2align 6')
        if i in start:
            lines.append(f'.Lalign_start{start[i]}:')
        lines.append(line)
    # The linker drops a section with the flag "e".
    table = ['\n\t.section .hemobyte_align,"e",@progbits',
             *(f'\t.long .Lalign_{part}{i}-.Lalign_loop' for i in range(len(blocks)) for part in ('start', 'end')), '']
    source, obj, offsets = (directory / n for n in ('program.s', 'program.o', 'offsets'))
    source.write_text('\n'.join([f'{head}\t.p2align 6\n{name}.Lalign_loop:', *lines]) + tail + '\n'.join(table))
    run('clang-19', '-c', source, '-o', obj)
    run('llvm-objcopy-19', '--dump-section', f'.hemobyte_align={offsets}', obj)
    data = offsets.read_bytes()
    values = [int.from_bytes(data[i:i + 4], 'little') for i in range(0, len(data), 4)]
    return obj, list(zip(values[::2], values[1::2]))


def align(directory, assembly):
    """Assemble the program so that no shared block runs over the end of a line, and return the object."""
    program = split(assembly.read_text())
    blocks, padded = shared(program[2]), set()
    while True:
        obj, places = assemble(directory, program, blocks, padded)
        # A block longer than a line starts one. Padding moves what follows in the same run, so look again after adding some.
        cut = {block for (block, _), (start, end) in zip(blocks, places) if start % LINE and start // LINE != (end - 1) // LINE}
        if not cut:
            return obj
        padded |= cut


def words(arguments):
    """The linker arguments, with those from response files, and without the bitcode that the object replaces."""
    for a in arguments:
        if a.startswith('@'):
            yield from words(Path(a[1:]).read_text().split())
        elif not a.startswith('-') and Path(a).is_file() and Path(a).read_bytes()[:4] == b'BC\xc0\xde':
            continue
        else:
            yield a


if __name__ == '__main__':
    with tempfile.TemporaryDirectory(prefix='align-', dir=Path(sys.argv[1]).parent) as scratch:
        run('clang-19', align(Path(scratch), Path(sys.argv[1])), *words(sys.argv[2:]))
