#!/usr/bin/env python3
"""Extract Unicode 17 collation elements from ICU 78.3 (CLDR 48), offline after the first run.

Regeneration uses Python and dpkg-deb on Linux x86-64. The engine only needs
the generated Blood constants, never ICU, the system locale, or the network.
"""
import ctypes as C
from pathlib import Path
import struct
import subprocess
import sys
import xml.etree.ElementTree as ET
import zipfile

from intl_locale import download
from intl_tags import ROOT, table
from unicode import read, table as numbers


def load(directory):
    package = download(directory, 'libicu78.deb',
                       'https://deb.debian.org/debian/pool/main/i/icu/libicu78_78.3-2_amd64.deb',
                       'dc918ea6cbe7bb6feea43aac3920a86a29dcc5faf4c56d8f0948408f9076d866')
    out = directory / 'icu78'
    subprocess.run(['dpkg-deb', '-x', package, out], check=True)
    for lib in ('data', 'uc', 'i18n'):
        icu = C.CDLL(out / f'usr/lib/x86_64-linux-gnu/libicu{lib}.so.78')
    for fn in ('ucol_open', 'ucol_openElements', 'uset_openEmpty', 'ucol_getTailoredSet', 'unorm2_getNFDInstance'):
        getattr(icu, fn + '_78').restype = C.c_void_p
    # An unknown locale must never pick up the generator machine's tailoring.
    checked(icu.uloc_setDefault_78, b'root')
    return icu


def checked(fn, *args):
    status = C.c_int32()
    result = fn(*args, C.byref(status))
    if status.value > 0:
        raise ValueError(f'{fn.__name__}: UErrorCode {status.value}')
    return result


