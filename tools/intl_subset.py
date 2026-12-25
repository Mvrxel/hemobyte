#!/usr/bin/env python3
"""Export a Blood workspace with selected Intl locales, offline from the full generated tables."""
import argparse
import re
import shutil
from functools import cache
from pathlib import Path

from intl_collator import pack
from intl_tags import ROOT, table
from tzdata import table as array

SOURCE = ROOT / 'engine/src'


class Tables:
    """Read only the two declaration shapes emitted by the Intl generators.

    Keep string literals verbatim, including Blood escapes and interpolation quoting.
    Reject a changed table shape rather than silently using truncated rows.
    """
    def __init__(self, name):
        self.name = f'intl_{name}_data.blood'
        self.text = (SOURCE / self.name).read_text(encoding='utf-8')

    def raw(self, name, replacement=None):
        match = re.search(rf'const {name}: str = apart\(r#"(.*?)"#\)', self.text, re.S)
        if not match:
            raise ValueError(f'expected raw string {name}')
        if replacement is not None:
            self.text = self.text[:match.start(1)] + replacement + self.text[match.end(1):]
        return match[1]

    def index(self, name):
        return dict(item.split(':', 1) for item in self.raw(name).split())

    def filter(self, name, keep, convert):
        rows = self.index(name)
        self.raw(name, ''.join(f'{tag}:{convert(rows[tag])}\n' for tag in sorted(rows.keys() & keep)))

    def array(self, name, pattern, replacement=None):
        match = re.search(rf'const {name}: \[([^\n]+); (\d+)\] = \[\n(.*?)\n\]\n', self.text, re.S)
        if not match:
            raise ValueError(f'expected array {name}')
        rows = re.findall(pattern, match[3])
        if len(rows) != int(match[2]) or re.sub(pattern, '', match[3]).strip(' ,\n'):
            raise ValueError(f'unexpected rows in {name}')
        if replacement is not None:
            self.text = self.text[:match.start()] + array(name, match[1], replacement, 1) + self.text[match.end():]
        return rows

    def write(self, out):
        (out / self.name).write_text(self.text, encoding='utf-8')


class Pool:
    """Remap referenced row IDs in first-use order, including nested references."""
    def __init__(self):
        self.ids = {}

    def __call__(self, old):
        return str(self.ids.setdefault(int(old), len(self.ids)))

    def retain(self, data, name, convert=str, pattern=r'r#".*?"#|"(?:[^"\\]|\\.)*"'):
        rows = data.array(name, pattern)
        data.array(name, pattern, [convert(rows[i]) for i in self.ids])


def locales(requested):
    # DTF_LOCALES includes the entire CLDR locale set, even identical rows.
    # The compact number and list indexes omit entries inherited from parents.
    stock = set(Tables('datetime').index('DTF_LOCALES')) - {'und'}
    likely = Tables('tag').index('TAG_LIKELY')
    number = (SOURCE / 'intl_number.blood').read_text(encoding='utf-8')
    scripts = re.search(r'const REGION_SCRIPTS: str = "([^"]+)"', number)
    explicit = dict(item.split(':') for item in scripts[1].split())
    likely.update(explicit)
    choices = stock | {'smi', 'nah', 'en-US-posix'}
    regions = {}
    for tag, full in likely.items():
        lang, script, region = full.split('-')
        if lang not in stock or tag.split('-')[0] != lang:
            continue
        if tag == lang or tag in stock:
            choices.update([full, f'{lang}-{region}'])
        short = f'{lang}-{region}'
        parent = f'{lang}-{script}'
        # Follow intl_fallbacks: zh-TW implies zh-Hant, but zh-US uses zh.
        if tag == short and parent in stock and (tag in explicit or likely.get(parent) == full):
            regions[short] = parent
            choices.add(short)
    names = {key.lower(): key for key in choices}
    available = set()
    for request in ['en-US', *requested]:
        if request.lower() not in names:
            raise ValueError(f'unknown locale {request!r}; use a CLDR base tag without extensions')
        tag = names[request.lower()]
        while tag:
            available.add(tag)
            if tag in regions:
                available.add(regions[tag])
            tag = tag.rpartition('-')[0]
    # Mirror intl_fallbacks. Keep underlying rows distinct from advertised tags.
    keep = {'und', *available}
    for tag in available:
        if tag in likely:
            keep.update([likely[tag], likely[tag].rpartition('-')[0]])
    # A regional alias must resolve to a prefix of the request, not to a
    # sibling tag. Keep zh-TW as the name while looking up zh-Hant's data.
    for short, script in regions.items():
        if script in available and short not in stock:
            available.add(short)
            keep.update([short, likely[short]])
    return available, keep


