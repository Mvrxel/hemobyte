#!/usr/bin/env python3
"""Split hemobyte.wasm into the engine and what only Intl, Temporal and the locale methods need.

wasm_split.py LINKED ENGINE INTL: LINKED comes from wasm-ld with --emit-relocs. Its symbols and relocations say which
functions and which constants nothing outside LATE reaches. Those go to INTL, a module that fills in the memory and the
function table of a running engine. Every address stays as it is, so the parts together are the module that was linked, without what
only those functions of the C library need that wasm/src never calls.
"""
import gzip
import hashlib
import re
import subprocess
import sys
import tempfile
from bisect import bisect_right
from collections import defaultdict
from pathlib import Path

# The functions that lead from the engine to the second part, by a pattern over their whole name. Those that install Intl and
# Temporal stay, so that a script can look at the objects or freeze them all and does not load the second part.
LATE = re.compile(r"""blood\$hb_hb\.(?!\w*_install[\$_])(
    temporal_\w* | intl_\w* | dtf_\w* | IntlTag\.\w* | Vm\.(intl_\w* | temporal_\w* | number_locale_\w*)
)(\$|$)""", re.X)
CALLS = set(re.findall(r'\b(?:hb|blood)_\w+', ''.join(path.read_text() for path in Path(__file__).parents[1].glob('wasm/src/*.js'))))
GAP = 16        # A segment costs about as much as so many bytes that nobody needs.


class Reader:
    def __init__(self, data, at=0):
        self.data, self.at = data, at

    def byte(self):
        self.at += 1
        return self.data[self.at - 1]

    def number(self, signed=False):
        value = shift = 0
        while True:
            byte = self.byte()
            value |= (byte & 127) << shift
            shift += 7
            if byte < 128:
                return value - (1 << shift) if signed and byte & 64 else value

    def bytes(self, size):
        self.at += size
        return self.data[self.at - size:self.at]

    def text(self):
        return self.bytes(self.number()).decode()


def called(body):
    """The exports without the functions that the package never calls. wasm-opt then finds nothing that needs them."""
    reader, rows = Reader(body), []
    for _ in range(reader.number()):
        start = reader.at
        name = reader.text()
        reader.byte(), reader.number()
        if not name.startswith(('hb_', 'blood_')) or name in CALLS:
            rows.append(body[start:reader.at])
    return number(len(rows)) + b''.join(rows)


def number(value):
    out = bytearray()
    while value > 127:
        out.append(value & 127 | 128)
        value >>= 7
    return bytes(out + bytes([value]))


def signed(value):
    out = bytearray()
    while not -64 <= value < 64:
        out.append(value & 127 | 128)
        value >>= 7
    return bytes(out + bytes([value & 127]))


def sections(data):
    """[(id, name of a custom section, content)]"""
    if data[:8] != b'\0asm\1\0\0\0':
        raise ValueError('not a WebAssembly module')
    reader, out = Reader(data, 8), []
    while reader.at < len(data):
        kind = reader.byte()
        body = reader.bytes(reader.number())
        name = ''
        if kind == 0:
            inner = Reader(body)
            name = inner.text()
            body = body[inner.at:]
        out.append((kind, name, body))
    return out


def join(parts):
    out = bytearray(b'\0asm\1\0\0\0')
    for kind, name, body in parts:
        if kind == 0:
            body = number(len(name)) + name.encode() + body
        out += bytes([kind]) + number(len(body)) + body
    return bytes(out)


def segments(body):
    """[(address, content)] of a data section that has only active segments at constant addresses."""
    reader, out = Reader(body), []
    for _ in range(reader.number()):
        if reader.number() != 0 or reader.byte() != 0x41:
            raise ValueError('unexpected data segment')
        at = reader.number(signed=True)
        if reader.byte() != 0x0b:
            raise ValueError('unexpected data segment')
        out.append((at, reader.bytes(reader.number())))
    return out


def data_section(rows):
    return number(len(rows)) + b''.join(b'\0\x41' + signed(at) + b'\x0b' + number(len(text)) + text for at, text in rows)


