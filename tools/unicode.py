#!/usr/bin/env python3
"""Generate engine/src/unicode_data.blood from the Unicode version pinned QuickJS uses.

Usage: tools/unicode.py [DIR]    DIR holds or receives the downloaded UCD files (default .deps/ucd).
"""
import hashlib
import sys
import urllib.request
from pathlib import Path

VERSION = '17.0.0'
FILES = {
    'CaseFolding.txt': ('ucd/', 'ff8d8fefbf123574205085d6714c36149eb946d717a0c585c27f0f4ef58c4183'),
    'SpecialCasing.txt': ('ucd/', 'efc25faf19de21b92c1194c111c932e03d2a5eaf18194e33f1156e96de4c9588'),
    'UnicodeData.txt': ('ucd/', '2e1efc1dcb59c575eedf5ccae60f95229f706ee6d031835247d843c11d96470c'),
    'PropertyAliases.txt': ('ucd/', '4441f573caf952ffece1d7c892e7715bd7136dfc26f96eb6f268bf1e474715fb'),
    'PropertyValueAliases.txt': ('ucd/', '64e9a5f76f7a1e8b5a47d6a1f9a26522a251208f5276bdfa1559dac7cf2e827a'),
    'DerivedGeneralCategory.txt': ('ucd/extracted/', 'd62e5bab70ca74f099343f71224fa051cb1fdd61a1ab45c0488c44cfc0b6102e'),
    'DerivedBinaryProperties.txt': ('ucd/extracted/', '13dd09d35a9377e33eb388a01e6581d4bfec6b2685316078c341982fa444071a'),
    'Scripts.txt': ('ucd/', '9f5e50d3abaee7d6ce09480f325c706f485ae3240912527e651954d2d6b035bf'),
    'ScriptExtensions.txt': ('ucd/', 'ec2107e58825a1586acee8e0911ce18260394ac8b87e535ca325f1ccbeb06bc6'),
    'PropList.txt': ('ucd/', '130dcddcaadaf071008bdfce1e7743e04fdfbc910886f017d9f9ac931d8c64dd'),
    'DerivedCoreProperties.txt': ('ucd/', '24c7fed1195c482faaefd5c1e7eb821c5ee1fb6de07ecdbaa64b56a99da22c08'),
    'DerivedNormalizationProps.txt': ('ucd/', '71fd6a206a2c0cdd41feb6b7f656aa31091db45e9cedc926985d718397f9e488'),
    'emoji-data.txt': ('ucd/emoji/', '2cb2bb9455cda83e8481541ecf5b6dfda66a3bb89efa3fa7c5297eccf607b72b'),
    'emoji-sequences.txt': ('emoji/', '12cc8267dc33cbd11ed32bcf6fc5dc2ad9c7a77bae1bdfba2f41b1b9b3ead8dd'),
    'emoji-zwj-sequences.txt': ('emoji/', '5b25441daed2322b068c5e70cda522946a4f0274df864445a1965a92e5fc5cad'),
}
ROOT = Path(__file__).resolve().parent.parent


def read(directory, name):
    path = directory / name
    if not path.exists():
        directory.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(f'https://www.unicode.org/Public/{VERSION}/{FILES[name][0]}{name}') as response:
            path.write_bytes(response.read())
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != FILES[name][1]:
        sys.exit(f'{path} does not match its pinned SHA-256')
    for line in data.decode().splitlines():
        line = line.split('#')[0].strip()
        if line:
            yield [field.strip() for field in line.split(';')]


def legacy_canonicalize(directory):
    """Canonicalize without u or v: toUppercase, unless it changes length or leaves non-ASCII for ASCII."""
    upper = {int(row[0], 16): int(row[12], 16) for row in read(directory, 'UnicodeData.txt') if row[12]}
    for row in read(directory, 'SpecialCasing.txt'):
        if len(row) == 5 and len(row[3].split()) > 1:    # unconditional, several code points
            upper.pop(int(row[0], 16), None)
    return {c: u for c, u in upper.items() if c <= 0xffff and u <= 0xffff and not (c >= 128 and u < 128)}


def unicode_canonicalize(directory):
    return {int(row[0], 16): int(row[2], 16) for row in read(directory, 'CaseFolding.txt') if row[1] in 'CS'}


def runs(mapping):
    """Rows of first, last, image of first and step, where every member moves by the same distance."""
    assert not set(mapping) & set(mapping.values()), 'canonical forms must be fixed points'
    rows = []
    for c, image in sorted(mapping.items()):
        if rows:
            first, last, start, step = rows[-1]
            if image - start == c - first and (c - last == step or (first == last and c - last in (1, 2))):
                rows[-1] = [first, c, start, c - last]
                continue
        rows.append([c, c, image, 1])
    return [cell for row in rows for cell in row]


