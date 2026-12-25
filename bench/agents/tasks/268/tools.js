(now) => {
    const P = "production", T = "test", D = "dr-standby";
    // name, vCPUs, memory, purpose, owner, cost per month, average load (null: stopped)
    const rows = [
        ["agent-portal-01", 8, 32, P, "Sales Systems", 312.4, 31.5],
        ["agent-portal-02", 8, 32, P, "Sales Systems", 312.4, 29.8],
        ["archive-search-01", 4, 32, P, "Output Management", 188.9, 6.2],
        ["broker-api-01", 4, 16, P, "Sales Systems", 156.2, 22.7],
        ["broker-api-02", 4, 16, P, "Sales Systems", 156.2, 24.1],
        ["build-agent-01", 16, 64, T, "Developer Services", 624.8, 38.4],
        ["build-agent-02", 16, 64, T, "Developer Services", 624.8, 35.9],
        ["claims-app-01", 16, 64, P, "Claims", 624.8, 44.2],
        ["claims-app-02", 16, 64, P, "Claims", 624.8, 42.6],
        ["claims-db-01", 32, 256, P, "Claims", 1846.5, 51.3],
        ["claims-db-dr-01", 32, 256, D, "Claims", 1846.5, 0.8],
        ["claims-ocr-01", 16, 32, P, "Claims", 611.2, 57.9],
        ["claims-ocr-02", 16, 32, P, "Claims", 611.2, 55.4],
        ["claims-ocr-03", 16, 32, P, "Claims", 611.2, 2.2],
        ["claims-test-01", 4, 16, T, "Claims", 156.2, 3.1],
        ["crm-app-01", 8, 32, P, "Customer Service", 312.4, 27.3],
        ["crm-batch-01", 8, 64, P, "Customer Service", 398.7, 18.6],
        ["crm-batch-02", 8, 64, P, "Customer Service", 398.7, 5.8],
        ["crm-db-01", 16, 128, P, "Customer Service", 923.3, 33.7],
        ["dns-frankfurt-01", 2, 4, P, "Network", 48.6, 1.9],
        ["dns-frankfurt-02", 2, 4, P, "Network", 48.6, 1.8],
        ["dwh-etl-01", 16, 128, P, "Data Platform", 923.3, 46.8],
        ["dwh-legacy-01", 16, 256, P, null, 1342, 2.9],
        ["dwh-main-01", 32, 512, P, "Data Platform", 2688.1, 61.7],
        ["fraud-score-01", 16, 64, P, "Claims", 624.8, 39.5],
        ["hr-portal-01", 4, 16, P, "Human Resources", 156.2, 7.4],
        ["intranet-01", 4, 16, P, "Corporate Communications", 156.2, 11.9],
        ["jump-01", 2, 8, P, "Security", 62.3, 0.9],
        ["jump-02", 2, 8, P, "Security", 62.3, 0.7],
        ["life-calc-01", 32, 128, P, "Actuarial", 1184.6, 48.1],
        ["life-calc-02", 32, 128, P, "Actuarial", 1184.6, 45.5],
        ["log-store-01", 8, 64, P, "Operations", 398.7, 36.2],
        ["log-store-02", 8, 64, P, "Operations", 398.7, 34.4],
        ["mail-relay-01", 2, 4, P, "Operations", 48.6, 4.3],
        ["monitoring-01", 8, 32, P, "Operations", 312.4, 41],
        ["policy-app-01", 16, 64, P, "Policy Administration", 624.8, 47.2],
        ["policy-app-02", 16, 64, P, "Policy Administration", 624.8, 46.1],
        ["policy-db-01", 32, 256, P, "Policy Administration", 1846.5, 54.9],
        ["policy-db-dr-01", 32, 256, D, "Policy Administration", 1846.5, 0.6],
        ["policy-migration-01", 16, 64, T, "Policy Administration", 624.8, null],
        ["policy-print-01", 8, 32, P, "Output Management", 298.4, 3.7],
        ["policy-print-02", 8, 32, P, "Output Management", 298.4, 25.2],
        ["policy-test-01", 8, 32, T, "Policy Administration", 312.4, 6.9],
        ["policy-test-02", 8, 32, T, "Policy Administration", 312.4, 9.6],
        ["quote-web-01", 4, 16, P, "Sales Systems", 156.2, 28.8],
        ["quote-web-02", 4, 16, P, "Sales Systems", 156.2, 26.5],
        ["risk-model-01", 32, 128, P, "Actuarial", 1184.6, 37.6],
        ["risk-model-02", 32, 128, P, "Actuarial", 1184.6, 1.4],
        ["sas-grid-01", 16, 128, P, "Actuarial", 640.3, 43.3],
        ["sas-grid-02", 16, 128, P, "Actuarial", 640.3, 40.7],
        ["sas-grid-03", 16, 128, P, "Actuarial", 640.3, 21.4],
        ["sas-grid-04", 16, 128, P, "Actuarial", 640.3, 4.6],
        ["sas-grid-05", 16, 128, P, "Actuarial", 640.3, null],
        ["vpn-dublin-01", 4, 8, P, "Network", 97.1, 8.5],
    ];
    const machines = rows.map(([name, vCpus, memoryGb, purpose, ownerTeam, monthlyCostEur, load], i) => ({
        id: "vm-0" + (4096 + i * 37) + "c" + (i % 10),
        name,
        state: load === null ? "stopped" : "running",
        vCpus,
        memoryGb,
        region: purpose === D || name.indexOf("dublin") >= 0 ? "dublin" : "frankfurt",
        purpose,
        ownerTeam,
        monthlyCostEur,
        createdOn: (2021 + i % 5) + "-0" + (1 + i % 9) + "-" + (10 + i % 18),
    }));

    // the 90 days up to today, 22 April 2026
    const dates = [];
    [["2026-01-", 23, 31], ["2026-02-", 1, 28], ["2026-03-", 1, 31], ["2026-04-", 1, 22]].forEach(([month, first, last]) => {
        for (let day = first; day <= last; day++) dates.push(month + (day < 10 ? "0" : "") + day);
    });
    const oneDecimal = x => Math.round(x * 10) / 10;

    return {
        listVirtualMachines({ page = 1 }) {
            return {
                machines: machines.slice((page - 1) * 25, page * 25),
                nextPage: page * 25 < machines.length ? page + 1 : null,
            };
        },
        getCpuLoad({ machineId, from, to }) {
            let index = -1;
            machines.forEach((m, i) => { if (m.id === machineId) index = i; });
            if (index < 0) throw new Error("Machine not found: " + machineId);
            const load = rows[index][6];
            const days = [];
            if (load !== null) {
                dates.forEach((date, d) => {
                    if (date < from || date > to) return;
                    const swing = ((d * 2 + index) % 5 - 2) * 0.2;
                    days.push({
                        date,
                        averagePercent: oneDecimal(load + swing),
                        peakPercent: oneDecimal(Math.min(100, load * 1.5 + 6 + (d * 3 + index) % 7)),
                    });
                });
            }
            return { machineId, days };
        },
    };
}
