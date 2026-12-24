#!/usr/bin/env python3
"""Generate engine/src/intl_number_data.blood from the CLDR release pinned QuickJS uses.

Usage: tools/intl_number.py [DIR]    DIR holds or receives the downloaded npm package (default .deps/cldr).
"""
import hashlib
import io
import json
import re
import sys
import tarfile
import urllib.request
from pathlib import Path

VERSION = '48.2.0'
PACKAGE = f'cldr-numbers-full-{VERSION}.tgz'
SHA256 = '2d17a1453c559a62112caeed52e0bcfe3cb8539c99d239ae7b7ed4d0827679d9'
ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'engine/src'
SYMBOLS = ('decimal', 'group', 'plusSign', 'minusSign', 'percentSign', 'infinity', 'nan')


def read(directory):
    """The numbers and currencies of every CLDR locale."""
    path = directory / PACKAGE
    if not path.exists():
        directory.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(f'https://registry.npmjs.org/cldr-numbers-full/-/{PACKAGE}') as response:
            path.write_bytes(response.read())
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != SHA256:
        sys.exit(f'{path} does not match its pinned SHA-256')
    locales = {}
    with tarfile.open(fileobj=io.BytesIO(data)) as archive:
        for member in archive:
            match = re.fullmatch(r'package/main/([^/]+)/(numbers|currencies)\.json', member.name)
            if match:
                name = match[1]
                locales.setdefault(name, {}).update(json.load(archive.extractfile(member))['main'][name]['numbers'])
    return locales


def affixes(pattern):
    """Keep what surrounds the number: 0 is the number, and ¤, % and - stand for symbols."""
    text = pattern.replace("'", '')
    text, count = re.subn(r'[#0][#0,.]*', '0', text)
    assert count == 1, pattern
    return text.strip()


def signed(pattern):
    """The positive and the negative pattern."""
    positive, _, negative = pattern.partition(';')
    return [affixes(positive), affixes(negative) if negative else '-' + affixes(positive)]


def compact(patterns):
    """One entry for each power of ten from 3: the exponent taken out in base 36, then the pattern.

    An entry is empty when CLDR does not shorten numbers of that size.
    """
    entries = []
    while (pattern := patterns.get(f'1{"0" * (len(entries) + 3)}-count-other')) is not None:
        pattern = pattern.partition(';')[0].replace("'", '')
        zeros = re.search('0+', pattern)[0]
        exponent = len(entries) + 3 - len(zeros) + 1
        text = pattern.replace(zeros, '0')
        entries.append('' if text == '0' else '0123456789abcdefghijklmnopqrstuvwxyz'[exponent] + text)
    return '|'.join(entries)


def table(values):
    """Number distinct values in order of first use."""
    numbers = {}
    return numbers, lambda value: numbers.setdefault(value, len(numbers))


def layout(numbers, system, compact_id):
    """Everything that depends on the numbering system, as |-separated fields."""
    decimal = numbers[f'decimalFormats-numberSystem-{system}']
    currency = numbers[f'currencyFormats-numberSystem-{system}']
    symbols = numbers[f'symbols-numberSystem-{system}']
    groups = decimal['standard'].partition('.')[0].split(',')
    fields = [symbols[name] for name in SYMBOLS]
    fields += signed(decimal['standard']) + signed(numbers[f'percentFormats-numberSystem-{system}']['standard'])
    fields += signed(currency['standard']) + signed(currency.get('accounting', currency['standard']))
    # The rightmost group, the others, and how many digits must precede the last. 0 when the locale does not group.
    fields += [str(len(groups[-1]) if len(groups) > 1 else 0), str(len(groups[-2 if len(groups) > 2 else -1]) if len(groups) > 1 else 0)]
    fields += [numbers['minimumGroupingDigits']]
    fields += [str(compact_id(compact(decimal[width]['decimalFormat']))) for width in ('short', 'long')]
    assert not any('|' in field for field in fields)
    return '|'.join(fields)


def likely():
    """The likely subtags the engine looks up, from its generated tag tables."""
    text = (SOURCE / 'intl_tag_data.blood').read_text()
    return dict(row.split(':') for row in re.search(r'TAG_LIKELY: str = r#"(.*?)"#', text, re.S)[1].split())


