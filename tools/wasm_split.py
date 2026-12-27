#!/usr/bin/env python3
"""wasm_split.py LINKED ENGINE INTL EXTRAS

Use symbols and relocations from wasm-ld --emit-relocs to move functions and constants that only one part reaches.
Each part fills in the memory and function table of a running engine, at the original addresses.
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

# Keep the installers of Intl and Temporal so reading the objects or freezing them does not load the tables.
LATE = re.compile(r"""blood\$hb_hb\.(?!\w*_install[\$_])(
    temporal_\w* | intl_\w* | dtf_\w* | IntlTag\.\w* | Vm\.(intl_\w* | temporal_\w* | number_locale_\w*)
)(\$|$)""", re.X)
EXTRAS = {
    'state': 'hb_save_state hb_resume hb_resume_profile hb_resume_session hb_resume_cell hb_vm_save hb_vm_load hb_state_needs_intl',
    # Installing or freezing the web globals does not call their implementations.
    'URLs': 'Vm.web_url Vm.params_call',
    'text codecs': 'Vm.web_text',
    'structured clone': 'Vm.structured_clone',
    'source checks': 'hb_names hb_check hb_check_cell',
    'variable forecast': 'Vm.reaches Vm.reaches_value',
    'idle strings': 'Vm.variables Vm.variable_value Vm.take_out Vm.put_back',
    # Giving up a parked call also happens during error recovery. Only goOn is explicit.
    'resume a call': 'Vm.go_on',
    'buffers': '''Vm.quick_buffer Vm.quick_typed Vm.quick_typed_new atomics_call typed_call view_call buffer_call
                  shared_buffer_call uint8_base64 Heap.quick_view Heap.add_view Heap.attach_buffer Heap.detach_buffer
                  Heap.view_range quick_range ViewKind.typed_name show_typed''',
    # Sandbox runs an ordinary script as the default export of a module.
    'modules': '''Parser.import_clause Parser.module_request Parser.import_expression Parser.export_list Vm.data_entry
                  Vm.make_namespace Vm.import_format Vm.ensure_module Vm.import_job Vm.import_meta Vm.defer_job
                  Vm.eval_module Vm.dynamic_import module_source_call''',
    'types': '''Parser.skip_annotation Parser.skip_generics Parser.erase_with Parser.skip_overload Parser.type_operand
                Parser.no_name Parser.skip_as Parser.skip_heritage Parser.skip_return_type Parser.type_module_item
                Parser.typed_item Parser.skip_field_type Parser.skip_call_types Parser.skip_class_member Parser.typed_param
                Parser.skip_this Parser.skip_type_entry Parser.at_text Parser.at_typed_method Parser.erased_statement
                Parser.skip_modifiers Parser.type_statement''',
    'realms': 'shadow_call',
    'bigints': '''Vm.big_arithmetic Vm.big_text Vm.big_failure Vm.read_big Vm.write_big Heap.long_steps Heap.long_step Wide.from_big bigint_call checked_parse bigint_convert
                  Wide.to_big Heap.checked_result Heap.let_go checked_text format_text big_limbs big_cmp_num big_neg show_big std.bigint.big_to_str''',
    # Keep small additions, products, shifts and divisions here. Even formatting a duration uses them.
    'shared bigints': '''std.bigint.BigInt.sub std.bigint.big_bit_op std.bigint.div_rem_norm
                         std.bigint.mul_slice std.bigint.sqr_slice''',
    'classes': '''Emitter.class_value Emitter.class_field Parser.class_definition Vm.class_instruction Vm.private_instruction
                  Parser.resolve_private Emitter.default_super Emitter.run_fields''',
    'decorators': '''Parser.decorators Parser.decorated_declaration Vm.decorate Vm.decorator_call Vm.run_initializers
                     Parser.export_decorated Emitter.decorated_initializer''',
    'generators': 'Vm.resume_generator generator_call Vm.generator_drain Vm.delegate Vm.new_generator',
    'regexp': 'ReParser.class_v ReParser.modifiers ReParser.string_node ClassSet.string_property rx_escape',
    'normalization': 'other_mapping',
    'properties': 'other_edges script_index',
    'weak references': 'weak_ref_call registry_call',
    'iterator zip': 'Vm.iterator_zip Vm.zip_close_all',
    # Backreferences and Greek final sigma, not ordinary case-insensitive character classes.
    'case rules': 'canonicalize string_cased_neighbor',
}
CALLS = set(re.findall(r'\b(?:hb|blood)_\w+', ''.join(path.read_text() for path in Path(__file__).parents[1].glob('wasm/src/*.js'))))
GAP = 16        # A segment costs about as much as so many bytes that nobody needs.
LAZY = 64 * 1024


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


def data_section(rows, pending=()):
    active = b''.join(b'\0\x41' + signed(at) + b'\x0b' + number(len(text)) + text for at, text in rows)
    passive = b''.join(b'\1' + number(len(text)) + text for _, text, _ in pending)
    return number(len(rows) + len(pending)) + active + passive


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
        self.segments = segments(body(11))
        file_spans = self.spans(body(11), lambda reader: (reader.number(), reader.byte(), reader.number(), reader.byte()))
        file_starts = [at for at, _ in file_spans]
        self.readonly = set()
        self.references = defaultdict(list)
        self.symbols = self.read_symbols()
        self.names = {index: name for kind, name, index, _, _ in self.symbols if kind == 0}
        self.public = self.read_exports()
        self.exports = [('f', index) for index in self.public.values()]
        self.edges = defaultdict(set)
        starts = [at for at, _ in self.code]
        for at, target in self.relocations('reloc.CODE'):
            self.edges['f', bisect_right(starts, at) - 1 + self.imports].add(target)
        # Equal constants of several objects can share a place, so more than one symbol can own a pointer in them.
        owners = sorted((self.segments[segment][0] + at, size, i) for i, (kind, _, segment, at, size) in enumerate(self.symbols) if kind == 1 and size)
        self.exclusive = set()
        end = 0
        for j, (start, size, i) in enumerate(owners):
            if start >= end and (j + 1 == len(owners) or start + size <= owners[j + 1][0]):
                self.exclusive.add(i)
            end = max(end, start + size)
        starts, longest = [row[0] for row in owners], max(row[1] for row in owners)
        # Only relocation sites count segment headers. Ownership and addends are in linear memory.
        for file_at, target in self.relocations('reloc.DATA'):
            segment = bisect_right(file_starts, file_at) - 1
            offset = file_at - file_starts[segment]
            if segment < 0 or offset >= file_spans[segment][1]:
                raise ValueError('a pointer outside of every segment')
            address = self.segments[segment][0] + offset
            found = [i for start, size, i in owners[bisect_right(starts, address - longest):bisect_right(starts, address)] if address < start + size]
            if not found:
                raise ValueError('a pointer outside of every constant')
            for i in found:
                self.edges['d', i].add(target)
        # An addend can put a reference to a neighbouring symbol inside an otherwise private table.
        for i, refs in self.references.items():
            _, _, segment, at, size = self.symbols[i]
            for _, _, _, offset in refs:
                if not 0 <= offset < size:
                    target = self.segments[segment][0] + at + offset
                    start, length, other = owners[bisect_right(starts, target) - 1]
                    if start <= target < start + length:
                        self.exclusive.discard(other)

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
            section, end = reader.byte(), reader.number()
            end += reader.at
            if section == 5:  # segment info
                for i in range(reader.number()):
                    if reader.text() == '.rodata':
                        self.readonly.add(i)
                    reader.number(), reader.number()
            for _ in range(reader.number() if section == 8 else 0):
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
            offset = 0
            if kind in (3, 4, 5, 8, 9, 11, 14, 15, 16, 17, 21, 22, 23):
                offset = reader.number(signed=True)
            symbol = self.symbols[index]
            if symbol[0] == 0:
                yield at, ('f', symbol[2])
            elif symbol[0] == 1:
                self.references[index].append((name, kind, at, offset))
                yield at, ('d', index)

    def read_exports(self):
        reader, out = Reader(self.body(7)), {}
        for _ in range(reader.number()):
            name = reader.text()
            kind, index = reader.byte(), reader.number()
            if kind == 0:
                out[name] = index
        return out

    def needed(self, late=()):
        """What the exports reach without a call of a late function."""
        seen = {e for e in self.exports if e[1] not in late}
        todo = list(seen)
        while todo:
            for target in self.edges.get(todo.pop(), ()):
                if target not in seen and not (target[0] == 'f' and target[1] in late):
                    seen.add(target)
                    todo.append(target)
        return seen


def partitions(module):
    wanted = module.needed()
    functions = {i for kind, i in wanted if kind == 'f'}
    by_name = defaultdict(set)
    for i in functions:
        name = module.names[i].removeprefix('blood$').removeprefix('hb_hb.').split('$')[0]
        by_name[re.sub('_[0-9a-f]{20,}$', '', name)].add(i)
    roots = {'intl': {i for i in functions if LATE.match(module.names[i])}, 'extras': set()}
    if not roots['intl']:
        raise ValueError('no reachable Intl functions')
    for feature, names in EXTRAS.items():
        for name in names.split():
            if not by_name[name]:
                raise ValueError(f'{feature}: missing or unreachable function {name}')
            roots['extras'].update(by_name[name])
    # Give each part its own entry points. Anything reachable from two parts stays with the engine.
    groups = {name: wanted - module.needed(entries) for name, entries in roots.items()}
    # Only saving and loading call intl_pass, but it belongs with the full image in Intl.
    # A full VM has already loaded Intl, and restoring one loads it before reading its tables.
    groups['extras'] -= {('f', i) for i in by_name['Vm.intl_pass']}
    if groups['intl'] & groups['extras']:
        raise ValueError('a late entry point is reachable only through another late part')
    return groups, wanted


# A script that formats a date should not pay to copy all the currency names into its memory.
# Leave large constants in the module until the first instruction that takes their address.
# If a pointer lives in another constant, guard the address of that constant instead.
def waiting(module, group, owners):
    users = defaultdict(set)
    for source, targets in module.edges.items():
        for target in targets:
            users[target].add(source)
    code = module.body(10)
    rows = module.segments
    for kind, i in sorted(group):
        if kind != 'd' or i not in module.exclusive:
            continue
        _, _, segment, at, size = module.symbols[i]
        if size <= LAZY or segment not in module.readonly:
            continue
        if module.edges.get((kind, i)):
            continue  # wasm-split can relocate pointers inside a table.
        base, data = rows[segment]
        text = data[at:at + size]
        if not text[0] or bytes(GAP) in text:
            continue  # Leave sparse tables to pieces().
        refs = module.references[i]
        sources = users[kind, i]
        # A single R_WASM_MEMORY_ADDR_I32 in a private read-only descriptor, e.g. Rows.
        if len(sources) == len(refs) == 1 and refs[0][:2] == ('reloc.DATA', 5) and not refs[0][3]:
            source, = sources
            if source not in group or source[1] not in module.exclusive:
                continue
            if module.symbols[source[1]][2] not in module.readonly:
                continue
            refs, sources = module.references[source[1]], users[source]
        if not refs or not sources <= group or any(k != 'f' for k, _ in sources):
            continue
        # LLVM LangRef, Pointer Aliasing Rules: a load based only on another global cannot
        # read this object. wasm-ld assigns neighbours after instruction selection; a merged
        # global with overlapping symbols fails the exclusive test above.
        # R_WASM_MEMORY_ADDR_SLEB, without an addend, on i32.const. Never guess from a numeric address.
        if any(section != 'reloc.CODE' or reloc != 4 or offset or code[pos - 1] != 0x41
               for section, reloc, pos, offset in refs):
            continue
        owners[segment][at:at + size] = bytes(size)
        yield base + at, text, [pos - 1 for _, _, pos, _ in refs]


def edit_code(parts, edit):
    result = []
    for kind, name, body in parts:
        if kind == 10:
            reader = Reader(body)
            count = reader.number()
            out = bytearray(number(count))
            for _ in range(count):
                size = reader.number()
                start = reader.at
                function = edit(start, reader.bytes(size))
                out += number(len(function)) + function
            body = bytes(out)
        result.append((kind, name, body))
    return result


def guard(parts, tables):
    # wasm-split keeps functions containing memory.init in the first module. Carry the relocation
    # through it as i64.const <site>; drop and fill in the copy when the segment numbers are known.
    sites = defaultdict(bytes)
    for group in tables:
        for index, (address, _, positions) in enumerate(group):
            for pos in positions:
                # The first byte is nonzero, read-only and initially zero. memory.init is all or nothing.
                sites[pos] += (b'\x41' + signed(address) + b'\x2d\0\0\x45\x04\x40'
                               + marker(pos, index) + b'\x0b')

    def insert(start, function):
        for pos in sorted((p for p in sites if start <= p < start + len(function)), reverse=True):
            at = pos - start
            function = function[:at] + sites.pop(pos) + function[at:]
        return function

    out = edit_code(parts, insert)
    if sites:
        raise ValueError('relocation outside a function')
    return out


def marker(pos, index):
    return b'\x42' + signed(pos << 32 | index) + b'\x1a'


def split(linked, engine, intl, extras):
    module = Linked(linked.read_bytes())
    defined = range(module.imports, module.imports + len(module.code))
    groups, wanted = partitions(module)
    needed = wanted - set.union(*groups.values())
    largest = max(size for i, (kind, _, _, _, size) in enumerate(module.symbols) if ('d', i) in needed)
    if largest > 65536:
        raise ValueError(f'a table of {largest:,} bytes would stay with the engine, so a function that is not in LATE uses it')

    # Equal constants can overlap. Keep a byte with the engine if more than one part uses it.
    owners = [bytearray(len(text)) for _, text in module.segments]
    for value, group in enumerate([needed, *groups.values()], 1):
        merge = bytes(value if old in (0, value) else 1 for old in range(256))
        for kind, i in group:
            if kind == 'd':
                _, _, segment, at, size = module.symbols[i]
                flags = owners[segment]
                flags[at:at + size] = flags[at:at + size].translate(merge)

    keep = [part for part in module.sections if part[1] != 'linking' and not part[1].startswith('reloc.')]
    tables = [[], *(list(waiting(module, group, owners)) for group in groups.values())]
    keep = guard(keep, tables)
    with tempfile.TemporaryDirectory() as folder:
        whole, names, one, two = (Path(folder) / name for name in ['whole.wasm', 'names', 'one.wasm', 'two.wasm'])
        first, rest, symbols = keep, [], module.names
        # Binaryen 120's --multi-split leaves null table entries instead of importing placeholders.
        # The same linked code may have a different table layout after a change to the splitter.
        key = hashlib.sha256(join(keep) + Path(__file__).read_bytes()).hexdigest()[:16]
        for index, (name, group) in enumerate(groups.items(), 1):
            whole.write_bytes(join(first))
            names.write_text('\n'.join(sorted(symbols[i] for i in defined if ('f', i) in group)))
            subprocess.run(['wasm-split', whole, f'--split-funcs=@{names}', '--import-namespace=engine',
                            f'--placeholder-namespace={name}', '--symbolmap', '-o1', one, '-o2', two], check=True)
            first, late = name_table(sections(one.read_bytes()), sections(two.read_bytes()), index, name + ' ' + key)
            rest.append(late)
            if index < len(groups):
                # -g would keep the names but put long Blood identifiers in the imports and exports too.
                # Binaryen numbers anonymous functions from zero, not counting imports.
                imports = Reader(next(body for kind, _, body in first if kind == 2)).number()
                rows = Path(str(one) + '.symbols').read_text().splitlines()
                numbers = {line.split(':', 1)[1]: str(j) for j, line in enumerate(rows[imports:])}
                symbols = {i: numbers[s] for i, s in symbols.items() if s in numbers}
    rows = segments(next(body for kind, _, body in first if kind == 11))
    if [(at, len(text)) for at, text in rows] != [(at, len(text)) for at, text in module.segments]:
        raise ValueError('wasm-split moved the data')
    parts = [[], [], []]
    for (at, text), flags in zip(rows, owners):
        for run in re.finditer(rb'\x01+|\x02+|\x03+', flags):
            parts[flags[run.start()] - 1] += pieces(at + run.start(), text[run.start():run.end()])
    parts[0] = combine(parts[0])
    modules = shared_table(first, rest, module.public)
    for path, body, data, pending in zip((engine, intl, extras), modules, parts, tables):
        path.write_bytes(join(with_data(body, data, pending)))
        print(f'{path}: {path.stat().st_size:,} bytes, {len(gzip.compress(path.read_bytes(), 9)):,} with gzip')


def shared_table(first, rest, public):
    """Export helpers through one table. Otherwise V8 makes hundreds of JS functions at every start."""
    bodies = {kind: body for kind, _, body in first}
    reader, keep, shared = Reader(bodies[7]), [], {}
    for _ in range(reader.number()):
        at = reader.at
        name, kind, index = reader.text(), reader.byte(), reader.number()
        if kind == 0 and name not in public:
            shared[name] = index
        else:
            keep.append(reader.data[at:reader.at])

    # A funcref table, filled by one active element segment starting at zero.
    tables, elements = Reader(bodies[4]), Reader(bodies[9])
    table, count = tables.number(), elements.number()
    size = number(len(shared))
    bodies[4] = number(table + 1) + tables.data[tables.at:] + b'\x70\0' + size
    bodies[9] = (number(count + 1) + elements.data[elements.at:] + b'\2' + number(table) + b'\x41\0\x0b\0'
                 + size + b''.join(map(number, shared.values())))
    keep.append(b'\6shared\1' + number(table))
    bodies[7] = number(len(keep)) + b''.join(keep)
    yield [(kind, name, bodies[kind]) for kind, name, _ in first]

    # Name each import of a helper by its place in the table. Binaryen puts function imports first.
    places = {name: f'#{i}'.encode() for i, name in enumerate(shared)}
    for part in rest:
        reader = Reader(next(body for kind, _, body in part if kind == 2))
        imports, at = [], 0
        for _ in range(reader.number()):
            reader.text()
            start = reader.at
            name = reader.text()
            if reader.byte() != 0:
                break
            if name in places:
                place = places[name]
                imports.append(reader.data[at:start] + number(len(place)) + place)
                at = reader.at - 1
            reader.number()
        updated = b''.join(imports) + reader.data[at:]
        yield [(kind, name, updated if kind == 2 else body) for kind, name, body in part]


def name_table(first, second, index, table):
    """Name the table that wasm-split has added, for the stubs and later what replaces them. Only parts of one build fit."""
    reader = Reader(next(body for kind, _, body in first if kind == 7))
    _, old = reader.number(), None
    while reader.at < len(reader.data):
        name, start = reader.text(), reader.at
        if (reader.byte(), reader.number()) == (1, index):
            old, new = (number(len(text)) + text for text in (name.encode(), table.encode()))
            exports = reader.data[:start - len(old)] + new + reader.data[start:]
    if not old:
        raise ValueError('wasm-split exports no table for the stubs')
    imports, own = next(body for kind, _, body in second if kind == 2), number(6) + b'engine'
    if imports.count(own + old + b'\1') != 1:
        raise ValueError('a late part does not import the table')
    imports = imports.replace(own + old + b'\1', own + new + b'\1')
    return ([(kind, name, exports if kind == 7 else body) for kind, name, body in first],
            [(kind, name, imports if kind == 2 else body) for kind, name, body in second])


def pieces(at, text):
    """Memory starts as zeros, so longer runs of them need no segment."""
    return [(at + run.start(), run[0]) for run in re.finditer(rb'[^\0](?:\0{0,%d}[^\0])*' % (GAP - 1), text, re.S)]


def combine(rows):
    """Fewer segments to instantiate and fewer addresses to compress. Only the first module starts on zeroed memory."""
    result = []
    for at, text in rows:
        if result:
            start, previous = result[-1]
            gap = at - start - len(previous)
            if 0 <= gap <= 64:
                previous.extend(bytes(gap))
                previous.extend(text)
                continue
        result.append((at, bytearray(text)))
    return result


def with_data(parts, rows, pending):
    parts = [part for part in parts if part[0] not in (0, 11, 12)]
    if not pending:
        return parts + [(11, '', data_section(rows))]
    copies = {}
    for index, (address, text, sites) in enumerate(pending):
        for pos in sites:
            copies[marker(pos, index)] = (b'\x41' + signed(address) + b'\x41\0\x41' + signed(len(text))
                                          + b'\xfc\x08' + number(len(rows) + index) + b'\0')
    pattern = re.compile(b'|'.join(map(re.escape, copies)))
    parts = edit_code(parts, lambda _, body: pattern.sub(lambda match: copies.pop(match[0]), body))
    if copies:
        raise ValueError('wasm-split lost a table guard')
    count = number(len(rows) + len(pending))
    parts.insert(next(i for i, part in enumerate(parts) if part[0] == 10), (12, '', count))
    return parts + [(11, '', data_section(rows, pending))]


if __name__ == '__main__':
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    split(*map(Path, sys.argv[1:]))