def strings(icu, chars):
    lo, hi = C.c_int32(), C.c_int32()
    buf = C.create_string_buffer(512)
    for i in range(icu.uset_getItemCount_78(chars)):
        n = checked(icu.uset_getItem_78, chars, i, C.byref(lo), C.byref(hi), buf, len(buf) // 2)
        if n:
            yield buf.raw[:2*n].decode('utf-16le')
        else:
            yield from map(chr, range(lo.value, hi.value + 1))
    icu.uset_close_78(chars)


def elements(icu, it, text):
    # Each long element has a continuation carrying the trailing bytes of its three weights.
    checked(icu.ucol_setText_78, it, text, len(text) // 2)
    out = []
    while (ce := checked(icu.ucol_next_78, it)) != -1:
        if ce & 0xc0 == 0xc0:
            out[-1] |= ((ce & 0xffff0000) << 16) | ((ce & 0xff00) << 8) | (ce & 0x3f) << 2
        else:
            out.append(((ce & 0xffff0000) << 32) | ((ce & 0xff00) << 16) | ((ce & 0xff) << 8))
    return tuple(w for w in out if w)


def reorder(icu, coll):
    # ICU 78's serialized tailorings include a lead-byte permutation. Split lead
    # bytes instead use (exclusive high-16 limit, signed lead-byte adjustment).
    buf = C.create_string_buffer(1 << 20)
    checked(icu.ucol_cloneBinary_78, coll, buf, len(buf))
    header = int.from_bytes(buf[:2], 'little')
    ix = struct.unpack_from('<8I', buf, header)
    if ix[0] <= 7 or ix[6] == ix[7]:
        return []
    ranges = [v for v, in struct.iter_unpack('<I', buf[header+ix[5]:header+ix[6]]) if v >> 16]
    lead = buf[header+ix[6]:header+ix[7]]
    assert len(lead) == 256
    changes = []
    for i, to in enumerate(lead):
        for prefix in range(i << 8, (i+1) << 8, 1 if i and not to else 256):
            delta = (to - i) if to or not i else next((v for v in ranges if (v >> 16) > prefix), 0)
            if not changes or changes[-1] & 255 != delta & 255:
                changes.append((prefix << 8) | (delta & 255))
    return changes


def collect(icu, name, base=None):
    coll = C.c_void_p(checked(icu.ucol_open_78, name.encode()))
    keys = C.c_void_p(icu.uset_openEmpty_78())
    checked(icu.ucol_getContractionsAndExpansions_78, coll, keys, None, 1)
    texts = set(strings(icu, keys))
    if base is None:
        chars = C.c_void_p(checked(icu.ucol_getTailoredSet_78, coll))
        texts.update(strings(icu, chars))
    else:
        texts.update(base)
    nfd = C.c_void_p(checked(icu.unorm2_getNFDInstance_78))
    it = C.c_void_p(checked(icu.ucol_openElements_78, coll, b'', 0))
    entries = {}
    for text in sorted(texts):
        buf = text.encode('utf-16le')
        if not checked(icu.unorm2_isNormalized_78, nfd, buf, len(buf) // 2):
            continue
        entries[text] = elements(icu, it, buf)
    icu.ucol_closeElements_78(it)
    # UCOL_FRENCH_COLLATION, ALTERNATE_HANDLING, CASE_FIRST
    defaults = [checked(icu.ucol_getAttribute_78, coll, k) for k in range(3)]
    flags = (defaults[0] == 17) | ((defaults[1] == 20) << 1) | ((defaults[2] == 25) << 2)
    order = reorder(icu, coll)
    icu.ucol_close_78(coll)
    return entries, order, flags


def root_chars(directory):
    yield from '\ufffe\uffff'
    for row in read(directory, 'UnicodeData.txt'):
        cp = int(row[0], 16)
        if row[2] in ('Co', 'Cs'):
            continue
        if row[1].endswith(', First>'):
            start = cp
        elif row[1].endswith(', Last>'):
            yield from map(chr, range(start, cp + 1))
        else:
            yield chr(cp)


def locales(directory):
    archive = download(directory, 'cldr-48.zip', 'https://unicode.org/Public/cldr/48/core.zip',
                       '06c7c698d6fd8d67cefac15a0206b0109b00e0ef1636f86f84449fa959561f74')
    short = {'phonebook': 'phonebk', 'traditional': 'trad', 'dictionary': 'dict'}
    with zipfile.ZipFile(archive) as cldr:
        for path in sorted(cldr.namelist()):
            if not path.startswith('common/collation/') or not path.endswith('.xml'):
                continue
            name = Path(path).stem.replace('_', '-').replace('-POSIX', '-posix')
            for col in ET.fromstring(cldr.read(path)).findall('collations/collation'):
                kind = col.get('type')
                if col.get('alt') or kind.startswith('private-') or kind == 'digits-after':
                    continue
                if kind != 'standard':
                    yield ('und' if name == 'root' else name) + '-u-co-' + short.get(kind, kind)
                elif name != 'root':
                    yield name


def pack(value, width=4):
    # Printable digits 36..125 avoid whitespace and raw-string delimiters.
    out = ''
    for _ in range(width):
        value, digit = divmod(value, 90)
        out = chr(36 + digit) + out
    assert value == 0
    return out


def columns(values):
    # All first digits, then all second ones: neighbours are alike, so the table compresses to half the size.
    words = [pack(value) for value in values]
    return ''.join(word[i] for i in range(4) for word in words)


def data_string(name, text):
    rows = '\n'.join(text[i:i+120] for i in range(0, len(text), 120))
    return f'const {name}: str = apart(r#"{rows}"#)\n'


def generate(directory):
    icu = load(directory)
    license = download(directory, 'icu-license.txt', 'https://raw.githubusercontent.com/unicode-org/icu/release-78.3/LICENSE',
                       'e55522d81edc687a341a4411e0776e54ca654e90147f354a90458aaced4116af')
    (ROOT / 'docs/icu-license.txt').write_bytes(license.read_bytes())
    # Cells are simple primaries, expansion offsets (+2^24) or trie offsets (+2^25).
    # Deduplicate expansions and trie branches, including those inherited by search.
    extra, trie, cells = bytearray(), [], []
    expansions, nodes = {}, {}

    def weight(ws):
        if len(ws) == 1 and ws[0] & 0xffffffffff == 0x05000500:
            return ws[0] >> 40
        if ws not in expansions:
            expansions[ws] = (1 << 24) + len(extra)
            extra.extend((pack(len(ws), 1) + ''.join(pack(w, 10) for w in ws)).encode())
        return expansions[ws]

    def branch(node):
        value = node.get(None, 0)
        if len(node) == (None in node):
            return value
        children = [(cp, branch(sub)) for cp, sub in node.items() if cp is not None]
        row = (value, len(children), *(x for pair in sorted(children) for x in pair))
        if row not in nodes:
            nodes[row] = (1 << 25) + len(trie)
            trie.extend(row)
        return nodes[row]

    def mapping(entries, base):
        # Group contractions by first code point. A tailored starter inherits
        # the root's single-character value but has its own contraction trie.
        singles, children = {}, {}
        for key, ws in entries.items():
            if len(key) == 1:
                singles[ord(key)] = weight(ws)
            else:
                node = children
                for cp in map(ord, key):
                    node = node.setdefault(cp, {})
                node[None] = weight(ws)
        for cp, node in children.items():
            node[None] = singles.get(cp, base.get(cp, 0))
            singles[cp] = branch(node)
        return singles

    groups, ids, indexes, ranges, orders = {}, {}, [], [], []
    root, _, _ = collect(icu, 'root', root_chars(directory))
    base = {ord(k): weight(v) for k, v in root.items() if len(k) == 1}
    root_map = mapping(root, base)
    for name in ['root', *locales(directory)]:
        if name == 'root':
            mapping_data, order, flags = root_map, [], 0
        else:
            entries, order, flags = collect(icu, name)
            mapping_data = mapping(entries, base)
            mapping_data = {cp: w for cp, w in mapping_data.items() if root_map.get(cp) != w}
            if not mapping_data and not order and not flags:
                continue  # The default root lookup already handles this locale.
        key = tuple(sorted(mapping_data.items())), tuple(order), flags
        if key not in groups:
            groups[key] = len(groups)
            start = len(ranges)
            for cp, ref in sorted(mapping_data.items()):
                if len(ranges) == start or cp > ranges[-1][1] + 3:
                    ranges.append([cp, cp, len(cells)])
                else:
                    cells.extend([0] * (cp - ranges[-1][1] - 1))
                    ranges[-1][1] = cp
                cells.append(ref)
            indexes.extend([start, len(ranges), len(orders), len(orders) + len(order), flags])
            orders.extend(order)
        ids[name] = groups[key]
    assert len(cells) < 1 << 22 and len(extra) < 1 << 24
    zeros = [int(r[0], 16) for r in read(directory, 'UnicodeData.txt') if r[6] == '0']
    kinds = sorted({name.split('-u-co-')[1] for name in ids if '-u-co-' in name} - {'search'})
    data = ['/// Generated by tools/intl_collator.py from ICU 78.3, CLDR 48 and Unicode 17.\n'
            '/// Copyright © 2016-2025 Unicode, Inc. See docs/{icu,cldr,unicode}-license.txt.\nnamespace hb\n',
            numbers('INTL_COLLATIONS', 'Supported public collation types.', 'str', kinds, '"{}"'),
            table('COLL_LOCALES', ids),
            numbers('COLL_DIGITS', 'Decimal zeroes, followed by nine more digits.', 'u32', zeros),
            numbers('COLL_GROUPS', 'Range and reorder index pairs, then locale flags.', 'u32', indexes, '{}'),
            numbers('COLL_REORDER', 'High 16-bit boundary and lead-byte adjustment.', 'u32', orders),
            numbers('COLL_RANGES', 'First and last code point (21 bits each), then cell offset (22 bits).', 'u64',
                    [(a << 43) | (b << 22) | pos for a, b, pos in ranges]),
            data_string('COLL_CELLS', columns(cells)),
            data_string('COLL_TRIE', ''.join(map(pack, trie))),
            data_string('COLL_EXTRA', extra.decode())]
    (ROOT / 'engine/src/intl_collator_data.blood').write_text('\n'.join(data))


if __name__ == '__main__':
    generate(Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / '.deps/cldr')
