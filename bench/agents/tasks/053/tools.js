(now) => {
    const line = (description, unit, quantityOrdered, quantityBilled, unitPriceNet, vatRate) =>
        ({ description, unit, quantityOrdered, quantityBilled, unitPriceNet, vatRate });
    const orders = [
        {
            id: "CO-7702", eventTitle: "Audit committee", deliveryDate: "2026-04-13", deliveryTime: "13:30", room: "K 2.10",
            costCenter: "1010", orderedBy: "Birgit Sommer", status: "delivered", note: null,
            lines: [
                line("Filter coffee", "pot", 3, 3, 14.5, 19),
                line("Mineral water 0.7 l", "bottle", 8, 6, 3.2, 19),
                line("Biscuits, plate", "piece", 2, 2, 9.8, 7),
            ],
        },
        {
            id: "CO-7718", eventTitle: "Supervisory Board meeting", deliveryDate: "2026-04-14", deliveryTime: "08:30", room: "Board room",
            costCenter: "1010", orderedBy: "Birgit Sommer", status: "delivered", note: "Three more pots of coffee during the morning",
            lines: [
                line("Butter pretzel", "piece", 30, 30, 1.9, 7),
                line("Fruit platter", "piece", 3, 3, 28, 7),
                line("Filter coffee", "pot", 8, 11, 14.5, 19),
                line("Mineral water 0.7 l", "bottle", 24, 19, 3.2, 19),
            ],
        },
        {
            id: "CO-7725", eventTitle: "Works council weekly", deliveryDate: "2026-04-14", deliveryTime: "09:45", room: "K 1.04",
            costCenter: "1090", orderedBy: "Jens Radtke", status: "delivered", note: null,
            lines: [
                line("Filter coffee", "pot", 2, 2, 14.5, 19),
                line("Butter pretzel", "piece", 10, 10, 1.9, 7),
            ],
        },
        {
            id: "CO-7719", eventTitle: "Supervisory Board meeting", deliveryDate: "2026-04-14", deliveryTime: "12:15", room: "Casino, small hall",
            costCenter: "1010", orderedBy: "Birgit Sommer", status: "delivered", note: "4 vegetarian, 1 gluten-free",
            lines: [
                line("Lunch buffet \"Spring\"", "person", 22, 24, 34.5, 7),
                line("Juice 0.2 l", "bottle", 22, 17, 2.8, 19),
                line("Service staff", "hour", 6, 6.5, 38, 19),
            ],
        },
        {
            id: "CO-7731", eventTitle: "Applicant day, trainees 2026", deliveryDate: "2026-04-14", deliveryTime: "12:30", room: "Training centre",
            costCenter: "1040", orderedBy: "Melanie Kraus", status: "delivered", note: null,
            lines: [
                line("Sandwich, assorted", "piece", 40, 40, 3.6, 7),
                line("Mineral water 0.7 l", "bottle", 20, 14, 3.2, 19),
            ],
        },
        {
            id: "CO-7720", eventTitle: "Supervisory Board meeting", deliveryDate: "2026-04-14", deliveryTime: "18:30", room: "Casino, small hall",
            costCenter: "1010", orderedBy: "Birgit Sommer", status: "cancelled", note: "Dinner cancelled on 9 April, members leave early",
            lines: [
                line("Three-course dinner", "person", 16, null, 52, 7),
                line("Wine 0.75 l", "bottle", 6, null, 19.5, 19),
                line("Service staff", "hour", 8, null, 38, 19),
            ],
        },
        {
            id: "CO-7744", eventTitle: "Press briefing quarterly figures", deliveryDate: "2026-04-16", deliveryTime: "09:30", room: "Forum",
            costCenter: "1020", orderedBy: "Tobias Lenz", status: "delivered", note: null,
            lines: [
                line("Filter coffee", "pot", 5, 5, 14.5, 19),
                line("Croissant, small", "piece", 25, 25, 1.7, 7),
            ],
        },
        {
            id: "CO-7790", eventTitle: "Supervisory Board: strategy day", deliveryDate: "2026-05-19", deliveryTime: "08:30", room: "Board room",
            costCenter: "1010", orderedBy: "Birgit Sommer", status: "ordered", note: null,
            lines: [
                line("Butter pretzel", "piece", 30, null, 1.9, 7),
                line("Filter coffee", "pot", 10, null, 14.5, 19),
                line("Lunch buffet \"Summer\"", "person", 20, null, 36, 7),
            ],
        },
    ];
    const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s);
    return {
        listCateringOrders({ from, to, eventTitle = "" }) {
            if (!isDay(from) || !isDay(to)) throw new Error("from and to must be days in the form YYYY-MM-DD");
            const text = eventTitle.toLowerCase();
            return {
                orders: orders.filter(o =>
                    o.deliveryDate >= from && o.deliveryDate <= to && o.eventTitle.toLowerCase().indexOf(text) >= 0),
            };
        },
    };
}