def partners(mapping):
    """Rows of first, last, partner of first and the furthest last so far, ordered by first. Partners share a canonical form.
    Where first is its own partner, the row holds pairs of neighbors that are partners."""
    groups = {}
    for c, image in mapping.items():
        groups.setdefault(image, {image}).add(c)
    left = {(c, other) for group in groups.values() for c in group for other in group if c != other}
    rows = []
    for c in sorted(c for c, other in left if other == c + 1):
        if (c, c + 1) in left:
            left -= {(c, c + 1), (c + 1, c)}
            if rows and rows[-1][1] == c - 1:
                rows[-1][1] = c + 1
            else:
                rows.append([c, c + 1, c])
    for c, other in sorted(left, key=lambda pair: (pair[1] - pair[0], pair)):
        if rows and rows[-1][1] == c - 1 and rows[-1][2] - rows[-1][0] == other - c:
            rows[-1][1] = c
        else:
            rows.append([c, c, other])
    rows.sort()
    return [cell for i, row in enumerate(rows) for cell in (*row, max(last for _, last, _ in rows[:i + 1]))]


# The binary properties of ECMA-262 besides Any, ASCII and Assigned, which are not in the UCD.
BINARY = '''ASCII_Hex_Digit Alphabetic Bidi_Control Bidi_Mirrored Case_Ignorable Cased Changes_When_Casefolded
Changes_When_Casemapped Changes_When_Lowercased Changes_When_NFKC_Casefolded Changes_When_Titlecased Changes_When_Uppercased
Dash Default_Ignorable_Code_Point Deprecated Diacritic Emoji Emoji_Component Emoji_Modifier Emoji_Modifier_Base
Emoji_Presentation Extended_Pictographic Extender Grapheme_Base Grapheme_Extend Hex_Digit IDS_Binary_Operator
IDS_Trinary_Operator ID_Continue ID_Start Ideographic Join_Control Logical_Order_Exception Lowercase Math
Noncharacter_Code_Point Pattern_Syntax Pattern_White_Space Quotation_Mark Radical Regional_Indicator Sentence_Terminal
Soft_Dotted Terminal_Punctuation Unified_Ideograph Uppercase Variation_Selector White_Space XID_Continue XID_Start'''.split()
STRINGS = '''Basic_Emoji Emoji_Keycap_Sequence RGI_Emoji_Modifier_Sequence RGI_Emoji_Flag_Sequence RGI_Emoji_Tag_Sequence
RGI_Emoji_ZWJ_Sequence'''.split()


def members(field):
    first, _, last = field.partition('..')
    return range(int(first, 16), int(last or first, 16) + 1)


def by_value(directory, *names):
    out = {}
    for name in names:
        for row in read(directory, name):
            if len(row) == 2:
                out.setdefault(row[1], set()).update(members(row[0]))
    return out


def edges(points):
    """Where membership changes. The symmetric difference of two sets has the symmetric difference of their edges."""
    return frozenset(c for c in points if c - 1 not in points) | frozenset(c + 1 for c in points if c + 1 not in points and c < 0x10ffff)


def varint(n):
    out = []
    while n > 127:
        out.append(n & 127 | 128)
        n >>= 7
    return out + [n]


def encode(target, earlier):
    """Earlier sets to combine by symmetric difference, chosen greedily, and then the remaining edges as distances."""
    def tail(rest):
        at, out = 0, []
        for edge in sorted(rest):
            out += varint(edge - at)
            at = edge
        return out
    used, rest = [], target
    while earlier:
        i = min(range(len(earlier)), key=lambda i: len(rest ^ earlier[i]))
        if len(tail(rest ^ earlier[i])) + len(varint(i)) >= len(tail(rest)):
            break
        used.append(i)
        rest = rest ^ earlier[i]
    return varint(len(used)) + [byte for i in used for byte in varint(i)] + tail(rest)


def products(strings):
    """Rows of sets, one for each position, that together spell every string once."""
    rows = [tuple(frozenset([c]) for c in s) for s in sorted(strings)]
    while True:
        before = len(rows)
        for i in range(max(map(len, rows))):
            merged = {}
            for row in rows:
                key = (row[:i], row[i + 1:]) if i < len(row) else (row, None)
                merged[key] = merged.get(key, frozenset()) | (row[i] if i < len(row) else frozenset())
            rows = [row if rest is None else (*row, chars, *rest) for (row, rest), chars in merged.items()]
        if len(rows) == before:
            return sorted(rows, key=lambda row: [len(row), [sorted(chars) for chars in row]])