def find(rows, subtags, name):
    """The same search as intl_number_row in the engine."""
    while name:
        if name in rows:
            return rows[name]
        if name in subtags:
            for key in (subtags[name], subtags[name].rpartition('-')[0]):
                if key in rows:
                    return rows[key]
        name = name.rpartition('-')[0]
    return rows.get('und')


def string(value):
    """A Blood literal that shows invisible characters as escapes."""
    out = []
    for c in value:
        if c in '"\\':
            out.append('\\' + c)
        elif c == '$':
            out.append('$$')
        elif c.isprintable() and c != '­':
            out.append(c)
        else:
            out.append(f'\\u{{{ord(c):x}}}')
    return f'"{"".join(out)}"'


def main():
    locales = read(Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / '.deps/cldr')
    layouts, layout_id = table([])
    compacts, compact_id = table([])
    currencies, currency_id = table([])
    rows = {}
    for name, numbers in sorted(locales.items()):
        first = numbers['defaultNumberingSystem']
        others = sorted(key.rpartition('-')[2] for key in numbers if key.startswith('symbols-'))
        systems = [first] + [system for system in others if system != first]
        symbols = {code: entry['symbol'] for code, entry in numbers['currencies'].items() if entry.get('symbol', code) != code}
        assert not any(c in symbol for symbol in symbols.values() for c in '_:')
        assert 'latn' in systems
        rows[name] = (tuple((system, layout(numbers, system, compact_id)) for system in systems),
                      ''.join(f'{code}:{symbol.replace(" ", "_")} ' for code, symbol in sorted(symbols.items())))

    # Leave out each locale whose fallback already gives the same data.
    subtags = likely()
    kept = {}
    for name in sorted(rows, key=lambda name: (name.count('-'), name)):
        if find(kept, subtags, name) != rows[name]:
            kept[name] = rows[name]
    for name, row in rows.items():
        assert find(kept, subtags, name) == row, name

    index = [f'{name}:{currency_id(symbols)},' + ','.join(f'{system},{layout_id(row)}' for system, row in systems)
             for name, (systems, symbols) in sorted(kept.items())]
    lines = [
        f'/// Generated by tools/intl_number.py from CLDR {VERSION}; do not edit.',
        '/// Copyright © 1991-2026 Unicode, Inc. See docs/unicode-license.txt for the Unicode License v3.',
        'namespace hb', '',
        '/// Sorted locale:currencies, then each numbering system that has symbols and its layout, the default system first.',
        '/// A locale is absent when its fallback has the same data.',
        '/// tag_lookup needs a separator after every entry, also the last.',
        'const NUMBER_LOCALES: str = r#"',
    ]
    width = 0
    for entry in index:
        if width == 0 or width + len(entry) >= 118:
            lines.append(entry)
            width = len(entry)
        else:
            lines[-1] += ' ' + entry
            width += len(entry) + 1
    lines.append('"#')
    lines[7:9] = [lines[7] + lines[8]]
    for comment, constant, values in (
        ('Seven symbols, the positive and negative decimal, percent, currency and accounting patterns, two group sizes and\n'
         '/// the digits needed before the last group, and the short and long compact patterns, separated by |.\n'
         '/// In a pattern 0 is the number and ¤, % and - are symbols.',
         'NUMBER_LAYOUTS', layouts),
        ('For each power of ten from 3, the exponent to take out in base 36 and the pattern. Empty: written in full.',
         'NUMBER_COMPACT', compacts),
        ('Sorted code:symbol, where _ is a space. A code that is absent has no symbol.', 'NUMBER_CURRENCIES', currencies),
    ):
        lines += ['', f'/// {comment}', f'const {constant}: [str; {len(values)}] = [']
        lines += [f'    {string(value)}' for value in values] + [']']
    (SOURCE / 'intl_number_data.blood').write_text('\n'.join(lines) + '\n')
    print(f'{len(kept)} of {len(rows)} locales, {len(layouts)} layouts, {len(compacts)} compact tables, {len(currencies)} currency tables')


main()
