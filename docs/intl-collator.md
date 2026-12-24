# Collation coverage

`Intl.Collator` and `String.prototype.localeCompare` use the same Blood comparator.
The default locale is `en-US`, with Unicode root ordering. Accepting a locale in
`supportedLocalesOf` does not mean it has its own ordering. For example, German
uses root order for sorting unless a collation such as `phonebk` is requested.

## Which locales have different rules?

The generated table contains 143 non-root entries across 100 languages plus
shared search, emoji and European ordering rules. Identical entries share data:
there are 131 distinct sets of changes to the root. An entry can change letter
weights, script order, punctuation, case order or accent direction.

For ordinary sorting, the following 101 locale keys have changes:

```text
af am ar as az be bg blo bn bo br bs bs-Cyrl ceb chr cs cy da dsb ee el
en-US-posix eo es et fa fa-AF ff-Adlm fi fil fo fr-CA fy gl gu ha haw he hi
hr hsb hu hy ig is ja ka kk kk-Arab kl km kn ko kok ku ky lkt ln lo lt lv
mk ml mn mr mt my ne no nso om or pa pl ps ro ru se si sk sl smn sq sr
sr-Latn sv ta te th tk tn to tr ug uk ur uz vi wo yi yo
```

Lookup tries the variant, script, region and language, then root. `nb` and `nn`
use `no`. Chinese uses `stroke` for `Hant` or, without a script, TW, HK and MO;
otherwise it uses `pinyin`. For example, Swedish places `ä` after `z`, Canadian
French compares accents backwards, and Hungarian treats `dzs` as one letter.

| `collation` option or `-u-co-` value | Locales |
| --- | --- |
| `emoji`, `eor` | Shared across locales |
| `compat` | ar |
| `dict` | si |
| `phonebk` | de, with separate de-AT rules |
| `phonetic` | ln |
| `pinyin`, `stroke`, `zhuyin` | zh |
| `searchjl` | ko |
| `trad` | bn, es, fi, kn, sv, vi |
| `unihan` | ja, ko, zh |

`usage: "search"` selects separate rules for `az bs ca da de es fi fo gl hr is
kl ko no se sk smn sr-Latn sv tr`. All other locales use shared search rules.
An unsupported but well-formed option leaves a supported locale extension in
effect. The resolved locale does not add an extension supplied only by an option.

## Where comparison can differ

The comparator orders base letters, accents and case/variants in separate passes.
It handles contractions, expansions and decimal runs, including mixed scripts.
It normalizes to NFD first, even when ICU would use a shortcut for partly
composed text. For example, Vietnamese `ơ` followed by a combining circumflex
compares equal to its full decomposition here. ICU 78.3 can order them differently.
The tables do not reproduce every ICU context rule or locale fallback. Private-use
characters, unassigned code points and lone surrogates use scalar order.

## Data provenance

Run `python3 tools/intl_collator.py` on x86-64 Linux with `dpkg-deb` to regenerate
`engine/src/intl_collator_data.blood`. The generator verifies SHA-256 digests for
the Debian ICU 78.3 package, CLDR 48 core archive, Unicode 17 character data and
ICU license. It needs no network after the inputs are cached. The engine uses only
the generated data and needs no ICU library or OS locale at runtime.

See the [ICU](icu-license.txt), [CLDR](cldr-license.txt) and
[Unicode](unicode-license.txt) license notices.
