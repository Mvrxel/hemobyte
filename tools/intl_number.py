#!/usr/bin/env python3
"""Generate the NumberFormat tables from the CLDR release pinned QuickJS uses.

Usage: tools/intl_number.py [DIR]    DIR holds or receives the downloaded npm packages (default .deps/cldr).
"""
import hashlib
import io
import json
import re
import sys
import tarfile
import unicodedata
import urllib.request
from pathlib import Path

VERSION = '48.2.0'
SHA256 = {
    'numbers': '2d17a1453c559a62112caeed52e0bcfe3cb8539c99d239ae7b7ed4d0827679d9',
    'units': '754d55f183570c53029a77493302f432fb3e905df35a715f9cb022e2ebcb093c',
}
ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'engine/src'
SYMBOLS = ('decimal', 'group', 'plusSign', 'minusSign', 'percentSign', 'infinity', 'nan', 'exponential')
# After the default, use the order of PLURAL_CATEGORIES, then the explicit count 1.
COUNTS = ('other', 'zero', 'one', 'two', 'few', 'many', '1')


def read(directory, kind):
    """The requested CLDR files for every locale."""
    package = f'cldr-{kind}-full'
    path = directory / f'{package}-{VERSION}.tgz'
    if not path.exists():
        directory.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(f'https://registry.npmjs.org/{package}/-/{path.name}') as response:
            path.write_bytes(response.read())
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != SHA256[kind]:
        sys.exit(f'{path} does not match its pinned SHA-256')
    with tarfile.open(fileobj=io.BytesIO(data)) as archive:
        for member in archive:
            match = re.fullmatch(r'package/main/([^/]+)/(numbers|currencies|units)\.json', member.name)
            if match:
                name = match[1]
                yield name, json.load(archive.extractfile(member))['main'][name][kind]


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


def forms(patterns, prefix):
    """Keep only the variants that differ from the default (other)."""
    default = patterns[prefix + 'other']
    result = [patterns.get(prefix + key, default) for key in COUNTS]
    assert all(not any(c in text for c in '^|\n\r') for text in result)
    return '^'.join(text if not i or text != default else '' for i, text in enumerate(result)).rstrip('^')


def compact(patterns):
    """One entry for each power of ten from 3: the exponent taken out in base 36, then the pattern.

    An entry is empty when CLDR does not shorten numbers of that size.
    """
    entries = []
    while (prefix := f'1{"0" * (len(entries) + 3)}-count-') + 'other' in patterns:
        zeros = re.search('0+', patterns[prefix + 'other'])[0]
        exponent = len(entries) + 3 - len(zeros) + 1
        alternatives = {k: v.partition(';')[0].replace("'", '').replace(zeros, '0')
                        for k, v in patterns.items() if k.startswith(prefix)}
        assert all(s.count('0') <= 1 for s in alternatives.values())
        text = forms(alternatives, prefix)
        entries.append('' if text == '0' else '0123456789abcdefghijklmnopqrstuvwxyz'[exponent] + text)
    return '|'.join(entries)


def unit_data(directory):
    """Intern patterns and complete width rows; each offset counts UTF-8 bytes."""
    source = (SOURCE / 'intl_number.blood').read_text()
    simple = re.findall(r'"([a-z-]+)"', re.search(r'const SIMPLE_UNITS: .*? = \[(.*?)\]', source, re.S)[1])
    compounds = {f'{a}-per-{b}' for a in simple for b in simple}
    data = bytearray()
    offsets = {}

    def intern(row):
        if row not in offsets:
            offsets[row] = str(len(data))
            data.extend((row + '\n').encode())
        return offsets[row]

    def entry(item, per):
        # UTS 35: prefer the dedicated compound unit, then a perUnitPattern,
        # then compose with the singular form of the denominator.
        pattern = forms(item, 'unitPattern-count-')
        denominator = item.get('perUnitPattern')
        if not denominator:
            one = item.get('unitPattern-count-one', item['unitPattern-count-other'])
            denominator = per.replace('{1}', one.replace('{0}', '').strip())
        row = pattern + '|' + denominator
        assert '0' not in row.replace('{0}', '') and row.count('|') == 1 and '"#' not in row
        return intern(row.replace('{0}', '0'))

    locales = {}
    dedicated = None
    for name, units in read(directory, 'units'):
        widths = []
        for width in ('short', 'narrow', 'long'):
            fields = units[width]
            items = {key.partition('-')[2]: value for key, value in fields.items()}
            compound = sorted(items.keys() & compounds)
            if dedicated is None:
                dedicated = compound
            assert compound == dedicated
            per = fields['per']['compoundUnitPattern']
            widths.append(intern('|'.join(entry(items[unit], per) for unit in simple + dedicated)))
        locales[name] = '|'.join(widths)
    index = ''.join(f'{name}:{row}\n' for name, row in sorted(locales.items()))
    names = ', '.join(map(string, dedicated))
    (SOURCE / 'intl_unit_data.blood').write_text(
        f'/// Generated by tools/intl_number.py from CLDR {VERSION}; do not edit.\n'
        '/// Copyright © 1991-2026 Unicode, Inc. See docs/unicode-license.txt for the Unicode License v3.\n'
        'namespace hb\n\n'
        f'const COMPOUND_UNITS: [str; {len(dedicated)}] = [{names}]\n\n'
        '/// Locale: short, narrow and long row offsets. Each row indexes SIMPLE_UNITS then COMPOUND_UNITS.\n'
        f'const NUMBER_UNIT_LOCALES: str = apart(r#"{index}"#)\n\n'
        '/// Each unit has plural forms and a denominator pattern separated by |. 0 marks the number.\n'
        f'const NUMBER_UNIT_DATA: str = apart(r#"{data.decode()}"#)\n')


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
    for spacing in currency['currencySpacing'].values():
        assert spacing == {'currencyMatch': '[[:^S:]&[:^Z:]]', 'surroundingMatch': '[:digit:]', 'insertBetween': '\xa0'}
    if 'unitPattern-count-other' not in currency:
        currency = numbers['currencyFormats-numberSystem-latn']
    fields.append(forms(currency, 'unitPattern-count-').replace('{0}', '0').replace('{1}', '¤'))
    assert not any('|' in field for field in fields)
    return '|'.join(fields)


