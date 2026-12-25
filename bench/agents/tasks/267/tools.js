(now) => {
    const newsletters = [
        { id: "nl_export", name: "Export News", language: "en", subscriberCount: 6240 },
        { id: "nl_training", name: "Training Update", language: "en", subscriberCount: 11875 },
        { id: "nl_startup", name: "Start-up Letter", language: "en", subscriberCount: 2310 },
    ];
    // date, subject, opens per 1000 delivered mails, delivered (only for issues that went to a part of the subscribers)
    const exportIssues = [
        ["2025-04-08", "New customs forms from May", 402],
        ["2025-04-30", "Trade fairs in autumn: book now", 377],
        ["2025-05-15", "What the new tariffs mean for you", 431],
        ["2025-05-28", "Export credit: three examples", 352],
        ["2025-06-17", "Shipping to the UK: what has changed", 361],
        ["2025-06-25", "Summer break of the document service", 322],
        ["2025-07-04", "Certificates of origin go digital", 281],
        ["2025-07-08", "Trade mission to Vietnam", 349],
        ["2025-07-17", "Payment terms in Southern Europe", 338],
        ["2025-07-23", "Five questions on packaging rules", 331],
        ["2025-08-04", "Holiday reading for exporters", 262],
        ["2025-08-12", "Customs codes: the most common mistakes", 372],
        ["2025-08-21", "Vietnam trip: the programme", 612, 385],
        ["2025-08-27", "New advisers for North America", 318],
        ["2025-09-02", "Autumn seminars on customs law", 366],
        ["2025-09-11", "Dual-use goods: check before you ship", 329],
        ["2025-09-17", "Your contact in Warsaw", 341],
        ["2025-09-26", "Export figures for the first half", 274],
        ["2025-09-30", "Sanctions update", 398],
        ["2025-10-08", "Free trade agreement with Chile", 336],
        ["2025-10-16", "Letter of credit or not?", 334],
        ["2025-10-21", "New rules for wood packaging", 355],
        ["2025-10-31", "Ask the customs office", 268],
        ["2025-11-05", "Trade fair funding for 2026", 352],
        ["2025-11-10", "Webinar: selling to public buyers abroad", 287],
        ["2025-11-18", "Carbon border levy: the first report", 383],
        ["2025-11-27", "Vietnam trip: photos and contacts", 588, 392],
        ["2025-12-03", "Deadlines before the holidays", 327],
        ["2025-12-11", "What changes on 1 January", 351],
        ["2025-12-19", "Season's greetings and opening hours", 243],
        ["2026-01-13", "The new customs tariff 2026", 377],
        ["2026-01-21", "Doing business in Morocco", 325],
        ["2026-01-30", "Survey: how is your export going?", 259],
        ["2026-02-03", "Sanctions update", 389],
        ["2026-02-12", "Trade mission to Canada", 333],
        ["2026-02-18", "Survey results", 319],
        ["2026-02-23", "Last seats: customs seminar", 276],
        ["2026-03-05", "Invoices for customers in Switzerland", 327],
        ["2026-03-10", "Free trade agreement with India", 368],
        ["2026-03-20", "Easter opening hours", 252],
        ["2026-03-25", "Two new advisers for Asia", 330],
        ["2026-04-14", "Certificates of origin: new fees", 357],
        ["2026-04-20", "Export day on 11 June: register now", 298],
        ["2026-04-23", "Canada trip: the programme", 634, 268],
        ["2026-04-29", "Export day: speakers", 326],
        ["2026-05-12", "Carbon border levy: questions and answers", 371],
        ["2026-05-21", "Credit checks abroad", 322],
        ["2026-05-29", "Export day: last call", 283],
        ["2026-06-03", "Export day: how to get there", 338],
    ];
    const otherIssues = [
        ["nl_training", "2026-02-04", "Courses in spring", 214],
        ["nl_training", "2026-03-04", "Become a certified trainer", 231],
        ["nl_training", "2026-04-01", "Exam dates", 305],
        ["nl_training", "2026-05-06", "Courses in summer", 208],
        ["nl_training", "2026-06-03", "New: AI in the office", 262],
        ["nl_startup", "2026-01-15", "Founders' breakfast", 441],
        ["nl_startup", "2026-03-16", "Pitch night: the finalists", 467],
        ["nl_startup", "2026-05-15", "Grants for young companies", 453],
    ];
    const issues = [];
    const add = (newsletterId, date, subject, perThousand, size, part, i) => {
        const summer = (date >= "2025-03-30" && date < "2025-10-26") || date >= "2026-03-29";
        const delivered = part || size - ((i * 37) % 60);
        issues.push({
            id: "iss_" + (12050 + issues.length * 6),
            newsletterId,
            subject,
            status: "sent",
            sendAt: date + "T" + ["08:30", "09:00", "10:15", "14:00"][i % 4] + ":00" + (summer ? "+02:00" : "+01:00"),
            audience: part ? "segment" : "all",
            delivered,
            bounced: Math.round(delivered * 0.011) + (i % 5),
            uniqueOpens: Math.round((delivered * perThousand) / 1000),
            uniqueClicks: Math.round((delivered * perThousand * (12 + (i % 7))) / 100000),
            unsubscribes: 3 + ((i * 5) % 14),
        });
    };
    // The list grew from 5,100 to about 6,200 addresses
    exportIssues.forEach(([date, subject, perThousand, part], i) => add("nl_export", date, subject, perThousand, 5100 + i * 23, part, i));
    otherIssues.forEach(([id, date, subject, perThousand], i) => add(id, date, subject, perThousand, id === "nl_training" ? 11700 : 2250, null, i));
    const waiting = (id, subject, status, sendAt, audience) => ({ id, newsletterId: "nl_export", subject, status, sendAt, audience, delivered: 0, bounced: 0, uniqueOpens: 0, uniqueClicks: 0, unsubscribes: 0 });
    issues.push(waiting("iss_12466", "Looking back at the export day", "scheduled", "2026-06-16T09:00:00+02:00", "all"));
    issues.push(waiting("iss_12472", "Canada trip: photos and contacts", "draft", null, "segment"));
    issues.sort((a, b) => {
        const x = a.sendAt || "9999";
        const y = b.sendAt || "9999";
        return x < y ? 1 : x > y ? -1 : 0;
    });
    return {
        listNewsletters() {
            return { newsletters };
        },
        listIssues({ newsletterId }) {
            if (!newsletters.some(n => n.id === newsletterId)) throw new Error("Unknown newsletter: " + newsletterId);
            return { issues: issues.filter(i => i.newsletterId === newsletterId) };
        },
    };
}
