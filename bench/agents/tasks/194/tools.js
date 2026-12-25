(now) => {
    const clients = [
        { id: "cl_01", name: "Brunswick Bread Co", contactName: "Helena Papas", contactEmail: "helena@brunswickbread.example", city: "Brunswick" },
        { id: "cl_02", name: "Yarra Paddle Club", contactName: "Gus Lindqvist", contactEmail: "secretary@yarrapaddle.example", city: "Abbotsford" },
        { id: "cl_03", name: "Merri Creek Dental", contactName: "Dr Anjali Rao", contactEmail: "anjali.rao@merricreekdental.example", city: "Coburg" },
        { id: "cl_04", name: "Fernhill Winery", contactName: "Colette Marsden", contactEmail: "colette@fernhillwinery.example", city: "Red Hill" },
        { id: "cl_05", name: "Otway Trails", contactName: "Bryn Castles", contactEmail: null, city: "Forrest" },
        { id: "cl_06", name: "Northcote Toy Library", contactName: "Samira Haddad", contactEmail: "samira@northcotetoys.example", city: "Northcote" },
        { id: "cl_07", name: "Salt & Pine Architects", contactName: "Jun Watanabe", contactEmail: "jun@saltandpine.example", city: "Fitzroy" },
        { id: "cl_08", name: "Dandenong Cycles", contactName: "Peta Vukovic", contactEmail: "peta@dandenongcycles.example", city: "Dandenong" },
        { id: "cl_09", name: "Kite & Key Books", contactName: "Alistair Boyd", contactEmail: "alistair@kiteandkey.example", city: "Carlton" },
    ];
    const projects = [
        { id: "prj_110", name: "Bread labels, spring range", clientId: "cl_01", status: "open" },
        { id: "prj_112", name: "Club logo and jerseys", clientId: "cl_02", status: "open" },
        { id: "prj_113", name: "New website", clientId: "cl_03", status: "open" },
        { id: "prj_115", name: "Waiting room signs", clientId: "cl_03", status: "open" },
        { id: "prj_116", name: "Wine labels 2026", clientId: "cl_04", status: "open" },
        { id: "prj_118", name: "Trail map and brochure", clientId: "cl_05", status: "open" },
        { id: "prj_119", name: "Catalogue", clientId: "cl_06", status: "open" },
        { id: "prj_121", name: "Portfolio book", clientId: "cl_07", status: "open" },
        { id: "prj_122", name: "Winter sale campaign", clientId: "cl_08", status: "open" },
        { id: "prj_100", name: "Admin and bookkeeping", clientId: null, status: "open" },
        { id: "prj_101", name: "Our own website", clientId: null, status: "open" },
        { id: "prj_104", name: "Shop window posters", clientId: "cl_09", status: "closed" },
    ];
    const contracts = [
        { id: "con_51", clientId: "cl_01", title: "Design services 2025/26", status: "signed", startsOn: "2025-07-01", endsOn: "2026-06-30", signedOn: "2025-06-19" },
        { id: "con_66", clientId: "cl_02", title: "Logo and jerseys", status: "sent", startsOn: "2026-02-01", endsOn: "2026-05-31", signedOn: null },
        { id: "con_47", clientId: "cl_03", title: "Website", status: "signed", startsOn: "2025-08-14", endsOn: "2026-02-13", signedOn: "2025-08-11" },
        { id: "con_67", clientId: "cl_03", title: "Website, extension to June", status: "sent", startsOn: "2026-02-14", endsOn: "2026-06-30", signedOn: null },
        { id: "con_32", clientId: "cl_04", title: "Framework agreement", status: "signed", startsOn: "2024-03-01", endsOn: null, signedOn: "2024-02-27" },
        { id: "con_64", clientId: "cl_06", title: "Catalogue 2026", status: "signed", startsOn: "2026-02-16", endsOn: "2026-08-31", signedOn: "2026-02-12" },
        { id: "con_41", clientId: "cl_07", title: "Design services 2025", status: "signed", startsOn: "2025-01-01", endsOn: "2025-12-31", signedOn: "2024-12-16" },
        { id: "con_60", clientId: "cl_07", title: "Design services 2026", status: "signed", startsOn: "2026-01-01", endsOn: "2026-12-31", signedOn: "2025-12-18" },
        { id: "con_44", clientId: "cl_08", title: "Campaigns 2025", status: "signed", startsOn: "2025-02-01", endsOn: "2026-01-31", signedOn: "2025-01-28" },
        { id: "con_68", clientId: "cl_08", title: "Campaigns 2026", status: "draft", startsOn: "2026-02-01", endsOn: "2027-01-31", signedOn: null },
        { id: "con_39", clientId: "cl_09", title: "Shop window", status: "signed", startsOn: "2024-10-01", endsOn: "2025-03-31", signedOn: "2024-09-26" },
    ];
    const people = ["Tess Okafor", "Liam Carraway", "Mei Tan", "Rohan Bhatt"];
    const notes = ["Sketches", "Call with client", null, "Corrections", "Layout", null, "Print files"];
    const pad = (n) => (n < 10 ? "0" + n : "" + n);
    const entries = [];
    // Working days from Monday 26 January to Wednesday 4 March 2026
    for (let i = 0; i < 38; i++) {
        if (i % 7 > 4) continue;
        const date = i < 6 ? "2026-01-" + (26 + i) : i < 34 ? "2026-02-" + pad(i - 5) : "2026-03-" + pad(i - 33);
        people.forEach((person, m) => {
            if ((i + m * 2) % 9 === 0) return;
            for (let k = 0; k < 2; k++) {
                const project = projects[(i * 5 + m * 3 + k * 4) % 11];
                entries.push({
                    id: "te_" + (4000 + entries.length),
                    date,
                    person,
                    projectId: project.id,
                    minutes: 45 + 15 * ((i * 4 + m * 7 + k * 5) % 12),
                    billable: project.clientId !== null,
                    note: notes[(i + m * 2 + k) % 7],
                });
            }
        });
    }
    return {
        listTimeEntries({ from, to, page = 1 }) {
            if (!from || !to || from > to) throw new Error("Give a period with from and to");
            const found = entries.filter(e => e.date >= from && e.date <= to);
            return { entries: found.slice((page - 1) * 50, page * 50), page, pageCount: Math.max(1, Math.ceil(found.length / 50)) };
        },
        listProjects() {
            return { projects };
        },
        listClients() {
            return { clients };
        },
        listContracts({ clientId } = {}) {
            if (clientId && !clients.some(c => c.id === clientId)) throw new Error("No client with id " + clientId);
            return { contracts: contracts.filter(c => !clientId || c.clientId === clientId) };
        },
    };
}
