(now) => {
    const resources = [
        { id: "res_bay", name: "Loading bay", location: "Yard, gate 2", bookable: true },
        { id: "res_cold", name: "Cold store", location: "Unit 4", bookable: true },
        { id: "res_meet", name: "Meeting room", location: "Gatehouse, first floor", bookable: true },
        { id: "res_ramp", name: "Old ramp", location: "Yard, gate 1", bookable: false },
    ];
    const bookings = [
        ["res_bay", "2026-06-11", "08:00", "10:30", "confirmed", "Lee Furniture", "Container"],
        ["res_bay", "2026-06-11", "13:00", "14:00", "confirmed", "Rebel Coffee", "Green coffee, 6 pallets"],
        ["res_bay", "2026-06-12", "09:00", "12:00", "confirmed", "Lee Furniture", null],
        ["res_bay", "2026-06-15", "08:00", "09:30", "confirmed", "Rebel Coffee", "Outgoing pallets"],
        ["res_bay", "2026-06-15", "14:00", "16:00", "confirmed", "Harbour Books", "Returns"],
        ["res_bay", "2026-06-16", "08:30", "10:00", "confirmed", "Lee Furniture", "Two vans"],
        ["res_bay", "2026-06-16", "12:30", "14:00", "confirmed", "Munster Tiles", "Tiles from Spain"],
        ["res_bay", "2026-06-17", "07:30", "09:30", "confirmed", "Rebel Coffee", "Outgoing pallets"],
        ["res_bay", "2026-06-17", "10:30", "12:00", "tentative", "Harbour Books", "School orders, waiting for the haulier"],
        ["res_bay", "2026-06-17", "12:45", "14:00", "cancelled", "Munster Tiles", "Moved to next month"],
        ["res_bay", "2026-06-17", "15:30", "17:00", "confirmed", "Lee Furniture", "Container"],
        ["res_bay", "2026-06-18", "12:00", "13:00", "confirmed", "Rebel Coffee", null],
        ["res_bay", "2026-06-19", "08:00", "09:00", "confirmed", "Munster Tiles", "Pick-up by customer"],
        ["res_bay", "2026-06-19", "15:00", "16:30", "tentative", "Harbour Books", null],
        ["res_bay", "2026-06-22", "08:00", "12:00", "confirmed", "Lee Furniture", "Container"],
        ["res_cold", "2026-06-15", "07:00", "18:00", "confirmed", "Atlantic Oysters", null],
        ["res_cold", "2026-06-17", "12:00", "18:00", "confirmed", "Black Rock Brewing", "Hops"],
        ["res_meet", "2026-06-16", "10:00", "11:00", "confirmed", "Harbour Books", "Accountant"],
        ["res_meet", "2026-06-18", "09:00", "10:00", "confirmed", "Yard office", "Fire safety talk"],
    ].map(([resourceId, date, from, to, status, bookedBy, purpose], i) => ({
        id: "bk_" + (6602 + i * 3),
        resourceId,
        start: date + "T" + from + ":00+01:00",
        end: date + "T" + to + ":00+01:00",
        status,
        bookedBy,
        purpose,
    }));
    const shifts = [
        ["Colm Daly", "Forklift driver", "2026-06-11", "07:00", "15:00"],
        ["Aoife Ring", "Gatekeeper", "2026-06-11", "08:00", "16:00"],
        ["Colm Daly", "Forklift driver", "2026-06-12", "07:00", "15:00"],
        ["Aoife Ring", "Gatekeeper", "2026-06-12", "08:00", "16:00"],
        ["Aoife Ring", "Gatekeeper", "2026-06-15", "08:00", "16:00"],
        ["Dan Whelan", "Caretaker", "2026-06-15", "07:00", "12:00"],
        ["Aoife Ring", "Gatekeeper", "2026-06-16", "08:00", "16:00"],
        ["Colm Daly", "Forklift driver", "2026-06-16", "07:00", "15:00"],
        ["Colm Daly", "Forklift driver", "2026-06-17", "10:00", "18:00"],
        ["Dan Whelan", "Caretaker", "2026-06-17", "07:00", "12:00"],
        ["Aoife Ring", "Gatekeeper", "2026-06-18", "08:00", "16:00"],
        ["Colm Daly", "Forklift driver", "2026-06-18", "07:00", "15:00"],
        ["Colm Daly", "Forklift driver", "2026-06-19", "07:00", "15:00"],
        ["Dan Whelan", "Caretaker", "2026-06-19", "07:00", "12:00"],
        ["Aoife Ring", "Gatekeeper", "2026-06-20", "09:00", "13:00"],
        ["Colm Daly", "Forklift driver", "2026-06-22", "07:00", "15:00"],
    ].map(([person, role, date, from, to]) => ({ person, role, date, from, to }));

    return {
        listResources() {
            return resources.map(r => ({ ...r }));
        },
        listBookings({ resourceId, from, to }) {
            if (!resources.some(r => r.id === resourceId)) throw new Error("Resource not found: " + resourceId);
            return bookings
                .filter(b => b.resourceId === resourceId && b.start.slice(0, 10) >= from && b.start.slice(0, 10) <= to)
                .map(b => ({ ...b }));
        },
        getStaffRota({ from, to }) {
            return shifts.filter(s => s.date >= from && s.date <= to).map(s => ({ ...s }));
        },
    };
}
