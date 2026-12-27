"""Check the optimized wasm modules. A read of an uncopied table must trap, even if the answer would be right.

Run from the repository root after building the package and shell. In these test modules a second memory has
a one for every byte waiting for memory.init. Only the guard itself may read a table before that instruction.
"""
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, 'tools')
from wasm_split import Linked, Reader, data_section, edit_code, join, number, sections, signed
from wasm_traps import skip_operand


def check_addends():
    # Adjacent in memory, separated by the second segment header on disk. A pointer in
    # the second segment addresses the end of the first through a negative addend.
    table = b'[' * 65537
    symbols = b'\2\1\0\1a\0\0' + number(len(table)) + b'\1\0\1b\1\0\4'
    for gap, addend in [(0, -1), (0, -7), (16, -8)]:
        base = 1024 + len(table) + gap
        data = data_section([(1024, table), (base, (base + addend).to_bytes(4, 'little'))])
        module = Linked(join([(2, '', b'\0'), (7, '', b'\0'), (10, '', b'\0'), (11, '', data),
                              (0, 'linking', b'\2\10' + number(len(symbols)) + symbols),
                              (0, 'reloc.CODE', b'\2\0'),
                              (0, 'reloc.DATA', b'\3\1\5' + number(len(data) - 4) + b'\1' + signed(addend))]))
        assert module.edges['d', 1] == {('d', 1)}
        assert (0 in module.exclusive) == (gap + addend >= 0)


def const(n):
    return b'\x41' + signed(n)


def append(body, count, data):
    r = Reader(body)
    return number(r.number() + count) + body[r.at:] + data


def check(name, tables, pages):
    main = name == 'hemobyte'
    parts = sections(Path(f'wasm/{name}.wasm').read_bytes())
    b = {k: body for k, _, body in parts}
    r = Reader(b[2])
    imports = r.number()
    for i in range(imports):
        r.text(), r.text()
        if r.byte() != 0:
            imports = i  # function imports come first
            break
        r.number()
    first = imports + Reader(b[3]).number()
    sizes = {}
    r = Reader(b[11])
    for i in range(r.number()):
        mode = r.byte()
        if mode == 0:
            r.byte(), r.number(), r.byte()
        elif mode != 1:
            raise ValueError('unexpected segment')
        size = r.number()
        if mode == 1:
            sizes[i] = size
        r.at += size

    def instrument(_, body):
        r, out, previous = Reader(body), bytearray(), 0
        for _ in range(r.number()):
            r.number(), r.byte()
        while r.at < len(body):
            at = r.at
            op = r.byte()
            skip_operand(r, op)
            arg = Reader(body, at + 1)
            # Recognize the complete guard and verify that it copies the entire segment to the tested address.
            if op == 0x41:
                address = arg.number(True)
                prefix = b'\x2d\0\0\x45\x04\x40' + const(address) + const(0) + b'\x41'
                if not body.startswith(prefix, r.at):
                    continue
                r.at += len(prefix)
                size = r.number(True)
                if r.bytes(2) != b'\xfc\x08':
                    raise ValueError('unexpected table copy')
                index = r.number()
                if sizes.get(index) != size or tables.setdefault((name, index), (address, size)) != (address, size):
                    raise ValueError('inconsistent table address or size')
                if r.bytes(2) != b'\0\x0b':
                    raise ValueError('unexpected end of guard')
                out += body[previous:r.at - 1] + const(address) + const(0) + const(size) + b'\xfc\x0b\1\x0b'
                previous = r.at
            elif op == 0xfc and body[at + 1] == 8:
                raise ValueError('unguarded memory.init')
            elif op == 0xfc and body[at + 1] == 10:
                out += body[previous:at] + b'\x10' + number(first + 1)  # checked memory.copy
                previous = r.at
            elif 0x28 <= op <= 0x35 or op == 0xfd:
                lane = False
                if op == 0xfd:
                    simd = arg.number()
                    lane = 84 <= simd <= 87
                    if simd > 10 and not lane and simd not in (92, 93):
                        continue
                    size = 1 << (simd - 84) if lane else {0: 16, 7: 1, 8: 2, 9: 4, 92: 4}.get(simd, 8)
                else:
                    size = (4, 8, 4, 8, 1, 1, 2, 2, 1, 1, 2, 2, 4, 4)[op - 0x28]
                arg.number()  # alignment
                out += body[previous:at]
                if lane:
                    out += b'\x24\1'  # save the vector above the address
                out += const(arg.number()) + const(size) + b'\x10' + number(first)
                if lane:
                    out += b'\x23\1'
                previous = at
        return out + body[previous:]

    b[10] = next(body for k, _, body in edit_code(parts, instrument) if k == 10)
    if any((name, index) not in tables for index in sizes):
        raise ValueError('passive table without a guard')
    # The only global in each module is the stack pointer (imported in the late modules).
    b[6] = append(b.get(6, b'\0'), 1, b'\x7b\1\xfd\x0c' + bytes(16) + b'\x0b')
    if main:
        b[5] = append(b[5], 1, b'\0' + number(pages))
        b[7] = append(b[7], 1, b'\6shadow\2\1')
        marks = b''.join(b'\2\1' + const(a) + b'\x0b' + number(n) + b'\1' * n for a, n in tables.values())
        b[11] = append(b[11], len(tables), marks)
        b[12] = number(Reader(b[11]).number())
    else:
        b[2] = append(b[2], 1, b'\6engine\6shadow\2\0' + number(pages))

    # (base, offset, size) -> base and (dest, src, size) -> (). In both, local 1 is the read address.
    # Skip reads above the static data. Count down in local 3, trapping on 1 (still waiting)
    # and recording 2 (read) at the shadow address in local 4. The guard's own read does not count.
    types = Reader(b[1]).number()
    b[1] = append(b[1], 2, bytes.fromhex('60 03 7f7f7f 01 7f 60 03 7f7f7f 00'))
    b[3] = append(b[3], 2, number(types) + number(types + 1))
    loop = (const(pages * 65536) + bytes.fromhex('49 0440 2002 2103 0240 0340 2003 45 0d01 2001 2003 4101 6b 2203 6a'
                                               ' 2204 2d400100 4101 46 0440 00 0b 2004 4102 3a400100 0c00 0b 0b 0b'))
    load = bytes.fromhex('01027f 2000 2001 6a 2201') + loop + bytes.fromhex('2000 0b')
    copy = bytes.fromhex('01027f 2001') + loop + bytes.fromhex('2000 2001 2002 fc0a0000 0b')
    b[10] = append(b[10], 2, number(len(load)) + load + number(len(copy)) + copy)
    order = (1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 10, 11)
    Path(f'build/checked/{name}.wasm').write_bytes(join([(k, '', b[k]) for k in order if k in b]))


if __name__ == '__main__':
    check_addends()
    Path('build/checked').mkdir(exist_ok=True)
    memory = Reader(next(body for k, _, body in sections(Path('wasm/hemobyte.wasm').read_bytes()) if k == 5))
    memory.number(), memory.number()
    pages, tables = memory.number(), {}
    for name in ('intl', 'extras', 'hemobyte'):
        check(name, tables, pages)
    total = sum(n for _, n in tables.values())
    if total < 7 * 1024 * 1024:
        raise ValueError(f'Only {total:,} bytes deferred; check for new relocation kinds or changes to table layout')
    print(f'Checking {len(tables)} tables, {total:,} bytes')
    ranges = [f'{a}:{n}' for a, n in tables.values()]
    subprocess.run(['node', 'wasm/test/locales.mjs', 'build/hemobyte', 'build/checked', *ranges], check=True)
