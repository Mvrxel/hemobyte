(now) => {
    const reviews = [
        ["google", "Dagmar P.", 1, null, "Seit heute gar kein Start mehr.", "de", "4.6.1", "2026-04-01T17:22:08Z", null],
        ["apple", "kev_in_leeds", 2, "Sync again", "Sync has stopped for the second time this year. Please sort it.", "en", "4.6.1", "2026-04-01T09:14:51Z", null],
        ["google", "Yusuf K", 5, null, "Simple and does what it says.", "en", "4.6.1", "2026-03-31T12:40:19Z", null],
        ["apple", "momof3boys", 1, "Lost a week of entries", "My husband's phone and mine don't sync any more. A whole week of groceries is gone.", "en", "4.6.0", "2026-03-29T20:07:33Z", null],
        ["google", "Petra Lindner", 4, null, "Übersichtlich, nur die Diagramme könnten größer sein.", "de", "4.6.0", "2026-03-28T08:31:46Z", null],
        ["google", "A. Novak", 2, null, "Too many taps to add one coffee.", "en", "4.6.0", "2026-03-26T15:55:02Z", null],
        ["apple", "Tobias_81", 2, "Leider unzuverlässig", "Die Synchronisierung zwischen iPad und iPhone dauert Stunden. Schade, sonst gut.", "de", "4.6.0", "2026-03-24T18:19:27Z", null],
        ["apple", "Lou&Max", 3, "Good but", "Love the shared budget. Sync could be quicker though.", "en", "4.6.0", "2026-03-23T07:48:14Z", null],
        ["google", "Ronan B", 1, null, "Syncing broken since 4.6, support told me to reinstall. Did that, still broken.", "en", "4.6.0", "2026-03-21T21:02:39Z", { text: "Hi Ronan, sorry about that. 4.6.1 repairs this for accounts made before 2024. Write to me if it still hangs.", repliedAt: "2026-03-22T08:10:00Z" }],
        ["google", "Sanne", 5, null, null, "nl", "4.6.0", "2026-03-20T10:26:55Z", null],
        ["apple", "budgetnerd", 1, "Subscription?!", "I paid once in 2022 and now I'm asked to pay every month. No thanks.", "en", "4.6.0", "2026-03-19T13:37:20Z", { text: "Your purchase from 2022 stays valid. Tap Restore under Settings and the notice goes away.", repliedAt: "2026-03-19T19:45:00Z" }],
        ["google", "Ilse V.", 1, null, null, "nl", "4.6.0", "2026-03-18T06:59:43Z", null],
        ["google", "M. Oyelaran", 2, null, "Works on my own phone but it will not SYNC with my wife's tablet. We both have the newest version.", "en", "4.6.0", "2026-03-16T19:24:11Z", null],
        ["apple", "Claire_dub", 4, "Nearly perfect", "Would love a widget.", "en", "4.6.0", "2026-03-15T11:08:37Z", null],
        ["apple", "hhansen", 2, "Currency", "Exchange rates are two days old. Useless when travelling.", "en", "4.5.3", "2026-03-13T16:42:58Z", null],
        ["google", "Greg T", 5, null, "Sync between our three phones is instant. Great support too.", "en", "4.6.0", "2026-03-11T22:15:06Z", { text: "Thank you, Greg!", repliedAt: "2026-03-12T07:30:00Z" }],
        ["apple", "piano.teacher", 1, "Price doubled", "Sync is fine and the app is pretty, but twice the price overnight without a word is not OK.", "en", "4.6.0", "2026-03-09T09:50:22Z", null],
        ["google", "Jorge M", 3, null, "Bien, pero faltan las cuentas en dólares.", "es", "4.5.3", "2026-03-07T14:33:49Z", null],
        ["google", "Wendy Cho", 1, null, "Crashes when I open last year.", "en", "4.5.3", "2026-03-05T18:05:15Z", { text: "Thanks for the report, Wendy. This is repaired in 4.6.", repliedAt: "2026-03-06T08:22:00Z" }],
        ["apple", "zoe.k", 2, "Out of sync", "The total on my watch is never the same as on my phone.", "en", "4.5.3", "2026-03-03T12:11:30Z", null],
        ["google", "Ahmed S", 5, null, "Helped us save for the house.", "en", "4.5.3", "2026-03-02T07:27:44Z", null],
        ["apple", "NorthernLass", 2, "No sync for a week", "Nothing arrives on the other phone.", "en", "4.5.3", "2026-02-26T20:39:12Z", null],
        ["google", "Ulla", 1, null, "Synchronisation mit dem Handy meines Mannes klappt nicht.", "de", "4.5.3", "2026-02-24T17:03:58Z", { text: "Hallo Ulla, bitte einmal auf beiden Handys abmelden und wieder anmelden. Danach sollte es gehen.", repliedAt: "2026-02-25T07:41:00Z" }],
        ["google", "Pavel D", 4, null, "Good. Export would be nice.", "en", "4.5.3", "2026-02-22T10:46:25Z", null],
        ["apple", "fern_and_ivy", 5, "Lovely", "We finally stopped arguing about who paid for what.", "en", "4.5.3", "2026-02-20T19:18:07Z", null],
        ["google", "Marek", 2, null, "Categories cannot be renamed.", "en", "4.5.2", "2026-02-17T08:55:40Z", null],
        ["google", "S. Iyer", 3, null, null, "en", "4.5.2", "2026-02-14T21:30:16Z", null],
        ["apple", "DadOfTwins", 1, "Sync eats my battery", "Down to 20 percent by noon.", "en", "4.5.2", "2026-02-11T12:24:53Z", null],
        ["google", "Bea R.", 5, null, "Top App!", "de", "4.5.2", "2026-02-08T15:09:29Z", null],
        ["apple", "l_moreau", 4, "Très bien", "Très bien pour un couple. Il manque un mode sombre.", "fr", "4.5.2", "2026-02-04T09:43:01Z", null],
        ["google", "Nils E", 2, null, "Login code arrives after ten minutes.", "en", "4.5.2", "2026-01-30T18:52:34Z", { text: "Sorry Nils, our mail service was slow that day. It should be back to seconds.", repliedAt: "2026-01-31T09:05:00Z" }],
        ["google", "Tamsin", 5, null, "Five stars from me and my mum.", "en", "4.5.1", "2026-01-26T11:16:48Z", null],
    ].map((r, i) => ({
        id: "rev_" + (88240 - i * 13), store: r[0], author: r[1], stars: r[2], title: r[3], text: r[4], language: r[5], appVersion: r[6], postedAt: r[7], reply: r[8],
    }));
    return {
        listReviews({ stars, store, page = 1 }) {
            const found = reviews.filter(r => (!stars || stars.indexOf(r.stars) >= 0) && (!store || r.store === store));
            return { reviews: found.slice((page - 1) * 20, page * 20), totalCount: found.length, nextPage: page * 20 < found.length ? page + 1 : null };
        },
    };
}
