(now) => {
    const reservations = [
        ["N7QXTB", "Geneviève Lapointe", "4100", "Air Canada", "YUL-YVR-YUL", "2026-05-25", 684.12, "on_hold", "2026-05-11T16:00:00Z", "2026-05-08T18:52:00Z"],
        ["KD4ZWR", "Marc-André Boisvert", "2350", "Air Canada", "YUL-YYZ-YUL", "2026-05-13", 418.9, "on_hold", "2026-05-09T03:59:00Z", "2026-05-08T15:20:00Z"],
        ["TPL9HC", "Yasmine Haddad", "2350", "Porter", "YUL-YTZ-YUL", "2026-05-14", 362.4, "ticketed", "2026-05-09T14:00:00Z", "2026-05-08T14:07:00Z"],
        ["J2VMSE", "Simon Thibodeau", "7020", "Air France", "YUL-CDG-TLS-CDG-YUL", "2026-06-02", 1289.55, "on_hold", "2026-05-11T12:30:00Z", "2026-05-08T13:44:00Z"],
        ["RW8KFA", "Priscilla Nguyen", "7020", "Air France", "YUL-CDG-TLS-CDG-YUL", "2026-06-02", 1289.55, "on_hold", "2026-05-11T13:30:00Z", "2026-05-08T13:41:00Z"],
        ["CX3BYN", "Étienne Marcotte", null, "WestJet", "YUL-YYC-YUL", "2026-05-20", 597.3, "on_hold", "2026-05-10T01:15:00Z", "2026-05-07T20:33:00Z"],
        ["H6GTPJ", "Louise Chrétien", "4100", "Air Canada", "YUL-YOW-YUL", "2026-05-11", 301.75, "cancelled", "2026-05-09T03:59:00Z", "2026-05-07T19:02:00Z"],
        ["ZM5DQL", "Olivier Fontaine", "1080", "Lufthansa", "YUL-FRA-HAM-FRA-YUL", "2026-06-15", 1412.08, "on_hold", null, "2026-05-07T17:48:00Z"],
        ["FA7RUK", "Catherine Gagnon", "5525", "Delta", "YUL-ATL-YUL", "2026-05-19", 733.61, "on_hold", "2026-05-10T18:45:00Z", "2026-05-07T16:15:00Z"],
        ["WY2NEH", "Hugo Pelletier", "5525", "Delta", "YUL-ATL-YUL", "2026-05-19", 733.61, "ticketed", "2026-05-10T18:45:00Z", "2026-05-07T16:12:00Z"],
        ["B9SCVX", "Naomi Sinclair", "1080", "United", "YUL-ORD-YUL", "2026-05-12", 512.2, "expired", "2026-05-08T16:00:00Z", "2026-05-07T14:55:00Z"],
        ["QE4LJT", "Jean-François Roy", "2350", "Air Canada", "YUL-YHZ-YUL", "2026-05-27", 455.38, "on_hold", "2026-05-13T03:59:00Z", "2026-05-07T13:26:00Z"],
        ["PV8XGD", "Amélie Desrosiers", "7020", "KLM", "YUL-AMS-YUL", "2026-06-08", 1147.9, "on_hold", "2026-05-08T22:00:00Z", "2026-05-06T21:10:00Z"],
        ["M3HKZS", "Raj Malhotra", "7020", "British Airways", "YUL-LHR-YUL", "2026-05-31", 1068.44, "ticketed", "2026-05-08T21:59:00Z", "2026-05-06T18:37:00Z"],
        ["U6WFRC", "Isabelle Côté", "4100", "Air Canada", "YUL-YQB-YUL", "2026-05-21", 288.6, "on_hold", "2026-05-14T03:59:00Z", "2026-05-06T15:04:00Z"],
        ["GT9PNM", "Denis Bouchard", "3300", "American", "YUL-DFW-YUL", "2026-05-18", 802.17, "on_hold", "2026-05-11T03:00:00Z", "2026-05-06T14:29:00Z"],
        ["E5JYQV", "Sophie Tremblay", "3300", "American", "YUL-DFW-YUL", "2026-05-18", 802.17, "cancelled", "2026-05-11T03:00:00Z", "2026-05-06T14:27:00Z"],
        ["LB2ASW", "Kevin O'Reilly", null, "Air Transat", "YUL-LIS-YUL", "2026-07-03", 876, "on_hold", "2026-05-20T20:00:00Z", "2026-05-05T19:50:00Z"],
        ["X7CDHG", "Mélanie Bergeron", "1080", "Swiss", "YUL-ZRH-YUL", "2026-05-24", 1330.72, "ticketed", "2026-05-07T20:00:00Z", "2026-05-05T13:18:00Z"],
        ["S4TUKE", "Philippe Gauthier", "5525", "Air Canada", "YUL-YYZ-YUL", "2026-05-06", 397.25, "ticketed", null, "2026-05-04T15:46:00Z"],
        ["D8ZLMF", "Annie Leblanc", "3300", "United", "YUL-IAH-YUL", "2026-05-17", 691.03, "expired", "2026-05-05T20:00:00Z", "2026-05-02T14:11:00Z"],
    ].map(([locator, travellerName, costCentre, airline, routing, firstDeparture, fare, status, ticketingDeadline, createdAt]) =>
        ({ locator, travellerName, costCentre, airline, routing, firstDeparture, fare, status, ticketingDeadline, createdAt }));

    return {
        listReservations() {
            return { reservations };
        },
    };
}
