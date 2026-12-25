(now) => {
    const documents = [
        { id: "DOC-88412", title: "Highfield Depot Relocation - Project Board - Minutes 10 March 2026", type: "minutes", meetingDate: "2026-03-10", author: "Janet Ellwood", modifiedAt: "2026-03-11T15:42:00Z", sizeKb: 46 },
        { id: "DOC-88390", title: "Town Hall Windows - Project Board - Minutes 10 March 2026", type: "minutes", meetingDate: "2026-03-10", author: "Janet Ellwood", modifiedAt: "2026-03-11T11:05:00Z", sizeKb: 31 },
        { id: "DOC-88217", title: "Highfield Depot Relocation - Project Board - Agenda 10 March 2026", type: "agenda", meetingDate: "2026-03-10", author: "Janet Ellwood", modifiedAt: "2026-03-05T09:30:00Z", sizeKb: 18 },
        { id: "DOC-88105", title: "Highfield Depot Relocation - Highlight Report February 2026", type: "report", meetingDate: null, author: "Tom Beckett", modifiedAt: "2026-03-03T16:20:00Z", sizeKb: 212 },
        { id: "DOC-87340", title: "Highfield Depot Relocation - Project Board - Minutes 10 February 2026", type: "minutes", meetingDate: "2026-02-10", author: "Janet Ellwood", modifiedAt: "2026-02-12T10:15:00Z", sizeKb: 41 },
        { id: "DOC-86902", title: "Highfield Depot Relocation - Move Plan v4", type: "plan", meetingDate: null, author: "Priya Nair", modifiedAt: "2026-02-02T13:48:00Z", sizeKb: 530 },
        { id: "DOC-86011", title: "Highfield Depot Relocation - Project Board - Minutes 13 January 2026", type: "minutes", meetingDate: "2026-01-13", author: "Janet Ellwood", modifiedAt: "2026-01-15T08:55:00Z", sizeKb: 39 },
        { id: "DOC-85770", title: "Highfield Primary School Kitchen - Closure Report", type: "report", meetingDate: null, author: "Marcus Oyelaran", modifiedAt: "2025-12-18T14:02:00Z", sizeKb: 164 },
    ];

    const texts = {
        "DOC-88412": [
            "HIGHFIELD DEPOT RELOCATION",
            "Project Board, Tuesday 10 March 2026, 14:00 to 15:20, Committee Room 2",
            "",
            "Present: Helen Marsh (chair), Tom Beckett, Priya Nair, Owen Price, Sian Roberts, Daniel Achebe",
            "Apologies: Marcus Oyelaran",
            "Minutes: Janet Ellwood",
            "",
            "1. Minutes of the last meeting",
            "The minutes of 10 February were agreed. Owen Price confirmed that the fuel tank has been emptied and certified.",
            "",
            "2. Building works",
            "The mess room and the wash bay are finished. The floor plan has changed since the workshop was moved to the north side.",
            "ACTION: Priya Nair to circulate the revised floor plan to all heads of service by 20 March",
            "The asbestos survey came back clear apart from one store room, which will be sealed.",
            "ACTION: Tom Beckett to get the asbestos survey signed off by the landlord by 27 March",
            "The electrician can fit the charging points in the week after Easter if they are on site by then.",
            "ACTION: Owen Price to order the two vehicle charging points by 2 April",
            "",
            "3. Lease",
            "The landlord has not yet named a day for the handover of the keys. The board is worried that this will push the move into May.",
            "ACTION: Sian Roberts to chase the landlord about the key handover date",
            "ACTION: Helen Marsh to add the lease delay to the risk register by 13 March",
            "",
            "4. Budget",
            "Spend to date is £412,600 against a budget of £685,000. The racking quote was higher than expected.",
            "ACTION: Helen Marsh to send the updated cost forecast to finance by 17 March",
            "ACTION: Owen Price to ask two more firms for racking quotes by 10 April",
            "",
            "5. Staff",
            "Drivers have asked where they can park from the first day. The unions would like to see the site before the move.",
            "ACTION: Daniel Achebe to write the staff notice about parking by 24 March",
            "ACTION: Priya Nair to arrange a site visit for the union representatives by 27 March",
            "",
            "6. Any other business",
            "It may be possible to save a month's rent at Mill Lane.",
            "ACTION: Tom Beckett to find out whether the old depot can be handed back in two parts",
            "",
            "Next meeting: Tuesday 14 April 2026, 14:00, Committee Room 2",
        ],
        "DOC-88390": [
            "TOWN HALL WINDOWS",
            "Project Board, Tuesday 10 March 2026, 10:00 to 10:40, Committee Room 1",
            "",
            "Present: Marcus Oyelaran (chair), Lucy Tran, Sian Roberts",
            "Minutes: Janet Ellwood",
            "",
            "1. Progress",
            "The east front is done. Scaffolding moves to the south front next week.",
            "ACTION: Lucy Tran to tell the registry office about the scaffolding by 16 March",
            "2. Listed building consent",
            "ACTION: Marcus Oyelaran to send the glass samples to the conservation officer by 31 March",
            "",
            "Next meeting: Tuesday 21 April 2026, 10:00",
        ],
        "DOC-88217": [
            "HIGHFIELD DEPOT RELOCATION",
            "Project Board, Tuesday 10 March 2026, 14:00, Committee Room 2",
            "",
            "Agenda",
            "1. Minutes of the last meeting",
            "2. Building works",
            "3. Lease",
            "4. Budget",
            "5. Staff",
            "6. Any other business",
        ],
        "DOC-88105": [
            "Highlight Report, February 2026",
            "Overall status: amber",
            "The works are on programme. The date for the keys is open. Spend to date is £398,150.",
        ],
        "DOC-87340": [
            "HIGHFIELD DEPOT RELOCATION",
            "Project Board, Tuesday 10 February 2026, 14:00 to 15:05, Committee Room 2",
            "",
            "Present: Helen Marsh (chair), Tom Beckett, Priya Nair, Owen Price, Sian Roberts",
            "Minutes: Janet Ellwood",
            "",
            "1. Building works",
            "ACTION: Owen Price to have the fuel tank emptied and certified by 6 March",
            "ACTION: Tom Beckett to book the asbestos survey by 17 February",
            "2. Staff",
            "ACTION: Priya Nair to put the new shift times on the intranet by 27 February",
            "",
            "Next meeting: Tuesday 10 March 2026, 14:00, Committee Room 2",
        ],
        "DOC-86902": [
            "Move Plan v4",
            "Phase 1: workshop and stores. Phase 2: vehicles. Phase 3: offices.",
            "The move takes three weekends in a row, starting two weeks after the keys are handed over.",
        ],
        "DOC-86011": [
            "HIGHFIELD DEPOT RELOCATION",
            "Project Board, Tuesday 13 January 2026, 14:00 to 14:50, Committee Room 2",
            "",
            "Present: Helen Marsh (chair), Tom Beckett, Priya Nair, Owen Price",
            "Minutes: Janet Ellwood",
            "",
            "1. Building works",
            "ACTION: Tom Beckett to agree the wash bay drawings with the contractor by 23 January",
            "",
            "Next meeting: Tuesday 10 February 2026, 14:00, Committee Room 2",
        ],
        "DOC-85770": [
            "Closure Report",
            "The kitchen at Highfield Primary School was handed over on 28 November 2025. Final cost: £148,900.",
        ],
    };

    return {
        searchDocuments({ query, type }) {
            const words = query.toLowerCase().split(" ").filter(w => w !== "");
            const found = documents.filter(d =>
                (!type || d.type === type) && words.every(w => d.title.toLowerCase().indexOf(w) >= 0));
            return { documents: found };
        },
        getDocumentText({ documentId }) {
            const doc = documents.filter(d => d.id === documentId)[0];
            if (!doc) throw new Error("Document not found: " + documentId);
            return { id: doc.id, title: doc.title, text: texts[doc.id].join("\n") };
        },
    };
}
