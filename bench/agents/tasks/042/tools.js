(now) => {
    const rows = [
        ["umzug", "Wir sind umgezogen", "https://lindgarn.de/umzug", 214, "2026-11-11", "news"],
        ["advent26", "Adventskalender 2026", "https://lindgarn.de/adventskalender?utm_source=instagram&utm_medium=social", 388, "2026-11-10", "instagram"],
        ["mohair", "Mohair neu eingetroffen", "https://wollstube-lind.de/garne/mohair?utm_source=newsletter&utm_medium=email", 97, "2026-11-04", "newsletter"],
        ["strickabend-nov", "Strickabend November", "https://wollstube-lind.de/termine/strickabend-november", 61, "2026-10-29", "termine"],
        ["cardigan-lene", "Anleitung Cardigan Lene", "https://wollstube-lind.de/anleitungen/cardigan-lene", 342, "2026-10-21", "anleitungen"],
        ["lene-ravelry", "Lene auf Ravelry", "https://www.ravelry.com/patterns/library/cardigan-lene", 156, "2026-10-21", "anleitungen"],
        ["herbst26", "Herbstfarben 2026", "https://wollstube-lind.de/kollektion/herbst-2026?utm_source=instagram&utm_medium=social&utm_campaign=herbst26", 519, "2026-09-28", "instagram"],
        ["umfrage", "Kundenumfrage", "https://forms.gle/7Qk2wVnLr8sTzXa59", 83, "2026-09-15", "news"],
        ["workshop-ferse", "Workshop Ferse stricken", "https://www.wollstube-lind.de/termine/workshop-ferse", 74, "2026-09-09", "termine"],
        ["merino", "Merino extrafein", "https://wollstube-lind.de/garne/merino-extrafein", 203, "2026-08-31", ""],
        ["sale-sommer", "Sommer-Sale", "https://wollstube-lind.de/sale?utm_source=facebook&utm_medium=social", 611, "2026-07-20", "facebook", "archived"],
        ["leinen", "Leinen und Baumwolle", "https://wollstube-lind.de/garne/leinen-baumwolle", 118, "2026-06-24", ""],
        ["insta", "Instagram", "https://www.instagram.com/wollstube.lind", 472, "2026-06-02", ""],
        ["tuch-marit", "Anleitung Tuch Marit", "https://wollstube-lind.de/anleitungen/tuch-marit", 287, "2026-05-18", "anleitungen"],
        ["muttertag", "Gutschein zum Muttertag", "https://wollstube-lind.de/gutscheine?utm_source=newsletter&utm_medium=email&utm_campaign=muttertag26", 142, "2026-04-29", "newsletter", "archived"],
        ["gutschein", "Gutscheine", "https://wollstube-lind.de/gutscheine", 265, "2026-04-29", "qr", "active", true],
        ["ostern", "Osteraktion", "https://wollstube-lind.de/aktion/ostern", 93, "2026-03-23", "facebook", "archived"],
        ["fruehling26", "Frühlingsfarben 2026", "https://wollstube-lind.de/kollektion/fruehling-2026", 231, "2026-03-10", "instagram"],
        ["nadeln", "Nadelstärken-Tabelle", "https://www.wollstube-lind.de/ratgeber/nadelstaerken", 804, "2026-02-17", "ratgeber"],
        ["waschen", "Wolle richtig waschen", "https://www.wollstube-lind.de/ratgeber/wolle-waschen#handwaesche", 667, "2026-02-17", "ratgeber"],
        ["messe-koeln", null, "https://www.h-h-cologne.de/", 28, "2026-02-03", "termine"],
        ["strickabend-feb", "Strickabend Februar", "https://wollstube-lind.de/termine/strickabend-februar", 39, "2026-01-26", "termine", "archived"],
        ["inventur", "Inventur-Schnäppchen", "https://wollstube-lind.de/sale/reste", 324, "2026-01-07", "facebook"],
        ["advent25", "Adventskalender 2025", "https://wollstube-lind.de/adventskalender-2025", 702, "2025-11-18", "instagram", "archived"],
        ["muetze-ole", "Anleitung Mütze Ole", "https://wollstube-lind.de/anleitungen/muetze-ole", 455, "2025-11-05", "anleitungen"],
        ["handschuhe", "Anleitung Fäustlinge", "https://wollstube-lind.de/anleitungen/faeustlinge?groesse=kinder", 198, "2025-10-28", "anleitungen"],
        ["herbst25", "Herbstfarben 2025", "https://wollstube-lind.de/kollektion/herbst-2025", 408, "2025-09-22", "instagram"],
        ["podcast", "Zu Gast im Maschen-Podcast", "https://open.spotify.com/episode/3kTqWm9sLrB1xYp0vNc7Zd", 176, "2025-09-08", ""],
        ["workshop-start", "Workshop Stricken für Anfänger", "https://www.wollstube-lind.de/termine/workshop-anfaenger", 209, "2025-08-19", "termine"],
        ["alpaka", "Alpaka vom Hof Brede", "https://wollstube-lind.de/garne/alpaka-hof-brede", 151, "2025-07-30", ""],
        ["hof-brede", "Hof Brede", "https://www.alpakahof-brede.de/", 64, "2025-07-30", ""],
        ["babydecke", "Anleitung Babydecke", "https://wollstube-lind.de/anleitungen/babydecke", 533, "2025-06-11", "anleitungen"],
        ["schaufenster", "QR-Code im Schaufenster", "https://wollstube-lind.de/?utm_source=schaufenster&utm_medium=qr", 912, "2025-05-14", "qr", "active", true],
        ["kasse", "QR-Code an der Kasse", "https://wollstube-lind.de/newsletter?utm_source=kasse&utm_medium=qr", 377, "2025-05-14", "qr"],
        ["bewertung", "Bewertung schreiben", "https://g.page/r/CbX4mPq7sLwEEBM/review", 131, "2025-05-14", "qr"],
        ["fb", "Facebook", "https://www.facebook.com/wollstubelind", 240, "2025-04-02", ""],
        ["fruehling25", "Frühlingsfarben 2025", "https://wollstube-lind.de/kollektion/fruehling-2025", 266, "2025-03-11", "instagram", "archived"],
        ["versand", "Versand und Lieferzeiten", "https://wollstube-lind.de/versand", 89, "2025-02-20", ""],
        ["umtausch", null, "https://wollstube-lind.de/umtausch", 47, "2025-02-20", ""],
        ["farbkarte", "Farbkarte als PDF", "https://wollstube-lind.de/downloads/farbkarte-2025.pdf", 318, "2025-01-15", ""],
        ["socken", "Sockenwolle", "http://wollstube-lind.de/garne/sockenwolle", 742, "2024-10-07", ""],
        ["sockenanleitung", "Anleitung Socken Größe 36 bis 46", "http://wollstube-lind.de/anleitungen/socken", 1289, "2024-10-07", "anleitungen"],
        ["oeffnungszeiten", "Öffnungszeiten", "http://wollstube-lind.de/kontakt#oeffnungszeiten", 356, "2024-08-12", ""],
        ["anfahrt", "Anfahrt", "https://maps.app.goo.gl/uV8rKz2QnWs5Jd4X9", 194, "2024-08-12", ""],
        ["newsletter", "Newsletter bestellen", "http://wollstube-lind.de/newsletter", 583, "2024-06-03", ""],
        ["eroeffnung", "Neueröffnung", "http://wollstube-lind.de/aktion/eroeffnung", 427, "2024-05-02", "news", "archived"],
        ["start", "Startseite", "http://wollstube-lind.de/", 1034, "2024-04-22", ""],
    ];
    const links = rows.map((r, i) => ({
        id: "lnk_" + (4870 - i * 37),
        shortUrl: "https://wo.lle/" + r[0],
        title: r[1],
        destinationUrl: r[2],
        status: r[6] || "active",
        locked: r[7] === true,
        tags: r[5] ? [r[5]] : [],
        createdOn: r[4],
        clicksTotal: r[3],
    }));
    const failsOnce = { mohair: true, "tuch-marit": true, waschen: true, versand: true, newsletter: true };
    const find = linkId => {
        const link = links.filter(l => l.id === linkId)[0];
        if (!link) throw new Error("Link not found: " + linkId);
        return link;
    };
    return {
        listLinks({ page = 1 }) {
            return {
                links: links.slice((page - 1) * 25, page * 25).map(l => ({ ...l })),
                nextPage: page * 25 < links.length ? page + 1 : null,
                total: links.length,
            };
        },
        updateLink({ linkId, destinationUrl, title }) {
            const link = find(linkId);
            if (link.locked) throw new Error("Link " + linkId + " is locked. Unlock it in the app first.");
            if (destinationUrl !== undefined && !/^https?:\/\/[^\s]+$/.test(destinationUrl)) {
                throw new Error("destinationUrl is not a valid web address");
            }
            const slug = link.shortUrl.slice("https://wo.lle/".length);
            if (failsOnce[slug]) {
                failsOnce[slug] = false;
                throw new Error("Service unavailable, please try again");
            }
            if (destinationUrl !== undefined) link.destinationUrl = destinationUrl;
            if (title !== undefined) link.title = title;
            return { ...link };
        },
        getLinkClicks({ linkId }) {
            const link = find(linkId);
            const clicks = link.status === "archived" ? 0 : Math.floor(link.clicksTotal / 12);
            const abroad = Math.floor(clicks / 8);
            return {
                linkId,
                clicks,
                byCountry: [
                    { country: "DE", clicks: clicks - 2 * abroad },
                    { country: "AT", clicks: abroad },
                    { country: "CH", clicks: abroad },
                ].filter(c => c.clicks > 0),
            };
        },
    };
}
