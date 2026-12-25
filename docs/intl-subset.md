# Build with fewer Intl locales

The normal Blood build uses all checked-in locale data. For a smaller binary, export a new workspace with the locale data you need, then build the shell or your host there. Python reads the generated Blood tables offline. The export leaves your original workspace untouched and refuses to overwrite an existing directory.

```sh
python3 tools/intl_subset.py --output build/mini fr-CA zh-Hant de ar sr-ME smi nah
(cd build/mini && mkdir -p build && blood build --release shell.main -o build/hemobyte)
build/mini/build/hemobyte tests/intl/subset.js
```

Use CLDR base tags without extensions. For an English-only build, pass `en`. The tool prints the installed tags and the total bytes in `engine/src/intl_*_data.blood` before and after selection. Compare `wc -c build/hemobyte build/mini/build/hemobyte` after building both shells with the same flags. File sizes do not measure runtime memory.

## What happens to an unselected locale?

The export keeps English (`en` and the `en-US` default), the CLDR root, parents of selected tags and the script and region rows used by lookup. For example, selecting `fr-CA` makes `fr` available. A request for `fr-CH` resolves to `fr`. Selecting `zh-Hant` also lets `zh-TW` use Traditional Chinese. Selecting `zh-TW` keeps `zh-Hant` in turn. Selecting a language alone does not include all its regional data.

In a reduced build, `supportedLocalesOf` returns canonical requests that match installed data, including via a parent, with extensions intact. Constructors choose the first match and negotiate extensions from that request only. With no match, the constructor falls back to `en-US`, but `supportedLocalesOf` returns an empty list. The full build keeps QuickJS's permissive `supportedLocalesOf` behavior. Both builds can canonicalize tags outside the installed set.

All services share the available locale list. That does not guarantee a translation for every value. For example, `DisplayNames` still has names only in English and French and uses its configured code fallback for other selected languages. Unicode segmentation, tag metadata, shared collation weights, plural rules, calendar arithmetic, time zone identifiers and transitions remain available. `Intl.supportedValuesOf('collation')` lists the retained collation types. The full test suite assumes full locale data; use the subset check above for this example.

## Leave out `Intl` and `Temporal`

```sh
python3 tools/intl_subset.py --no-globals --output build/slim en
(cd build/slim && mkdir -p build && blood build --release shell.main -o build/hemobyte)
diff <(build/slim/build/hemobyte tests/intl/no-globals.js) <(build/hemobyte tests/intl/no-globals.js)
```

With `--no-globals`, a script that names `Intl` or `Temporal` gets a `ReferenceError`, and `Date.prototype.toTemporalInstant` is missing. **The locale methods of numbers, dates, strings and arrays stay.** In English they give what the full build gives, with all options and time zones. The command above compares 26,000 results. Two things differ:

- A locale that is not installed falls back to English, as in every reduced build. `(1234.5).toLocaleString('de')` gives `1,234.5`.
- `localeCompare` sorts Chinese characters and Tangut by code point, after all other scripts. It ignores collation types such as `-u-co-pinyin`.
