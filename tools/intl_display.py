#!/usr/bin/env python3
"""Build DisplayNames tables for en and fr, the locales in QuickJS 6daaa0f's
display_names_data. Pass a directory containing the three npm tarballs to run offline.
"""
import hashlib
import json
from pathlib import Path
import sys
import tarfile
import textwrap
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
VERSION = '48.0.0'
PACKAGES = {
    'localenames': 'b79db910fe2ba45ef20ca2f34ee5c269920a232a43e9af47676b79dfa6c03ac7',
    'numbers': 'd3d12515b0f6f7c4b5f82586b52b16164a0cffbf4d45a9f2bd894380a96b1cb3',
    'dates': '72fece9f1c86dc2a5e5ae71fdece65f0dc9907ce4371453b3033cb6ed0c2438b',
}
LOCALES = ('en', 'fr')
FIELDS = {
    'era': 'era', 'year': 'year', 'quarter': 'quarter', 'month': 'month', 'weekOfYear': 'week',
    'weekday': 'weekday', 'day': 'day', 'dayPeriod': 'dayperiod', 'hour': 'hour', 'minute': 'minute',
    'second': 'second', 'timeZoneName': 'zone',
}


def read(cache):
    data = {loc: {} for loc in LOCALES}
    for package, sha in PACKAGES.items():
        name = f'cldr-{package}-full'
        path = cache / f'{name}-{VERSION}.tgz'
        if not path.exists():
            cache.mkdir(parents=True, exist_ok=True)
            with urllib.request.urlopen(f'https://registry.npmjs.org/{name}/-/{path.name}') as response:
                path.write_bytes(response.read())
        if hashlib.sha256(path.read_bytes()).hexdigest() != sha:
            sys.exit(f'archive does not match the pinned CLDR SHA-256: {path}')
        with tarfile.open(path) as archive:
            for member in archive:
                parts = member.name.split('/')
                if len(parts) != 4 or parts[:2] != ['package', 'main'] or parts[2] not in data:
                    continue
                loc, file = parts[2:]
                if file in ('scripts.json', 'languages.json', 'variants.json', 'territories.json',
                            'localeDisplayNames.json', 'currencies.json', 'dateFields.json'):
                    data[loc][file] = json.load(archive.extractfile(member))['main'][loc]
    return data


def labels(data):
    display = data['localeDisplayNames.json']['localeDisplayNames']
    patterns = display['localeDisplayPattern']
    if patterns['localePattern'] != '{0} ({1})' or patterns['localeSeparator'] != '{0}, {1}':
        sys.exit('new locale composition pattern requires a formatter change')
    rows = {}
    for key, group in [('L', 'languages'), ('R', 'territories'), ('S', 'scripts'), ('V', 'variants')]:
        for code, name in data[group + '.json']['localeDisplayNames'][group].items():
            code, _, alt = code.partition('-alt-')
            if alt not in ('', 'short') or '-menu-' in code:
                continue
            rows[('+' if alt else '') + key + (code.lower() if key == 'V' else code)] = name
    for code, name in display['types']['calendar'].items():
        if '-alt-' not in code:
            code = {'gregorian': 'gregory', 'ethiopic-amete-alem': 'ethioaa'}.get(code, code)
            rows['C' + code] = name
    for code, item in data['currencies.json']['numbers']['currencies'].items():
        rows['M' + code] = item['displayName']
    fields = data['dateFields.json']['dates']['fields']
    for code, field in FIELDS.items():
        for prefix, suffix in [('', ''), ('+', '-short'), ('~', '-narrow')]:
            rows[prefix + 'D' + code] = fields[field + suffix]['displayName']
    # tag_lookup separates records at ASCII whitespace. Preserve non-breaking spaces.
    for key, label in sorted(rows.items()):
        if '_' in label or any(ord(c) < 32 for c in label) or '"#' in label:
            sys.exit(f'unsupported character in {key}: {label!r}')
        yield key + ':' + label.replace(' ', '_')


def generate(data):
    lines = [
        f'/// Generated from CLDR {VERSION} by tools/intl_display.py. Do not edit.',
        '/// Copyright © 2004-2025 Unicode, Inc. Unicode License v3: docs/unicode-license.txt.',
        '/// English and French, matching the locale set in QuickJS intl/locale-data.c.',
        'namespace hb', '',
        '/// L language, R region, S script, V variant, C calendar, M currency, D date/time field.',
        '/// Prefix + for short, ~ for narrow. Underscores encode spaces for tag_lookup.',
    ]
    for loc in LOCALES:
        text = textwrap.fill(' '.join(labels(data[loc])), 110, break_on_hyphens=False, break_long_words=False)
        lines.append(f'const DISPLAY_{loc.upper()}: str = apart(r#"{text}\n"#)\n')
    return '\n'.join(lines)


if __name__ == '__main__':
    data = read(Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / '.deps')
    (ROOT / 'engine/src/intl_display_data.blood').write_text(generate(data), encoding='utf-8')
