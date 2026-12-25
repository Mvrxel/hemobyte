#!/usr/bin/env python3
"""Generate the Gregorian date tables from a local installation of CLDR 48.2.0, the data of ICU 78.3.

npm install --prefix build/cldr --ignore-scripts cldr-dates-full@48.2.0 \
  cldr-core@48.2.0 cldr-numbers-full@48.2.0
python3 tools/intl_datetime.py

No network or system locale is consulted by the generator or the VM.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CLDR = ROOT / 'build/cldr/node_modules'
STYLES = ('full', 'long', 'medium', 'short')
WIDTHS = ('abbreviated', 'wide', 'narrow')
# ICU has a pattern for each of these fields alone, which CLDR leaves out.
SINGLE = ('G', 'a', 'm', 's', 'v')


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def skeletons(directories):
    """Every set of fields for which a locale has a pattern, in ICU's order. No quarters, weeks, plurals or variants."""
    keys = set(SINGLE)
    for directory in directories:
        cal = read(directory / 'ca-gregorian.json')['main'][directory.name]['dates']['calendars']['gregorian']
        keys.update(key for key in cal['dateTimeFormats']['availableFormats'] if not re.search('[-QwW]', key))
    return sorted(keys)


def data(locale, rules, keys):
    dates = CLDR / 'cldr-dates-full/main' / locale
    cal = read(dates / 'ca-gregorian.json')['main'][locale]['dates']['calendars']['gregorian']
    names = read(dates / 'timeZoneNames.json')['main'][locale]['dates']['timeZoneNames']
    fields = read(dates / 'dateFields.json')['main'][locale]['dates']['fields']
    periods = cal['dayPeriods']['format']
    half = periods['abbreviated']
    utc = names['zone']['Etc']['UTC']
    formats = cal['dateTimeFormats']
    # The clock of the style patterns. A quoted h is text, as in fr-CA's HH 'h' mm.
    clock = re.sub("'[^']*'", '', cal['timeFormats']['short'])
    row = ['h12' if 'h' in clock else 'h23',
           names['gmtFormat'], names['gmtZeroFormat'], utc['short']['standard'],
           utc.get('long', utc['short'])['standard'],
           formats['intervalFormats']['intervalFormatFallback'], half['am'], half['pm']]
    for table in (cal['dateFormats'], cal['timeFormats'], cal['dateTimeFormats-atTime']['standard']):
        row.extend(table[style] for style in STYLES)
    for width in WIDTHS:
        row.extend(cal['months']['format'][width][str(i)] for i in range(1, 13))
        row.extend(cal['days']['format'][width][day] for day in ('sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'))
        era = cal['eras'][dict(abbreviated='eraAbbr', wide='eraNames', narrow='eraNarrow')[width]]
        row.extend([era['0'], era['1']])
    row.extend(formats['availableFormats'].get(key, key if key in SINGLE else '') for key in keys)
    # How a field joins a pattern that lacks it, and the name of the field there.
    items = formats['appendItems']
    assert all(items[key] == '{0} ({2}: {1})' for key in ('Month', 'Day', 'Hour', 'Minute', 'Second')), locale
    assert items['Era'] == items['Year'], locale
    row.extend(items[key] for key in ('Year', 'Day-Of-Week', 'Timezone'))
    row.extend(fields[key]['displayName'] for key in ('month', 'day', 'minute', 'second'))
    # A rule may span midnight. Store the index of the localized label for
    # each half-hour, plus exact noon. Midnight uses the ordinary night label.
    rule = rules.get(locale, rules.get(locale.split('-')[0], {}))
    keys = ['am', 'pm'] + [key for key in rule if key not in ('am', 'pm', 'midnight')]
    mapping = []
    for i in range(48):
        t = f'{i // 2:02}:{i % 2 * 30:02}'
        selected = 'am' if i < 24 else 'pm'
        for key, r in rule.items():
            if '_from' not in r:
                continue
            a, b = r['_from'], r['_before']
            if a <= t < b or (b <= a and (t >= a or t < b)):
                selected = key
        mapping.append(chr(65 + keys.index(selected)))
    mapping.append(chr(65 + keys.index('noon')) if 'noon' in keys else mapping[24])
    row.extend([''.join(mapping), str(len(keys))])
    for width in WIDTHS:
        row.extend(periods[width].get(key, periods['wide'].get(key, '')) for key in keys)
    # Names that stand alone, where they differ: Russian декабрь, but 5 декабря.
    for part, count in (('months', 12), ('days', 7)):
        for width in WIDTHS:
            alone = cal[part]['stand-alone'][width]
            row.append('' if alone == cal[part]['format'][width] else ';'.join(alone.values()))
            assert row[-1].count(';') in (0, count - 1), locale
    row = [v['_value'] if isinstance(v, dict) else v for v in row]
    assert all('|' not in value and '"#' not in value and '\n' not in value for value in row), locale
    # Like V8, use an ordinary space for CLDR's narrow no-break one, which stands before AM and PM.
    return '|'.join(row).replace('\u202f', ' ')


def main():
    for package in ('cldr-core', 'cldr-dates-full', 'cldr-numbers-full'):
        if read(CLDR / package / 'package.json')['version'] != '48.2.0':
            raise SystemExit(f'{package} must be 48.2.0')
    rules = read(CLDR / 'cldr-core/supplemental/dayPeriods.json')['supplemental']['dayPeriodRuleSet']
    rows, tags = {}, []
    directories = sorted((CLDR / 'cldr-dates-full/main').iterdir())
    keys = skeletons(directories)
    for directory in directories:
        row = data(directory.name, rules, keys)
        tags.append(f'{directory.name}:{rows.setdefault(row, len(rows))}')
    lines = ['/// CLDR 48.2.0, generated by tools/intl_datetime.py. See docs/cldr-license.txt.',
             'namespace hb', '', 'const DTF_LOCALES: str = apart(r#"' + ' '.join(tags[:10])]
    lines.extend(' '.join(tags[i:i + 10]) for i in range(10, len(tags), 10))
    lines.extend(['"#)', '', f'const DTF_SKELETONS: [str; {len(keys)}] = [' +
                  ', '.join(map(json.dumps, keys)) + ']', '', f'const DTF_ROWS: [str; {len(rows)}] = ['])
    lines.extend(f'    r#"{row}"#,' for row in rows)
    lines.append(']')
    (ROOT / 'engine/src/intl_datetime_data.blood').write_text('\n'.join(lines) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
