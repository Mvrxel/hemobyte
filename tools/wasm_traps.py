"""wasm_traps.py LINKED OUTPUT: omit Blood source locations from the npm build, before splitting it."""
import re
import sys
from pathlib import Path

from wasm_split import Linked, Reader, join, sections


def without_locations(data):
    module = Linked(data)
    code = bytearray(module.body(10))
    # Blood passes two i32.const instructions immediately before a direct call.
    # The function called determines the trap code, not either of these numbers.
    const = rb'\x41([\x80-\xff]{0,4}[\x00-\x7f])'
    args = re.compile(const + const + rb'\x10\Z')
    seen = set()
    for at, (kind, index) in module.relocations('reloc.CODE'):
        if kind != 'f' or code[at - 1] == 0x11:  # call_indirect relocates a type index, not a callee
            continue
        name = module.names[index]
        if not re.fullmatch(r'__blood_trap_\w+_id', name):
            continue
        match = args.search(code, max(0, at - 13), at)
        if not match or Reader(code, at).number() != index:
            raise ValueError(f'unexpected arguments to {name} at code offset {at}')
        # Pad signed LEB zeros to the original lengths so every relocation stays valid.
        # wasm-split writes the short form and wasm-opt can then share failure paths.
        for arg in (1, 2):
            start, end = match.span(arg)
            code[start:end] = b'\x80' * (end - start - 1) + b'\0'
        seen.add(name)
    if not {'__blood_trap_bounds_check_id', '__blood_trap_integer_overflow_id'} <= seen:
        raise ValueError('missing Blood bounds or overflow trap calls')
    return join([(kind, name, code if kind == 10 else body) for kind, name, body in sections(data)])


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    Path(sys.argv[2]).write_bytes(without_locations(Path(sys.argv[1]).read_bytes()))
