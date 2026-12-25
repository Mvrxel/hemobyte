(now) => {
    const costCentres = [
        ["CC-1010", "Executive Office", "Corporate Functions", "Helen Marsden", true],
        ["CC-1120", "Group Finance", "Corporate Functions", "Imran Sheikh", true],
        ["CC-1150", "Legal & Compliance", "Corporate Functions", "Fiona Baird", true],
        ["CC-2210", "Motor Underwriting", "Personal Lines", "Craig Dunmore", true],
        ["CC-2230", "Home Underwriting", "Personal Lines", "Yasmin Osei", true],
        ["CC-3310", "Broker Sales North", "Commercial Lines", "Alan Prentice", true],
        ["CC-3320", "Broker Sales South", "Commercial Lines", "Joanne Whitlock", true],
        ["CC-3380", "Marine & Specialty", "Commercial Lines", "Dominic Farr", true],
        ["CC-4410", "Field Loss Adjusting", "Claims", "Ruth Adeyemi", true],
        ["CC-4420", "Claims Handling Leeds", "Claims", "Steven Holroyd", true],
        ["CC-4490", "Claims Transformation", "Claims", "Priti Desai", false],
        ["CC-5510", "IT Infrastructure", "Technology", "Gareth Pugh", true],
        ["CC-5530", "Data & Analytics", "Technology", "Lena Fischer", true],
    ].map(([id, name, division, manager, active]) => ({ id, name, division, manager, active }));

    // Two travellers for each cost centre, in the same order.
    const names = ["Helen Marsden", "Oliver Tate", "Amara Nwosu", "Rebecca Lyle", "Sanjay Mehta", "Fiona Baird", "Daniel Whitby",
        "Grace Ellery", "Yasmin Osei", "Nadia Karim", "Alan Prentice", "Ewan Forsyth", "Lucy Pemberton", "Mark Tolley", "Chloe Danvers",
        "Hugh Barlow", "Tom Haverstock", "Kirsty Munro", "Victor Amadi", "Steven Holroyd", "Priti Desai", "Owen Castle", "Gareth Pugh",
        "Beth Langley", "Lena Fischer", "Marcus Yeo"];
    const products = ["rail", "hotel", "air", "rail", "hotel", "car", "rail", "air"];
    const suppliers = {
        rail: ["LNER", "Avanti West Coast", "GWR"],
        hotel: ["Premier Inn", "Hilton", "Motel One", "Malmaison"],
        air: ["British Airways", "easyJet", "Loganair", "KLM"],
        car: ["Enterprise", "Europcar"],
    };
    const basePence = { rail: 5890, hotel: 13400, air: 21650, car: 9720 };
    const spreadPence = { rail: 11300, hotel: 27900, air: 48700, car: 12100 };
    const order = [8, 3, 5, 0, 6, 11, 9, 1, 7, 4, 12, 6, 2, 5, 9, 10, 8, 7, 11];
    const two = n => (n < 10 ? "0" : "") + n;

    const all = [];
    const add = (year, month, day, product, costCentreId, travellerName, pence, i) => {
        const booking = "HT" + (610000 + i * 7);
        const bookedDay = day > 9 ? day - 9 : 1;
        const sale = {
            id: "TX-" + (year - 2000) + "-" + (20000 + i),
            bookingNumber: booking,
            kind: "sale",
            product,
            supplier: suppliers[product][i % suppliers[product].length],
            travellerName,
            costCentreId,
            departureDate: year + "-" + two(month) + "-" + two(day),
            transactionDate: year + "-" + two(month) + "-" + two(bookedDay),
            amount: pence / 100,
        };
        all.push(sale);
        if (i % 23 === 11) {
            all.push({ ...sale, id: sale.id + "R", kind: "refund", transactionDate: sale.departureDate, amount: -pence / 100 });
        }
    };

    // Ordinary travel from June to October in both years.
    for (let i = 0; i < 340; i++) {
        const year = i % 2 === 0 ? 2025 : 2026;
        const month = 6 + (i * 3 + (i % 7)) % 5;
        if (year === 2026 && month === 10 && i % 3 !== 0) continue;
        const day = 1 + (i * 11) % 30;
        const product = products[(i * 5 + (i % 3)) % products.length];
        let centre = costCentres[order[(i * 4 + (i % 5)) % order.length]];
        if (year === 2026 && centre.id === "CC-4490") centre = costCentres[9];
        const pence = basePence[product] + (i * 7919) % spreadPence[product];
        add(year, month, day, product, i % 71 === 29 ? null : centre.id, names[costCentres.indexOf(centre) * 2 + Math.floor(i / 2) % 2], pence, i);
    }

    // The storms of August 2026: loss adjusters on the road in Cumbria and south-west Scotland.
    const adjusters = ["Tom Haverstock", "Kirsty Munro", "Paul Rudge", "Isla Kerr"];
    for (let i = 0; i < 16; i++) {
        const product = i % 2 === 0 ? "hotel" : "car";
        add(2026, 8, 6 + i, product, "CC-4410", adjusters[i % 4], basePence[product] * 2 + (i * 6421) % 19000, 400 + i);
    }

    all.sort((a, b) => a.departureDate < b.departureDate ? -1 : a.departureDate > b.departureDate ? 1 : 0);

    return {
        listTravelTransactions({ departureFrom, departureTo, product, page = 1 }) {
            const found = all.filter(t => t.departureDate >= departureFrom && t.departureDate <= departureTo && (!product || t.product === product));
            const totalPages = Math.max(1, Math.ceil(found.length / 50));
            return { transactions: found.slice((page - 1) * 50, page * 50), page, totalPages };
        },
        listCostCentres() {
            return { costCentres };
        },
    };
}