class Linked:
    """The graph of functions ('f', index) and constants ('d', index of the symbol) in a linked module."""
    def __init__(self, data):
        self.sections = [(kind, name, called(body) if kind == 7 else body) for kind, name, body in sections(data)]
        body = self.body
        reader = Reader(body(2))
        for _ in range(reader.number()):
            reader.text(), reader.text()
            if reader.byte() != 0:
                raise ValueError('expected only functions as imports')
            reader.number()
        self.imports = Reader(body(2)).number()
        self.code = self.spans(body(10), lambda reader: None)
        self.data = self.spans(body(11), lambda reader: (reader.number(), reader.byte(), reader.number(), reader.byte()))
        self.symbols = self.read_symbols()
        self.names = {index: name for kind, name, index, _, _ in self.symbols if kind == 0}
        self.exports = self.read_exports()
        self.edges = defaultdict(set)
        starts = [at for at, _ in self.code]
        for at, target in self.relocations('reloc.CODE'):
            self.edges['f', bisect_right(starts, at) - 1 + self.imports].add(target)
        # Equal constants of several objects can share a place, so more than one symbol can own a pointer in them.
        owners = sorted((self.data[segment][0] + at, size, i) for i, (kind, _, segment, at, size) in enumerate(self.symbols) if kind == 1 and size)
        starts, longest = [row[0] for row in owners], max(row[1] for row in owners)
        for at, target in self.relocations('reloc.DATA'):
            found = [i for start, size, i in owners[bisect_right(starts, at - longest):bisect_right(starts, at)] if at < start + size]
            if not found:
                raise ValueError('a pointer outside of every constant')
            for i in found:
                self.edges['d', i].add(target)

    def body(self, kind, name=''):
        return next(body for k, n, body in self.sections if (k, n) == (kind, name))

    @staticmethod
    def spans(body, head):
        reader, out = Reader(body), []
        for _ in range(reader.number()):
            head(reader)
            size = reader.number()
            out.append((reader.at, size))
            reader.at += size
        return out

    def read_symbols(self):
        reader, out = Reader(self.body(0, 'linking')), []
        if reader.number() != 2:
            raise ValueError('unknown version of the linking section')
        while reader.at < len(reader.data):
            table, end = reader.byte() == 8, reader.number()
            end += reader.at
            for _ in range(reader.number() if table else 0):
                kind, flags = reader.byte(), reader.number()
                missing = flags & 0x10
                if kind == 1:
                    name = reader.text()
                    out.append((kind, name, *((0, 0, 0) if missing else (reader.number(), reader.number(), reader.number()))))
                else:
                    index = reader.number()
                    out.append((kind, reader.text() if kind != 3 and (flags & 0x40 or not missing) else '', index, 0, 0))
            reader.at = end
        return out

    def relocations(self, name):
        reader = Reader(self.body(0, name))
        reader.number()
        for _ in range(reader.number()):
            kind, at, index = reader.byte(), reader.number(), reader.number()
            if kind in (3, 4, 5, 8, 9, 11, 14, 15, 16, 17, 21, 22, 23):
                reader.number(signed=True)
            symbol = self.symbols[index]
            if symbol[0] == 0:
                yield at, ('f', symbol[2])
            elif symbol[0] == 1:
                yield at, ('d', index)

    def read_exports(self):
        reader, out = Reader(self.body(7)), []
        for _ in range(reader.number()):
            reader.text()
            kind, index = reader.byte(), reader.number()
            if kind == 0:
                out.append(('f', index))
        return out

    def needed(self, late=()):
        """What the exports reach without a call of a late function."""
        seen, todo = set(self.exports), list(self.exports)
        while todo:
            for target in self.edges.get(todo.pop(), ()):
                if target not in seen and not (target[0] == 'f' and target[1] in late):
                    seen.add(target)
                    todo.append(target)
        return seen


