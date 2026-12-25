(now) => {
    const names = [
        "Adare Meadows Hotel", "Ballina Creamery Co-op", "Bunratty Garden Centre", "Castletroy Dental Clinic", "Clonmoyle Meats Ltd",
        "Corbally Laundry Services", "Dooradoyle Nursing Home", "Ennis Leisure Partnership", "Foynes Port Logistics", "Garryowen Brewing Company",
        "Kilrush Marina Ltd", "Lahinch Surf Lodge", "Lough Derg Caravan Park", "Mid-West Precast Concrete", "Mungret Community College",
        "Nenagh Poultry Farms", "Newport Mushrooms Ltd", "Patrickswell Car Wash", "Raheen Pharma Packaging", "Roscrea Bakery Group",
        "Shannon Aero Components", "St. Senan's Hospital", "Thurles Road Apartments Mgmt", "Tulla Stud Farm",
    ];
    const terms = [30, 30, 14, 30, 45, 30];
    const districts = ["Limerick", "Clare", "North Tipperary"];
    const customers = names.map((name, i) => ({
        id: "C-" + (30100 + i * 7),
        name,
        contactEmail: i % 9 === 4 ? null : "accounts@" + name.toLowerCase().replace(/[^a-z]+/g, "").slice(0, 16) + ".example",
        paymentTermDays: terms[i % 6],
        creditLimit: 5000 + (i * 7 % 11) * 2500,
    }));

    // Day 1 is 1 January 2026.
    const months = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const two = (n) => (n < 10 ? "0" : "") + n;
    const dayToDate = (day) => {
        let m = 0;
        while (day > months[m]) {
            day -= months[m];
            m++;
        }
        return "2026-" + two(m + 1) + "-" + two(day);
    };

    const items = [];
    for (let i = 0; i < 268; i++) {
        const c = (i * 11 + (i % 5)) % 24;
        const customer = customers[c];
        const day = 5 + (i * 175 - (i * 175) % 268) / 268;
        const credit = i % 23 === 9;
        const cents = 8640 + (i * i * 7919 + i * 104729) % 1264300;
        const k = (i * 37 + 11) % 100;
        const paidLimit = day < 60 ? 80 : day < 120 ? 62 : 24;
        let status = "open";
        if (k < paidLimit) status = "paid";
        else if (k >= 97 && day < 70) status = "written_off";
        else if (k % 7 === 3) status = "partly_paid";
        let openCents = status === "open" ? cents : 0;
        if (status === "partly_paid") openCents = cents - (cents - cents % 5) / 5 * 2;
        const sign = credit ? -1 : 1;
        items.push({
            documentNumber: (credit ? "CN" : "WI") + "-26-" + (10240 + i * 3),
            type: credit ? "credit_note" : "invoice",
            customerId: customer.id,
            customerName: customer.name,
            documentDate: dayToDate(day),
            dueDate: credit ? null : dayToDate(day + customer.paymentTermDays),
            amount: sign * cents / 100,
            openAmount: openCents === 0 ? 0 : sign * openCents / 100,
            status,
            reminders: credit || status === "paid" ? 0 : day < 70 ? 3 : day < 110 ? 2 : day < 135 ? 1 : 0,
            district: districts[c % 3],
        });
    }
    items.reverse();

    return {
        listReceivables({ status, customerId, page = 1 } = {}) {
            const found = items.filter(i => (!status || i.status === status) && (!customerId || i.customerId === customerId));
            return {
                items: found.slice((page - 1) * 100, page * 100),
                totalCount: found.length,
                nextPage: page * 100 < found.length ? page + 1 : null,
            };
        },
        getCustomer({ customerId }) {
            const found = customers.find(c => c.id === customerId);
            if (!found) throw new Error("Unknown customer: " + customerId);
            return found;
        },
    };
}