def properties(directory):
    """Names by line, the sets in the same order, and the rows of each property of strings."""
    aliases = {}
    for row in read(directory, 'PropertyValueAliases.txt'):
        if row[0] in ('gc', 'sc'):
            aliases.setdefault(row[0], []).append([row[2], row[1], *row[3:]])
    categories = by_value(directory, 'DerivedGeneralCategory.txt')
    # Short names of combined categories begin the names of their parts, except for LC.
    parts = lambda short: ('Lu', 'Ll', 'Lt') if short == 'LC' else [c for c in categories if c.startswith(short)]
    # Later sets build on earlier ones, so single categories come before combined ones.
    general = sorted(aliases['gc'], key=lambda names: (names[1] not in categories, names[1]))
    sets = [edges(set().union(*(categories[c] for c in parts(names[1])))) for names in general]

    source = by_value(directory, 'PropList.txt', 'DerivedCoreProperties.txt', 'DerivedBinaryProperties.txt',
                      'DerivedNormalizationProps.txt', 'emoji-data.txt')
    short = {row[1]: row[0] for row in read(directory, 'PropertyAliases.txt')} | {'White_Space': 'space'}
    binary = [['Any'], ['ASCII'], ['Assigned']] + [[name, short[name]] for name in BINARY]
    sets += [frozenset([0]), frozenset([0, 128]), frozenset([0]) ^ edges(categories['Cn'])] + [edges(source[name]) for name in BINARY]

    scripts, extended = by_value(directory, 'Scripts.txt'), by_value(directory, 'ScriptExtensions.txt')
    scripts['Unknown'] = set(range(0x110000)).difference(*scripts.values())
    listed = set().union(*extended.values())
    named = sorted(aliases['sc'])
    sets += [edges(scripts.get(names[0], set())) for names in named]
    for names in named:
        points = scripts.get(names[0], set()) - listed
        for value, more in extended.items():
            if names[1] in value.split():
                points |= more
        sets.append(edges(points))

    strings = {}
    for name in ('emoji-sequences.txt', 'emoji-zwj-sequences.txt'):
        for row in read(directory, name):
            found = [(c,) for c in members(row[0])] if '..' in row[0] else [tuple(int(c, 16) for c in row[0].split())]
            strings.setdefault(row[1], []).extend(found)
    rows = [[[len(row), *row] for row in products(strings[name])] for name in STRINGS]
    lines = [[' '.join(dict.fromkeys(names)) for names in group] for group in (general, binary, named)]
    return lines, sets, rows


def normalization(directory):
    """UAX #15. Hangul syllables are handled algorithmically, not enumerated in UnicodeData."""
    excluded = by_value(directory, 'DerivedNormalizationProps.txt')['Full_Composition_Exclusion']
    classes, runs, common, other, pairs = [], [], [], [], []
    for row in read(directory, 'UnicodeData.txt'):
        cp, cc = int(row[0], 16), int(row[3])
        if cc:
            classes.append(cp << 8 | cc)
        if not row[5]:
            continue
        compat = row[5].startswith('<')
        parts = [int(x, 16) for x in row[5].split()[int(compat):]]
        composes = not compat and cp not in excluded
        if composes:
            first, second = parts
            pairs.append(first << 42 | second << 21 | cp)
        # Keep every decomposition that can compose back to the original, even outside Latin.
        # A character unchanged by normalization must never need the second table.
        late = cp > 0x36f and not composes
        mapping = other if late else common
        shape = (compat, len(parts), late)
        if not runs or runs[-1][1] + 1 != cp or runs[-1][2] != shape:
            runs.append([cp, cp, shape, len(mapping)])
        runs[-1][1] = cp
        mapping.extend(parts)
    assert max(len(common), len(other)) < 1 << 14
    rows = []
    for first, last, (compat, width, late), offset in runs:
        assert width < 32
        rows.append(last << 42 | first << 21 | compat << 20 | width << 15 | late << 14 | offset)
    return [
        table('UNICODE_CCC', 'Code point then nonzero canonical combining class (8 bits).', 'u32', classes),
        table('UNICODE_DECOMP', 'Runs: last and first (21 bits each), compatibility (1), width (5), table (1), offset (14).', 'u64', rows),
        table('UNICODE_MAPPING', 'One-step decompositions of Latin, combining marks and all composites.', 'u32', common),
        table('UNICODE_OTHER_MAPPING', 'All other one-step decompositions.', 'u32', other),
        table('UNICODE_COMPOSE', 'First, second and composite code points (21 bits each), in pair order.', 'u64', sorted(pairs)),
    ]