def dates(out, keep):
    for suffix, prefix in [('', 'DTF'), ('_calendar', 'DTF_CAL')]:
        data = Tables('datetime' + suffix)
        rows = Pool()
        data.filter(prefix + '_LOCALES', keep, lambda ids: ','.join(map(rows, ids.split(','))))
        rows.retain(data, prefix + '_ROWS')
        data.write(out)

    # Zone spans and period columns follow tzdata, independent of locale.
    data = Tables('datetime_zone')
    ids, names = Pool(), Pool()
    names(0)
    data.filter('DTF_ZONE_LOCALES', keep, ids)
    ids.retain(data, 'DTF_ZONE_IDS', lambda row: re.sub(r'\d{5}', lambda m: names(m[0]).zfill(5), row))
    names.retain(data, 'DTF_ZONE_NAMES')
    data.write(out)


def numbers(out, keep):
    data = Tables('number')
    currencies, layouts, compacts = Pool(), Pool(), Pool()
    # Use the runtime's field positions: additional symbols shift both IDs.
    source = (SOURCE / 'intl_number.blood').read_text(encoding='utf-8')
    short, long = (int(re.search(rf'const L_{field}: u64 = (\d+)', source)[1]) for field in ['SHORT', 'LONG'])

    def locale(row):
        fields = row.split(',')
        fields[0] = currencies(fields[0])
        fields[2::2] = map(layouts, fields[2::2])
        return ','.join(fields)

    def layout(row):
        fields = row[1:-1].split('|')
        for field in (short, long):
            fields[field] = compacts(fields[field])
        return '"' + '|'.join(fields) + '"'

    data.filter('NUMBER_LOCALES', keep, locale)
    currencies.retain(data, 'NUMBER_CURRENCIES')
    layouts.retain(data, 'NUMBER_LAYOUTS', layout)
    compacts.retain(data, 'NUMBER_COMPACT')
    data.write(out)

    if (out / 'intl_currency_data.blood').exists():
        data = Tables('currency')
        narrow, names = Pool(), Pool()

        def currency(row):
            symbol, name = row.split('|')
            return narrow(symbol) + '|' + names(name)

        data.filter('NUMBER_CURRENCY_LOCALES', keep, currency)
        narrow.retain(data, 'NUMBER_NARROW_SYMBOLS')
        names.retain(data, 'NUMBER_CURRENCY_NAMES')
        data.write(out)


def patterns(out, keep, source, prefix):
    # Locale -> row(s) of UTF-8 byte offsets -> pattern strings in one blob.
    data = Tables(source)
    old = data.raw(prefix + '_DATA').encode()
    new = bytearray()

    @cache
    def copy(offset, nested):
        start = int(offset)
        row = old[start:old.index(b'\n', start)]
        if nested:
            row = b'|'.join(copy(item, False) for item in row.split(b'|'))
        pos = str(len(new)).encode()
        new.extend(row + b'\n')
        return pos

    data.filter(prefix + '_LOCALES', keep, lambda ids: '|'.join(copy(i, True).decode() for i in ids.split('|')))
    data.raw(prefix + '_DATA', new.decode())
    data.write(out)


def lists(out, keep):
    data = Tables('list')
    styles, links, literals = Pool(), Pool(), Pool()
    literals(0)  # The no-affix sentinel.
    data.filter('LIST_LOCALE_ROWS', keep, styles)
    data.text = re.sub(r'LIST_DEFAULT: u64 = (\d+)', lambda m: 'LIST_DEFAULT: u64 = ' + styles(m[1]), data.text)
    styles.retain(data, 'LIST_STYLES', lambda row: re.sub(r'\d+', lambda m: links(m[0]), row), r'\[[\d, ]+\]')
    links.retain(data, 'LIST_PATTERNS', lambda row: re.sub(r'\d+', lambda m: literals(m[0]), row), r'\([\d, ]+\)')
    literals.retain(data, 'LIST_LITERALS')
    data.write(out)

    if 'fr' not in keep:
        data = Tables('display')
        data.raw('DISPLAY_FR', '')
        data.write(out)