def split(linked, engine, intl):
    module = Linked(linked.read_bytes())
    defined = range(module.imports, module.imports + len(module.code))
    late = {i for i in defined if LATE.match(module.names[i])}
    needed, wanted = module.needed(late), module.needed()
    moved = sorted(module.names[i] for i in defined if ('f', i) not in needed)
    if not late or late & {i for kind, i in module.exports}:
        raise ValueError('the late functions are missing or exported')
    largest = max(size for i, (kind, _, _, _, size) in enumerate(module.symbols) if ('d', i) in needed)
    if largest > 65536:
        raise ValueError(f'a table of {largest:,} bytes would stay with the engine, so a function that is not in LATE uses it')

    # Bytes that belong only to constants of the second part leave the first, and those that nothing wants leave both.
    gone = [bytearray(size) for _, size in module.data]
    for value in (2, 1, 0):     # Equal constants can share bytes, and then the first part needs them.
        for i, (kind, _, segment, at, size) in enumerate(module.symbols):
            if kind == 1 and size and value == (0 if ('d', i) in needed else 1 if ('d', i) in wanted else 2):
                gone[segment][at:at + size] = bytes([value]) * size

    keep = [part for part in module.sections if part[1] != 'linking' and not part[1].startswith('reloc.')]
    with tempfile.TemporaryDirectory() as folder:
        whole, names, one, two = (Path(folder) / name for name in ['whole.wasm', 'names', 'one.wasm', 'two.wasm'])
        whole.write_bytes(join(keep))
        names.write_text('\n'.join(moved))
        subprocess.run(['wasm-split', whole, f'--split-funcs=@{names}', '--import-namespace=engine', '--placeholder-namespace=late',
                        '-o1', one, '-o2', two], check=True)
        first, second = sections(one.read_bytes()), sections(two.read_bytes())
    rows = segments(next(body for kind, _, body in first if kind == 11))
    if [(at, len(text)) for at, text in rows] != [(at, len(text)) for at, text in segments(module.body(11))]:
        raise ValueError('wasm-split moved the data')
    parts = [[], []]
    for (at, text), flags in zip(rows, gone):
        for run in re.finditer(rb'\x00+|\x01+', flags):
            parts[flags[run.start()]] += pieces(at + run.start(), text[run.start():run.end()])
    first, second = name_table(first, second, 'late ' + hashlib.sha256(module.body(10) + module.body(11)).hexdigest()[:16])
    engine.write_bytes(join(with_data(first, parts[0])))
    intl.write_bytes(join(with_data(second, parts[1])))
    for path in (engine, intl):
        print(f'{path}: {path.stat().st_size:,} bytes, {len(gzip.compress(path.read_bytes(), 9)):,} with gzip')


def name_table(first, second, table):
    """Name the table that wasm-split has added, for the stubs and later what replaces them. Only parts of one build fit."""
    reader = Reader(next(body for kind, _, body in first if kind == 7))
    _, old = reader.number(), None
    while reader.at < len(reader.data):
        name, start = reader.text(), reader.at
        if (reader.byte(), reader.number()) == (1, 1):
            old, new = (number(len(text)) + text for text in (name.encode(), table.encode()))
            exports = reader.data[:start - len(old)] + new + reader.data[start:]
    if not old:
        raise ValueError('wasm-split exports no table for the stubs')
    imports, own = next(body for kind, _, body in second if kind == 2), number(6) + b'engine'
    if imports.count(own + old + b'\1') != 1:
        raise ValueError('the second part does not import the table')
    imports = imports.replace(own + old + b'\1', own + new + b'\1')
    return ([(kind, name, exports if kind == 7 else body) for kind, name, body in first],
            [(kind, name, imports if kind == 2 else body) for kind, name, body in second])


def pieces(at, text):
    """Memory starts as zeros, so longer runs of them need no segment."""
    return [(at + run.start(), run[0]) for run in re.finditer(rb'[^\0](?:\0{0,%d}[^\0])*' % (GAP - 1), text, re.S)]


def with_data(parts, rows):
    parts = [part for part in parts if part[0] not in (0, 11, 12)]
    return parts + [(11, '', data_section(rows))]


if __name__ == '__main__':
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    split(*map(Path, sys.argv[1:]))