def table(name, doc, kind, cells, form='{:#x}'):
    lines, line = [], '   '
    for cell in cells:
        text = f' {form.format(cell)},'
        if len(line) + len(text) > 118:
            lines.append(line)
            line = '   '
        line += text
    lines.append(line)
    return f'/// {doc}\nconst {name}: [{kind}; {len(cells)}] = [\n' + '\n'.join(lines) + '\n]\n'


def main():
    directory = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / '.deps/ucd'
    mappings = legacy_canonicalize(directory), unicode_canonicalize(directory)
    (legacy, fold), (legacy_partners, fold_partners) = map(runs, mappings), map(partners, mappings)
    out = [f'/// Generated by tools/unicode.py from Unicode {VERSION}; do not edit.\n'
           '/// Copyright © 1991-2026 Unicode, Inc. See docs/unicode-license.txt for the Unicode License v3.\nnamespace hb\n']
    out.append(table('UNICODE_CASE', "RegExp Canonicalize in rows of first, last, image of first and step: without u or v, then with.", 'u32', legacy + fold))
    out.append(f'/// The first row of UNICODE_CASE that applies with u or v.\nconst UNICODE_CASE_FOLD: u64 = {len(legacy) // 4}\n')
    out.append(table('UNICODE_PARTNERS', "Characters with the same canonical form, in rows of first, last, partner of first and the furthest last so far.\n/// Where first is its own partner, the row holds pairs of neighbors that are partners.", 'u32', legacy_partners + fold_partners))
    out.append(f'/// The first row of UNICODE_PARTNERS that applies with u or v.\nconst UNICODE_PARTNERS_FOLD: u64 = {len(legacy_partners) // 4}\n')

    lines, sets, rows = properties(directory)
    cells, starts = [], [0]
    for group in rows:
        for length, *chars in group:
            cells.append(length)
            for each in chars:
                if len(each) == 1:
                    cells.append(min(each) * 2)
                    continue
                if edges(each) not in sets:
                    sets.append(edges(each))
                cells.append(sets.index(edges(each)) * 2 + 1)
        starts.append(len(cells))
    # Preserve set numbers, including references from other sets. A common set must not refer
    # to a rare one, even when that would save a few bytes in the encoding.
    categories, binary, scripts = lines
    common = len(categories) + 3  # also Any, ASCII and Assigned
    soft = len(categories) + BINARY.index('Soft_Dotted') + 3
    latin = scripts.index('Latin Latn')
    data, other, spans = [], [], []
    for i, points in enumerate(sets):
        keep = i < common or i in (soft, len(categories) + len(binary) + latin)
        target = data if keep else other
        at = len(target)
        target += encode(points, sets[:min(i, common) if keep else i])
        assert len(target) < 32768
        spans.append((not keep) << 31 | at << 16 | len(target))
    for name, doc, group in zip(('CATEGORIES', 'BINARY', 'SCRIPTS'), ('General categories', 'Binary properties', 'Scripts'), lines):
        out.append(f'/// {doc}, one set for each line, with their aliases.\nconst UNICODE_{name}: str = "' + '\\n'.join(group) + '"\n')
    out.append('/// How many of each there are. The sets of UNICODE_SETS come in this order, then Script_Extensions, then those of strings.\n'
               + ''.join(f'const UNICODE_{name}_LEN: u64 = {len(group)}\n' for name, group in zip(('CATEGORIES', 'BINARY', 'SCRIPTS'), lines)))
    out.append(f'/// The script Latin (Latn).\nconst UNICODE_LATIN: u64 = {latin}\n')
    out.append(table('UNICODE_SETS', 'Each set: a count, that many earlier sets, and the distances between its remaining edges, all as varints.', 'u8', data, '{}'))
    out.append(table('UNICODE_OTHER_SETS', 'Uncommon sets in the same encoding.', 'u8', other, '{}'))
    out.append(table('UNICODE_SET_AT', 'Table (1 bit), start (15 bits) and end (16 bits) of each set.', 'u32', spans))
    out.append(f'/// Properties of strings, in the order of UNICODE_STRING_AT. RGI_Emoji is all of them.\nconst UNICODE_STRING_NAMES: str = "' + '\\n'.join(STRINGS) + '"\n')
    out.append(table('UNICODE_STRINGS', 'Rows of a length and that many positions: twice a character, or twice a set plus one.', 'u32', cells))
    out.append(table('UNICODE_STRING_AT', 'Where the rows of each property of strings start.', 'u32', starts, '{}'))
    out.extend(normalization(directory))
    (ROOT / 'engine/src/unicode_data.blood').write_text('\n'.join(out))


if __name__ == '__main__':
    main()