def collations(out, keep, slim):
    data = Tables('collator')
    keys = keep | {'root'}
    if {'nb', 'nn'} & keep:
        keys.add('no')
    selected = {k for k in data.index('COLL_LOCALES') if k.partition('-u-co-')[0] in keys and not (slim and '-u-co-' in k)}
    groups = Pool()
    groups(0)  # Direct ASCII lookup requires root to be first.
    data.filter('COLL_LOCALES', selected, groups)
    kinds = sorted({k.split('-u-co-')[1] for k in selected if '-u-co-' in k} - {'search'})
    data.array('INTL_COLLATIONS', r'"[a-z]+"', [f'"{kind}"' for kind in kinds])

    # Each group owns ranges of four-digit base-90 cells, plus reorder rules.
    # The cells reference a shared contraction trie and expansion dictionary.
    digits = r'0x[0-9a-f]+|\d+'

    def values(name):
        return [int(item, 0) for item in data.array(name, digits)]

    old_groups, ranges, orders = map(values, ['COLL_GROUPS', 'COLL_RANGES', 'COLL_REORDER'])
    cells = data.raw('COLL_CELLS').replace('\n', '')
    new_groups, new_ranges, new_orders, new_cells = [], [], [], []
    count = 0
    for group in groups.ids:
        first, last, start, end, flags = old_groups[group * 5:group * 5 + 5]
        new_groups.extend([len(new_ranges), len(new_ranges) + last - first,
                           len(new_orders), len(new_orders) + end - start, flags])
        new_orders.extend(orders[start:end])
        for value in ranges[first:last]:
            point = value >> 43
            if slim and (0x3400 <= point < 0xa000 or 0x17000 <= point < 0x19000 or point >= 0x20000):
                continue    # Han and Tangut. A code point without a cell sorts after all others, by its number.
            offset = value & 0x3fffff
            length = ((value >> 22) & 0x1fffff) - point + 1
            new_ranges.append(hex(value - offset + count))
            new_cells.append(cells[offset * 4:(offset + length) * 4])
            count += length
        new_groups[-4] = len(new_ranges)
    data.array('COLL_GROUPS', digits, new_groups)
    data.array('COLL_RANGES', digits, new_ranges)
    data.array('COLL_REORDER', digits, new_orders or [0])
    packed = shared(data, ''.join(new_cells))
    data.raw('COLL_CELLS', wrapped(packed))
    data.write(out)

    data = Tables('locale')
    data.filter('LOCALE_COLLATIONS', keys, lambda row: ','.join(k for k in row.split(',') if k in kinds))
    data.write(out)


def wrapped(text):
    return '\n'.join(text[i:i + 120] for i in range(0, len(text), 120))


def shared(data, cells):
    """Keep only what the cells reference: expansions of 1 + 10n digits, and tries of [value, n, n * (code point, value)]."""
    extra, trie = (data.raw(name).replace('\n', '') for name in ['COLL_EXTRA', 'COLL_TRIE'])
    new_extra, new_trie, moved = [], [], {}
    used = {'extra': 0}

    def number(text, i):
        value = 0
        for char in text[4 * i:4 * i + 4]:
            value = value * 90 + ord(char) - 36
        return value

    def move(value):
        if value < 1 << 24 or value in moved:
            return moved.get(value, value)
        if value < 1 << 25:
            row = extra[value - (1 << 24):]
            row = row[:1 + 10 * (ord(row[0]) - 36)]
            moved[value] = (1 << 24) + used['extra']
            used['extra'] += len(row)
            new_extra.append(row)
            return moved[value]
        at = value - (1 << 25)
        size = number(trie, at + 1)
        row = [move(number(trie, at)), size]
        for i in range(size):
            row += [number(trie, at + 2 + 2 * i), move(number(trie, at + 3 + 2 * i))]
        moved[value] = (1 << 25) + len(new_trie)
        new_trie.extend(row)
        return moved[value]

    out = ''.join(pack(move(number(cells, i))) for i in range(len(cells) // 4))
    data.raw('COLL_EXTRA', wrapped(''.join(new_extra)))
    data.raw('COLL_TRIE', wrapped(''.join(map(pack, new_trie))))
    return out


def export(destination, requested, slim):
    available, keep = locales(requested)
    packages = ['engine', 'jit', 'cli', 'examples']
    if any(destination.is_relative_to(ROOT / name) for name in packages):
        raise ValueError('choose an output directory outside the source packages')
    destination.mkdir(parents=True)
    for name in ['workspace.blood', 'LICENSE']:
        shutil.copyfile(ROOT / name, destination / name)
    (destination / 'docs').mkdir()
    for notice in (ROOT / 'docs').glob('*-license.txt'):
        shutil.copyfile(notice, destination / 'docs' / notice.name)
    for name in packages:
        shutil.copytree(ROOT / name, destination / name, ignore=shutil.ignore_patterns('.blood', '__pycache__'))
    out = destination / 'engine/src'
    index = table('INTL_AVAILABLE', {tag: tag for tag in available})
    globals = str(not slim).lower()
    (out / 'intl_available_data.blood').write_text(f'namespace hb\n\n{index}\nconst INTL_GLOBALS: bool = {globals}\n')
    dates(out, keep)
    numbers(out, keep)
    patterns(out, keep, 'relative', 'RELATIVE')
    if (out / 'intl_unit_data.blood').exists():
        patterns(out, keep, 'unit', 'NUMBER_UNIT')
    lists(out, keep)
    collations(out, keep, slim)
    print('Installed:', ' '.join(sorted(available)))
    for folder in [SOURCE, out]:
        size = sum(p.stat().st_size for p in folder.glob('intl_*_data.blood'))
        print(f'{folder}: {size:,} bytes of generated Intl data')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', required=True, type=Path, help='new directory for the reduced workspace')
    parser.add_argument('--no-globals', action='store_true', help='leave out Intl and Temporal, but not toLocaleString and localeCompare')
    parser.add_argument('locales', nargs='+', help='CLDR base tags, e.g. fr-CA zh-TW')
    args = parser.parse_args()
    try:
        export(args.output.resolve(), args.locales, args.no_globals)
    except (ValueError, FileExistsError) as exc:
        parser.error(str(exc))
