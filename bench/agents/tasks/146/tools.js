(now) => {
    const bays = [
        { id: "BAY-1", name: "Bay 1", sideUnloading: false, maxVehicleLengthM: 16.5, status: "in_service" },
        { id: "BAY-2", name: "Bay 2 (yard side)", sideUnloading: true, maxVehicleLengthM: 18.75, status: "in_service" },
        { id: "BAY-3", name: "Bay 3", sideUnloading: false, maxVehicleLengthM: 16.5, status: "in_service" },
        { id: "BAY-4", name: "Bay 4", sideUnloading: false, maxVehicleLengthM: 12, status: "in_service" },
        { id: "BAY-5", name: "Bay 5 (canopy)", sideUnloading: true, maxVehicleLengthM: 18.75, status: "in_service" },
        { id: "BAY-6", name: "Bay 6 (canopy)", sideUnloading: true, maxVehicleLengthM: 18.75, status: "out_of_service" },
    ];

    const hours = [
        { weekday: "Monday", opens: "07:00", closes: "17:00" },
        { weekday: "Tuesday", opens: "07:00", closes: "17:00" },
        { weekday: "Wednesday", opens: "07:00", closes: "17:00" },
        { weekday: "Thursday", opens: "07:00", closes: "17:00" },
        { weekday: "Friday", opens: "07:00", closes: "15:00" },
        { weekday: "Saturday", opens: null, closes: null },
        { weekday: "Sunday", opens: null, closes: null },
    ];

    const rows = [
        // bay, day, start, end, supplier, PO, status, notes
        ["BAY-2", "2026-10-20", "07:00", "09:30", "Munster Steel Stockholders", "4500718540", "confirmed", null],
        ["BAY-1", "2026-10-20", "08:00", "09:00", "Kerrigan Packaging", "4500718601", "confirmed", null],
        ["BAY-5", "2026-10-20", "13:00", "16:00", "Shannon Precast", "4500718377", "confirmed", "Crane needed"],

        ["BAY-2", "2026-10-21", "07:00", "09:00", "Munster Steel Stockholders", "4500718655", "confirmed", null],
        ["BAY-5", "2026-10-21", "07:00", "08:00", "Glanmire Joinery", "4500718702", "confirmed", null],
        ["BAY-1", "2026-10-21", "07:30", "08:15", "An Post Commerce", null, "confirmed", "Daily parcels"],
        ["BAY-5", "2026-10-21", "08:15", "10:30", "Shannon Precast", "4500718377", "confirmed", "Second load"],
        ["BAY-2", "2026-10-21", "09:00", "10:15", "Rathcormac Insulation", "4500718688", "confirmed", null],
        ["BAY-3", "2026-10-21", "10:00", "11:00", "Kerrigan Packaging", "4500718719", "confirmed", null],
        ["BAY-5", "2026-10-21", "10:30", "12:30", "Lee Valley Roofing", "4500718644", "confirmed", null],
        ["BAY-2", "2026-10-21", "11:15", "13:00", "Doyle Plasterboard", "4500718690", "provisional", "Waiting for haulier to confirm"],
        ["BAY-2", "2026-10-21", "13:00", "15:45", "Munster Steel Stockholders", "4500718656", "confirmed", null],
        ["BAY-5", "2026-10-21", "13:30", "15:00", "Glanmire Joinery", "4500718703", "confirmed", null],
        ["BAY-5", "2026-10-21", "15:00", "16:00", "Ballyclough Doors", "4500718731", "confirmed", null],
        ["BAY-2", "2026-10-21", "15:45", "17:00", "Corrib Pipe Systems", "4500718715", "confirmed", null],

        ["BAY-2", "2026-10-22", "07:00", "08:30", "Lee Valley Roofing", "4500718645", "confirmed", null],
        ["BAY-5", "2026-10-22", "07:00", "09:00", "Shannon Precast", "4500718378", "confirmed", null],
        ["BAY-1", "2026-10-22", "07:30", "08:15", "An Post Commerce", null, "confirmed", "Daily parcels"],
        ["BAY-2", "2026-10-22", "08:30", "09:30", "Doyle Plasterboard", "4500718691", "cancelled", "Moved to Friday"],
        ["BAY-5", "2026-10-22", "09:00", "10:30", "Rathcormac Insulation", "4500718689", "provisional", null],
        ["BAY-2", "2026-10-22", "09:45", "12:00", "Munster Steel Stockholders", "4500718657", "confirmed", null],
        ["BAY-5", "2026-10-22", "10:30", "11:45", "Ballyclough Doors", "4500718732", "confirmed", null],
        ["BAY-5", "2026-10-22", "11:45", "13:00", "Corrib Pipe Systems", "4500718716", "cancelled", "Supplier short of stock"],
        ["BAY-2", "2026-10-22", "12:00", "14:00", "Glanmire Joinery", "4500718704", "confirmed", null],
        ["BAY-5", "2026-10-22", "13:15", "15:00", "Lee Valley Roofing", "4500718646", "confirmed", null],
        ["BAY-3", "2026-10-22", "14:00", "15:00", "Kerrigan Packaging", "4500718720", "confirmed", null],
        ["BAY-2", "2026-10-22", "14:00", "16:00", "Shannon Precast", "4500718379", "confirmed", null],

        ["BAY-1", "2026-10-23", "07:30", "08:15", "An Post Commerce", null, "confirmed", "Daily parcels"],
        ["BAY-2", "2026-10-23", "08:00", "10:00", "Doyle Plasterboard", "4500718691", "confirmed", null],
        ["BAY-5", "2026-10-23", "10:00", "12:00", "Corrib Pipe Systems", "4500718717", "confirmed", null],
        ["BAY-2", "2026-10-27", "07:00", "10:00", "Munster Steel Stockholders", "4500718658", "confirmed", null],
    ];

    const bookings = rows.map(([bayId, day, start, end, supplier, poNumber, status, notes], i) => ({
        id: "BK-" + (30871 + i),
        bayId,
        start: day + "T" + start,
        end: day + "T" + end,
        supplier,
        poNumber,
        status,
        notes,
    }));

    return {
        listBays() {
            return bays;
        },
        getOpeningHours() {
            return hours;
        },
        listBayBookings({ from, to, bayId }) {
            return bookings
                .filter(b => b.start.slice(0, 10) >= from && b.start.slice(0, 10) <= to && (!bayId || b.bayId === bayId))
                .sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
        },
        bookBay({ bayId, start, end, supplier, poNumber = null, notes = null }) {
            const bay = bays.find(b => b.id === bayId);
            if (!bay) throw new Error("Unknown bay " + bayId);
            if (bay.status !== "in_service") throw new Error(bay.name + " is out of service");
            if (!(start < end)) throw new Error("End must be after start");
            const clash = bookings.find(b => b.bayId === bayId && b.status !== "cancelled" && b.start < end && start < b.end);
            if (clash) throw new Error(bay.name + " is already reserved from " + clash.start + " to " + clash.end);
            const booking = { id: "BK-" + (30871 + bookings.length), bayId, start, end, supplier, poNumber, status: "confirmed", notes };
            bookings.push(booking);
            return booking;
        },
    };
}