def likely():
    """The likely subtags the engine looks up, from its generated tag tables."""
    text = (SOURCE / 'intl_tag_data.blood').read_text()
    return dict(row.split(':') for row in re.search(r'TAG_LIKELY: str = apart\(r#"(.*?)"#', text, re.S)[1].split())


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


def currency_data(locales):
    """Narrow symbols and pluralized currency names have different inheritance from ordinary symbols."""
    narrow, narrow_id = table([])
    names, name_id = table([])
    index = []
    joined = set()
    for locale, data in sorted(locales.items()):
        symbols = []
        labels = []
        for code, item in sorted(data['currencies'].items()):
            regular = item.get('symbol', code)
            symbol = item.get('symbol-alt-narrow', regular)
            for text in (regular, symbol):
                for c in (text[0], text[-1]):
                    if unicodedata.category(c)[0] in 'SZ':
                        joined.add(c)
            if symbol != code:
                symbols.append(f'{code}:{symbol}')
            if 'displayName-count-other' in item:
                labels.append(f'{code}:{forms(item, "displayName-count-")}')
        index.append(f'{locale}:{narrow_id(tuple(symbols))}|{name_id(tuple(labels))}\n')
    lines = [
        f'/// Generated by tools/intl_number.py from CLDR {VERSION}; do not edit.',
        '/// Copyright © 1991-2026 Unicode, Inc. See docs/unicode-license.txt for the Unicode License v3.',
        'namespace hb', '',
        '/// CLDR currencySpacing: the symbol and separator characters that can touch digits.',
        f'const CURRENCY_JOINED: str = {string("".join(sorted(joined)))}', '',
        '/// Locale: narrow symbol table | currency name table.',
        f'const NUMBER_CURRENCY_LOCALES: str = apart(r#"{"".join(index)}"#)',
    ]
    for constant, rows in [('NUMBER_NARROW_SYMBOLS', narrow), ('NUMBER_CURRENCY_NAMES', names)]:
        lines += ['', '/// Sorted code:value. _ is a space, ^ separates plural forms. Missing entries use the code.',
                  f'const {constant}: [str; {len(rows)}] = [']
        for row in rows:
            assert all('_' not in entry for entry in row)
            text = ''.join(entry.replace(' ', '_') + ' ' for entry in row)
            lines.append(f'    {string(text)}')
        lines.append(']')
    (SOURCE / 'intl_currency_data.blood').write_text('\n'.join(lines) + '\n')


def main():
    directory = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / '.deps/cldr'
    unit_data(directory)
    locales = {}
    for name, values in read(directory, 'numbers'):
        locales.setdefault(name, {}).update(values)
    currency_data(locales)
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
        'const NUMBER_LOCALES: str = apart(r#"',
    ]
    width = 0
    for entry in index:
        if width == 0 or width + len(entry) >= 118:
            lines.append(entry)
            width = len(entry)
        else:
            lines[-1] += ' ' + entry
            width += len(entry) + 1
    lines.append('"#)')
    lines[7:9] = [lines[7] + lines[8]]
    for comment, constant, values in (
        ('Eight symbols, the positive and negative decimal, percent, currency and accounting patterns, two group sizes and\n'
         '/// the digits needed before the last group, short and long compact patterns, and currency name patterns.\n'
         '/// In a pattern 0 is the number and ¤, % and - are symbols.',
         'NUMBER_LAYOUTS', layouts),
        ('For each power of ten from 3, the exponent to take out in base 36 and the pattern. Empty: written in full.\n'
         '/// ^ separates other, zero, one, two, few, many and exact 1. Omitted forms use other.',
         'NUMBER_COMPACT', compacts),
        ('Sorted code:symbol, where _ is a space. A code that is absent has no symbol.', 'NUMBER_CURRENCIES', currencies),
    ):
        lines += ['', f'/// {comment}', f'const {constant}: [str; {len(values)}] = [']
        lines += [f'    {string(value)}' for value in values] + [']']
    (SOURCE / 'intl_number_data.blood').write_text('\n'.join(lines) + '\n')
    print(f'{len(kept)} of {len(rows)} locales, {len(layouts)} layouts, {len(compacts)} compact tables, {len(currencies)} currency tables')


main()
