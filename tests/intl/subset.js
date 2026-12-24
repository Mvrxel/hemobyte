// Run with the reduced shell built in docs/intl-subset.md.
function equal(actual, expected) {
    if (actual !== expected) throw new Error(`${actual} != ${expected}`);
}

for (const C of [Intl.NumberFormat, Intl.DateTimeFormat, Intl.ListFormat, Intl.DurationFormat,
                 Intl.PluralRules, Intl.DisplayNames, Intl.Segmenter, Intl.Collator, Intl.RelativeTimeFormat]) {
    const opts = C === Intl.DisplayNames ? {type: 'region'} : {};
    const locales = ['zxx', 'und', 'ja', 'fr-fr', 'de-LU-u-nu-arab', 'fr-FR', 'zh-TW', 'en-US'];
    for (const localeMatcher of ['lookup', 'best fit']) {
        equal(C.supportedLocalesOf(locales, {localeMatcher}).join(), 'fr-FR,de-LU-u-nu-arab,zh-TW,en-US');
    }
    equal(new C('ja-u-nu-arab', opts).resolvedOptions().locale, 'en-US');
    equal(new C(['ja', 'fr-CH', 'de'], opts).resolvedOptions().locale, 'fr');
    equal(new C('zh-Hant-TW', opts).resolvedOptions().locale, 'zh-Hant');
    equal(new C('zh-US', opts).resolvedOptions().locale, 'zh');
    equal(new C('en-US', opts).resolvedOptions().locale, 'en-US');
}
equal(Intl.getCanonicalLocales(['iw', 'ja', 'und', 'zxx']).join(), 'he,ja,und,zxx');
equal(new Intl.NumberFormat(['ja', 'de-LU-u-nu-arab', 'de']).resolvedOptions().locale, 'de-u-nu-arab');
equal(new Intl.NumberFormat(['de-LU', 'de-u-nu-arab']).resolvedOptions().numberingSystem, 'latn');
equal(new Intl.DateTimeFormat('fr-CH-u-ca-hebrew-nu-arab').resolvedOptions().locale, 'fr-u-ca-hebrew-nu-arab');
equal(new Intl.Collator('de-LU-u-co-phonebk-kn').resolvedOptions().locale, 'de-u-co-phonebk-kn');
equal(new Intl.Collator('de-u-co-phonebk', {sensitivity: 'base'}).compare('ä', 'ae'), 0);
equal(new Intl.Collator('zh-TW').resolvedOptions().collation, 'stroke');
equal(Intl.supportedValuesOf('collation').includes('searchjl'), false);
equal(new Intl.Locale('ko').getCollations().join(), 'emoji,eor');
equal(new Intl.NumberFormat('zh-TW', {notation: 'compact'}).format(1234567), '123萬');
equal(new Intl.NumberFormat('zh', {notation: 'compact'}).format(1234567), '123万');
// Installed through zh-Hant, but with data and a clock of its own.
equal(new Intl.NumberFormat('zh-HK', {notation: 'compact'}).format(1234567), '1.2M');
equal(new Intl.DateTimeFormat('fr-CA', {timeStyle: 'short', timeZone: 'UTC'}).format(54240000).replace(/\s/g, ' '), '15 h 04');
equal(new Intl.DateTimeFormat('fr-CA', {calendar: 'hebrew', month: 'long', timeZone: 'America/Toronto',
    timeZoneName: 'long'}).format(0), 'téveth, heure normale de l’Est');
equal(new Intl.ListFormat('fr').format(['a', 'b', 'c']), 'a, b et c');
equal(new Intl.RelativeTimeFormat('fr-CA', {numeric: 'auto'}).format(-1, 'day'), 'hier');
equal(new Intl.DisplayNames('fr-CA', {type: 'region'}).of('DE'), 'Allemagne');
equal(new Intl.PluralRules('smi').select(2), 'two');
print('Intl subset OK');
