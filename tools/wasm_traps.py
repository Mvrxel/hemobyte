"""wasm_traps.py LINKED OUTPUT: omit Blood source locations from the npm build, before splitting it."""
import re
import sys
from bisect import bisect_right
from collections import defaultdict
from pathlib import Path

from wasm_split import Linked, Reader, join, sections


def skip_operand(reader, op):
    """Instruction lengths for the wasm32 features emitted by the build. Reject unfamiliar encodings."""
    if op in (0, 1, 5, 11, 15, 26, 27) or 0x45 <= op <= 0xc4:
        return  # control, drop, select and numeric operations
    if op in (2, 3, 4, 12, 13, 16, 0x14, 0x3f, 0x40, 0x41, 0x42, 0xd0, 0xd2) or 0x20 <= op <= 0x26:
        reader.number()  # block type, index or integer constant
    elif op == 14:  # br_table
        for _ in range(reader.number() + 1):
            reader.number()
    elif op == 17 or 0x28 <= op <= 0x3e:  # call_indirect or memory argument
        reader.number(), reader.number()
    elif op in (0x43, 0x44):
        reader.bytes(4 if op == 0x43 else 8)
    elif op == 0xfc:
        kind = reader.number()
        if kind in (8, 10):  # memory.init or memory.copy
            reader.number(), reader.number()
        elif kind == 11:  # memory.fill
            reader.number()
        elif kind > 7:  # not a saturating conversion
            raise ValueError(f'unexpected extended instruction {kind}')
    elif op == 0xfd:
        kind = reader.number()
        if kind <= 11 or 84 <= kind <= 93:  # SIMD loads and stores
            reader.number(), reader.number()
        if kind in (12, 13):  # v128.const and i8x16.shuffle
            reader.bytes(16)
        elif 21 <= kind <= 34 or 84 <= kind <= 91:
            reader.byte()  # lane index
        elif kind > 255:
            raise ValueError(f'unexpected SIMD instruction {kind}')
    else:
        raise ValueError(f'unexpected opcode {op:#x} at code offset {reader.at - 1}')


def clear_arguments(code, start, size, calls):
    reader = Reader(code, start)
    for _ in range(reader.number()):  # local declarations
        reader.number(), reader.byte()
    first = second = None
    while calls and reader.at < start + size:
        at = reader.at
        op = reader.byte()
        if reader.at in calls:
            index, name = calls.pop(reader.at)
            if op != 0x10 or first is None or second is None or Reader(code, reader.at).number() != index:
                raise ValueError(f'unexpected arguments to {name} at code offset {reader.at}')
            # Pad signed LEB zeros to the original lengths so every relocation stays valid.
            for begin, end in ((first + 1, second), (second + 1, at)):
                code[begin:end] = b'\x80' * (end - begin - 1) + b'\0'
        skip_operand(reader, op)
        first, second = second, at if op == 0x41 else None
    if calls:
        raise ValueError(f'trap relocation outside a call at code offset {min(calls)}')


def without_locations(data):
    module = Linked(data)
    code = bytearray(module.body(10))
    # Blood passes two i32.const instructions immediately before a direct call.
    # The function called determines the trap code, not either of these numbers.
    starts = [at for at, _ in module.code]
    calls = defaultdict(dict)
    seen = set()
    for at, (kind, index) in module.relocations('reloc.CODE'):
        if kind != 'f' or code[at - 1] == 0x11:  # call_indirect relocates a type index, not a callee
            continue
        name = module.names[index]
        if not re.fullmatch(r'__blood_trap_\w+_id', name):
            continue
        calls[bisect_right(starts, at) - 1][at] = index, name
        seen.add(name)
    for function, targets in calls.items():
        clear_arguments(code, *module.code[function], targets)
    if not {'__blood_trap_bounds_check_id', '__blood_trap_integer_overflow_id'} <= seen:
        raise ValueError('missing Blood bounds or overflow trap calls')
    return join([(kind, name, code if kind == 10 else body) for kind, name, body in sections(data)])


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    Path(sys.argv[2]).write_bytes(without_locations(Path(sys.argv[1]).read_bytes()))
