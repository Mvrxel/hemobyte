(now) => {
    const services = [
        { id: "svc-04", name: "Baggage handling system", supplier: "Conveya Systems Ltd", criticality: "high" },
        { id: "svc-07", name: "Check-in and boarding", supplier: "AeroDesk", criticality: "high" },
        { id: "svc-11", name: "Flight information displays", supplier: "AeroDesk", criticality: "high" },
        { id: "svc-15", name: "Staff rostering", supplier: null, criticality: "medium" },
        { id: "svc-22", name: "Car park payment", supplier: "ParkRight", criticality: "low" },
    ];

    // number, service, title, kind, impact, start, end, cause
    const rows = [
        ["EV-58011", "svc-04", "Sorter 2 stopped", "incident", "down", "2026-10-12T05:44:00Z", "2026-10-12T06:20:00Z", "Drive fault"],
        ["EV-58047", "svc-11", "Displays in pier B blank", "incident", "degraded", "2026-10-22T09:10:00Z", "2026-10-22T10:02:00Z", "Network switch"],
        ["EV-58102", "svc-04", "Database server not reachable", "incident", "down", "2026-10-31T22:40:00Z", "2026-11-01T01:25:00Z", "Storage failure"],
        ["EV-58119", "svc-04", "Monthly update", "maintenance", "down", "2026-11-04T01:00:00Z", "2026-11-04T03:30:00Z", null],
        ["EV-58126", "svc-07", "Boarding pass printing fails", "incident", "degraded", "2026-11-06T04:55:00Z", "2026-11-06T05:40:00Z", "Printer driver"],
        ["EV-58140", "svc-04", "No messages from check-in", "incident", "down", "2026-11-09T06:12:00Z", "2026-11-09T07:03:00Z", "Message queue full"],
        ["EV-58163", "svc-04", "Application server A crashed", "incident", "down", "2026-11-13T15:20:00Z", "2026-11-13T16:45:00Z", "Out of memory"],
        ["EV-58164", "svc-04", "Restart after crash fails, no tag data", "incident", "down", "2026-11-13T16:10:00Z", "2026-11-13T17:30:00Z", "Corrupt index"],
        ["EV-58180", "svc-04", "Security patches", "maintenance", "down", "2026-11-18T01:00:00Z", "2026-11-18T02:15:00Z", null],
        ["EV-58191", "svc-04", "Slow response at the operator desks", "incident", "degraded", "2026-11-21T10:05:00Z", "2026-11-21T11:17:00Z", "Long running report"],
        ["EV-58203", "svc-15", "Login not possible", "incident", "down", "2026-11-24T07:00:00Z", "2026-11-24T08:35:00Z", "Expired certificate"],
        ["EV-58215", "svc-04", "Service stopped after power dip", "incident", "down", "2026-11-27T04:48:00Z", "2026-11-27T05:31:00Z", "Power supply, room T1-044"],
        ["EV-58230", "svc-04", "Two scanners report no reads", "incident", "degraded", "2026-12-01T12:26:00Z", "2026-12-01T12:58:00Z", null],
        ["EV-58233", "svc-22", "Card terminals offline", "incident", "down", "2026-12-02T08:20:00Z", null, null],
    ];
    const events = rows.map(([number, serviceId, title, kind, impact, startedAt, endedAt, cause]) =>
        ({ number, serviceId, title, kind, impact, startedAt, endedAt, cause }));

    return {
        findServices({ query }) {
            const text = (query || "").toLowerCase();
            return { services: services.filter(s => s.name.toLowerCase().indexOf(text) >= 0) };
        },
        listServiceEvents({ serviceId, from, to }) {
            if (!services.some(s => s.id === serviceId)) throw new Error("Service not found: " + serviceId);
            return {
                events: events.filter(e => e.serviceId === serviceId && e.startedAt < to && (e.endedAt === null || e.endedAt > from)),
            };
        },
    };
}
