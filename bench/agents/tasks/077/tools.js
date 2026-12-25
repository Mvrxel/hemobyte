(now) => {
    const customers = [
        { id: "cus_40117", name: "Brackenridge County Schools", segment: "public_sector", accountManager: "Denise Whitfield", billingEmail: "accounts.payable@brackenridgeschools.example" },
        { id: "cus_40122", name: "Brackenridge County Sheriff's Office", segment: "public_sector", accountManager: "Denise Whitfield", billingEmail: "finance@brackenridgesheriff.example" },
        { id: "cus_38850", name: "Brackenridge Dental Group", segment: "business", accountManager: null, billingEmail: "office@brackenridgedental.example" },
    ];
    const lines = [
        ["cus_40117", "LN-7701", "Brackenridge High School", "Fiber 1 Gbps", 1240.00, "2022-07-01", null],
        ["cus_40117", "LN-7702", "Eastfield Middle School", "Fiber 500 Mbps", 890.00, "2022-07-01", null],
        ["cus_40117", "LN-7703", "Pine Hollow Elementary", "Fiber 200 Mbps", 489.50, "2022-08-15", null],
        ["cus_40117", "LN-7704", "Lakeview Elementary", "Fiber 200 Mbps", 489.50, "2022-08-15", null],
        ["cus_40117", "LN-7705", "District Office", "Fiber 1 Gbps with backup", 1575.00, "2021-11-01", null],
        ["cus_40117", "LN-7709", "Bus Depot", "Cable 100 Mbps", 129.90, "2023-02-01", null],
        ["cus_40117", "LN-6418", "Harmon Adult Learning Center", "Cable 100 Mbps", 129.90, "2019-09-01", "2026-03-31"],
        ["cus_40122", "LN-7810", "Main Station", "Fiber 500 Mbps", 890.00, "2023-05-01", null],
        ["cus_38850", "LN-5533", "Main Street Practice", "Cable 300 Mbps", 189.00, "2020-04-01", null],
    ];
    const outages = [
        ["OUT-11820", "LN-6418", "2026-02-10T15:00:00Z", "2026-02-11T18:20:00Z", "power_loss", "Power failure in the street cabinet"],
        ["OUT-12044", "LN-7702", "2026-04-22T12:05:00Z", "2026-04-22T21:40:00Z", "equipment_failure", "Defective switch replaced"],
        ["OUT-12131", "LN-7709", "2026-05-04T10:20:00Z", "2026-05-22T16:00:00Z", "equipment_failure", "Amplifier failed, spare part on back order"],
        ["OUT-12140", "LN-7701", "2026-05-06T13:12:00Z", "2026-05-07T16:40:00Z", "fiber_cut", "Cable cut during road works on Route 9"],
        ["OUT-12152", "LN-7703", "2026-05-08T20:15:00Z", "2026-05-11T15:30:00Z", "fiber_cut", "Tree fell on overhead cable"],
        ["OUT-12160", "LN-7702", "2026-05-12T11:00:00Z", "2026-05-12T14:10:00Z", "power_loss", "Utility power failure"],
        ["OUT-12163", "LN-7705", "2026-05-13T13:00:00Z", "2026-05-13T17:36:00Z", "equipment_failure", "Router restarted, then replaced"],
        ["OUT-12177", "LN-7810", "2026-05-18T04:00:00Z", "2026-05-18T19:25:00Z", "fiber_cut", "Cable cut on Cedar Avenue"],
        ["OUT-12181", "LN-7702", "2026-05-19T17:30:00Z", "2026-05-20T09:15:00Z", "equipment_failure", "Line card failed"],
        ["OUT-12188", "LN-7701", "2026-05-21T06:00:00Z", "2026-05-21T12:00:00Z", "planned_maintenance", "Software update, announced May 7"],
        ["OUT-12189", "LN-7704", "2026-05-21T06:00:00Z", "2026-05-21T11:15:00Z", "planned_maintenance", "Software update, announced May 7"],
        ["OUT-12196", "LN-7705", "2026-05-26T14:20:00Z", "2026-05-26T16:15:00Z", "power_loss", "Utility power failure"],
        ["OUT-12201", "LN-7701", "2026-05-27T14:05:00Z", "2026-05-27T19:50:00Z", "equipment_failure", "Optical module replaced"],
        ["OUT-12233", "LN-7704", "2026-06-01T17:45:00Z", "2026-06-02T00:30:00Z", "power_loss", "Storm damage"],
    ];
    const check = id => {
        if (!customers.some(c => c.id === id)) throw new Error("Unknown customer " + id);
    };

    return {
        searchCustomers({ name }) {
            return { customers: customers.filter(c => c.name.toLowerCase().indexOf(name.trim().toLowerCase()) >= 0) };
        },
        listLines({ customerId }) {
            check(customerId);
            return {
                lines: lines.filter(l => l[0] === customerId).map(([, id, siteName, product, monthlyFee, activatedOn, endedOn]) => ({ id, siteName, product, monthlyFee, activatedOn, endedOn })),
            };
        },
        listOutages({ customerId, from, to }) {
            check(customerId);
            const own = lines.filter(l => l[0] === customerId).map(l => l[1]);
            return {
                outages: outages
                    .filter(o => own.indexOf(o[1]) >= 0 && o[2].slice(0, 10) >= from.slice(0, 10) && o[2].slice(0, 10) <= to.slice(0, 10))
                    .map(([id, lineId, startedAt, restoredAt, cause, description]) => ({ id, lineId, startedAt, restoredAt, cause, description })),
            };
        },
    };
}
