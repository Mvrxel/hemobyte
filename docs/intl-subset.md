# Build with fewer Intl locales, or without Intl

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

## Build without Intl

`none` instead of the locales exports an engine without `Intl`, `Temporal` and all their tables:

```sh
python3 tools/intl_subset.py --output build/none none
cd build/none && mkdir -p build
blood build --release --lto full shell.main -o build/hemobyte
blood build --release hemobyte-c --emit cdylib --emit-header build/hemobyte.h -o build/libhemobyte.so
```

The program has 4.0 MB instead of 13.5 MB, and the library 4.1 MB instead of 13.8 MB.

Scripts then find neither name. The locale methods of numbers and dates throw a `TypeError` that says why, and so do `localeCompare`, `toLocaleUpperCase` and `toLocaleLowerCase` with a locale. Without a locale and options, `localeCompare` still sorts ASCII text as the full engine does. It can throw for other text.

**Tell the model that there is no `Intl`.** We ran the [300 scripts of the first-try benchmark](first-try.md), whose author did not know: 267 gave the right result, against 299 with the full engine and 275 in QuickJS. 32 of the other 33 stopped with an error, 31 of those for want of `Intl`, and one gave a wrong text. In QuickJS 9 of 25 gave a wrong one.

A Blood project that [fetches the engine](../examples/embed/README.md#leave-out-intl-and-temporal) leaves them out in its own code, and the npm package has [an option](../wasm/README.md#without-intl).
