(now) => {
    const line = (position, sku, description, category, quantity, unitPrice, optional = false) =>
        ({ position, sku, description, category, quantity, unitPrice, vatRate: 20, optional });
    const quotes = [
        {
            id: "qt_20431_1", quoteNumber: "Q-20431", revision: 1, customerName: "University of Wexcombe", status: "draft", sentOn: null, validUntil: null, preparedBy: "Callum Reid",
            lines: [
                line(1, "INC-160", "CO2 incubator 160 l", "equipment", 3, 5240),
                line(2, "DEL-STD", "Delivery to ground floor", "delivery", 1, 145),
            ],
        },
        {
            id: "qt_20418_2", quoteNumber: "Q-20418", revision: 2, customerName: "Trent Valley NHS Trust", status: "sent", sentOn: "2026-02-04", validUntil: "2026-03-31", preparedBy: "Sarah Whitlock",
            lines: [
                line(1, "CX-400", "Benchtop centrifuge CX-400", "equipment", 4, 3450),
                line(2, "BSC-212", "Biosafety cabinet class II, 1.2 m", "equipment", 2, 7890),
                line(3, "CX-R24", "Rotor, 24 places, for CX-400", "equipment", 4, 685),
                line(4, "INS-LAB", "Installation and commissioning", "service", 1, 1950),
                line(5, "TRN-HD", "Operator training, half day", "training", 2, 420),
                line(6, "SVC-36", "Service plan, 3 years, two visits a year", "service", 1, 4275),
                line(7, "BSC-UV", "UV lamp kit for biosafety cabinet", "equipment", 2, 310, true),
                line(8, "DEL-LIFT", "Delivery with tail lift", "delivery", 1, 285),
            ],
        },
        {
            id: "qt_20409_1", quoteNumber: "Q-20409", revision: 1, customerName: "Severn Pathology Services", status: "sent", sentOn: "2026-02-03", validUntil: "2026-03-31", preparedBy: "Sarah Whitlock",
            lines: [
                line(1, "FRZ-86", "Freezer -86 °C, 570 l", "equipment", 2, 9180),
                line(2, "SVC-12", "Service plan, 1 year", "service", 2, 640),
                line(3, "DEL-LIFT", "Delivery with tail lift", "delivery", 1, 285),
            ],
        },
        {
            id: "qt_20418_1", quoteNumber: "Q-20418", revision: 1, customerName: "Trent Valley NHS Trust", status: "superseded", sentOn: "2026-01-22", validUntil: "2026-02-28", preparedBy: "Sarah Whitlock",
            lines: [
                line(1, "CX-400", "Benchtop centrifuge CX-400", "equipment", 6, 3450),
                line(2, "BSC-212", "Biosafety cabinet class II, 1.2 m", "equipment", 2, 7890),
                line(3, "CX-R24", "Rotor, 24 places, for CX-400", "equipment", 6, 685),
                line(4, "INS-LAB", "Installation and commissioning", "service", 1, 2300),
                line(5, "DEL-LIFT", "Delivery with tail lift", "delivery", 1, 285),
            ],
        },
        {
            id: "qt_20377_1", quoteNumber: "Q-20377", revision: 1, customerName: "Harrow Vale Hospice", status: "declined", sentOn: "2026-01-09", validUntil: "2026-01-31", preparedBy: "Callum Reid",
            lines: [
                line(1, "FRG-LAB", "Medicine refrigerator 140 l", "equipment", 2, 1120),
                line(2, "DEL-STD", "Delivery to ground floor", "delivery", 1, 145),
            ],
        },
        {
            id: "qt_19877_1", quoteNumber: "Q-19877", revision: 1, customerName: "Trent Valley NHS Trust", status: "accepted", sentOn: "2025-09-16", validUntil: "2025-10-31", preparedBy: "Callum Reid",
            lines: [
                line(1, "TIP-200", "Filter tips 200 µl, case of 10 racks", "consumables", 40, 62.5),
                line(2, "TUB-15", "Centrifuge tubes 15 ml, case of 500", "consumables", 25, 78.4),
                line(3, "DEL-STD", "Delivery to ground floor", "delivery", 1, 145),
            ],
        },
    ];
    const summary = ({ lines, ...head }) => head;
    return {
        searchQuotes({ customerName, status }) {
            const wanted = String(customerName).toLowerCase().trim();
            return {
                quotes: quotes
                    .filter(q => q.customerName.toLowerCase().includes(wanted) && (!status || q.status === status))
                    .map(summary),
            };
        },
        getQuote({ id }) {
            const quote = quotes.find(q => q.id === id);
            if (!quote) throw new Error("Quote not found: " + id);
            return { ...summary(quote), currency: "GBP", paymentTermsDays: 30, lines: quote.lines.map(l => ({ ...l })) };
        },
    };
}
