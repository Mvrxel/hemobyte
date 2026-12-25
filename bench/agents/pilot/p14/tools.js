(now) => {
    const pageSize = 20;

    const suppliers = [
        ["sup_1001", "Alder Cleaning Services", "GB", "Facilities", "active", "Joan Pike", "joan.pike@aldercleaning.example", "+44 1632 960 201"],
        ["sup_1002", "Baltic Freight OÜ", "EE", "Logistics", "active", "Kristjan Tamm", "kristjan@balticfreight.example", "+372 555 0102"],
        ["sup_1003", "Brightwave Electrical", "GB", "Maintenance", "active", "Owen Hart", "owen.hart@brightwave.example", "+44 1632 960 203"],
        ["sup_1004", "Casa Verde Catering", "ES", "Catering", "active", "Lucía Romero", "lucia@casaverde.example", "+34 910 555 104"],
        ["sup_1005", "Cobalt Security GmbH", "DE", "Security", "active", "Jens Adler", "j.adler@cobalt-security.example", "+49 30 5550 1105"],
        ["sup_1006", "Delta Scaffolding", "GB", "Construction", "inactive", "Rob Tanner", "rob@deltascaffolding.example", "+44 1632 960 206"],
        ["sup_1007", "Dubois Traduction", "FR", "Translation", "active", "Élodie Dubois", "contact@dubois-traduction.example", null],
        ["sup_1008", "Eastgate Couriers", "GB", "Logistics", "active", "Sam Whitlock", null, "+44 1632 960 208"],
        ["sup_1009", "Fenwick Lifts", "GB", "Maintenance", "active", "Maureen Doyle", "service@fenwicklifts.example", "+44 1632 960 209"],
        ["sup_1010", "Grünwald IT", "DE", "IT", "active", "Miriam Grünwald", "miriam@gruenwald-it.example", "+49 89 5550 1110"],
        ["sup_1011", "Harbour Print", "GB", "Printing", "active", "Leah Morton", "leah@harbourprint.example", "+44 1632 960 211"],
        ["sup_1012", "Ionic Water", "IE", "Facilities", "active", "Aoife Brennan", "aoife.brennan@ionicwater.example", "+353 1 555 0112"],
        ["sup_1013", "Jansen Tuinen", "NL", "Gardening", "active", "Bram Jansen", "bram@jansentuinen.example", "+31 20 555 0113"],
        ["sup_1014", "Kestrel Drones", "GB", "Surveying", "onboarding", "Zoe Fraser", "zoe@kestreldrones.example", "+44 1632 960 214"],
        ["sup_1015", "Lumen Signs", "GB", "Signage", "active", "Tara Singh", "tara.singh@lumensigns.example", "+44 1632 960 215"],
        ["sup_1016", "Meridian Fleet Hire", "GB", "Vehicles", "active", "Colin Frost", "colin.frost@meridianfleet.example", "+44 1632 960 216"],
        ["sup_1017", "Nordvik Heating AS", "NO", "Maintenance", "active", "Siri Nordvik", "siri@nordvik-heating.example", "+47 21 55 01 17"],
        ["sup_1018", "Oakfield Archive", "GB", "Storage", "active", null, null, "+44 1632 960 218"],
        ["sup_1019", "Pereira & Filhos", "PT", "Construction", "active", "Rui Pereira", "rui@pereirafilhos.example", "+351 21 555 0119"],
        ["sup_1020", "Quayside Windows", "GB", "Facilities", "inactive", "Dean Holt", "dean@quaysidewindows.example", "+44 1632 960 220"],
        ["sup_1021", "Rosenthal Legal", "DE", "Legal", "active", "Paul Rosenthal", "office@rosenthal-legal.example", "+49 40 5550 1121"],
        ["sup_1022", "Sterling Waste", "GB", "Waste", "active", "Nadia Khan", "nadia.khan@sterlingwaste.example", "+44 1632 960 222"],
        ["sup_1023", "Tidewater Plumbing", "GB", "Maintenance", "active", "Greg Mason", "greg@tidewaterplumbing.example", "+44 1632 960 223"],
        ["sup_1024", "Umbra Blinds", "GB", "Interior", "active", "Helen Yates", "helen@umbrablinds.example", null],
        ["sup_1025", "Vesta Fire Safety", "GB", "Safety", "active", "Ian Corrie", "ian.corrie@vestafire.example", "+44 1632 960 225"],
        ["sup_1026", "Westbrook Canteen Supplies", "GB", "Catering", "onboarding", "Molly Reeve", "molly@westbrookcanteen.example", "+44 1632 960 226"],
    ].map(([id, name, country, category, status, contactName, contactEmail, phone]) => ({
        id, name, country, category, status, contactName, contactEmail, phone,
    }));

    const documents = [
        ["sup_1001", "liability_insurance", "2025-07-01", "2026-06-30"],
        ["sup_1001", "liability_insurance", "2026-07-01", "2027-06-30"],
        ["sup_1002", "liability_insurance", "2025-12-01", "2026-11-30"],
        ["sup_1003", "liability_insurance", "2025-01-01", "2025-12-31"],
        ["sup_1003", "liability_insurance", "2026-01-01", "2026-12-31"],
        ["sup_1004", "liability_insurance", "2026-01-16", "2027-01-15"],
        ["sup_1005", "liability_insurance", "2026-10-01", "2027-09-30"],
        ["sup_1005", "iso_27001", "2024-05-13", "2027-05-12"],
        ["sup_1005", "data_processing_agreement", "2024-03-04", null],
        ["sup_1006", "liability_insurance", "2024-09-01", "2025-08-31"],
        ["sup_1007", "data_processing_agreement", "2025-02-17", null],
        ["sup_1008", "liability_insurance", "2025-11-01", "2026-10-31"],
        ["sup_1009", "liability_insurance", "2025-04-01", "2026-03-31"],
        ["sup_1009", "liability_insurance", "2026-04-01", "2027-03-31"],
        ["sup_1010", "liability_insurance", "2026-02-01", "2027-01-31"],
        ["sup_1010", "iso_27001", "2025-06-10", "2028-06-09"],
        ["sup_1010", "data_processing_agreement", "2025-06-02", null],
        ["sup_1011", "liability_insurance", "2026-03-01", "2027-02-28"],
        ["sup_1012", "liability_insurance", "2025-12-06", "2026-12-05"],
        ["sup_1013", "liability_insurance", "2026-05-01", "2027-04-30"],
        ["sup_1015", "liability_insurance", "2025-10-01", "2026-09-30"],
        ["sup_1016", "liability_insurance", "2025-08-01", "2026-07-31"],
        ["sup_1016", "liability_insurance", "2026-08-01", "2027-07-31"],
        ["sup_1017", "liability_insurance", "2026-01-21", "2027-01-20"],
        ["sup_1018", "iso_27001", "2024-11-20", "2027-11-19"],
        ["sup_1019", "liability_insurance", "2026-06-01", "2027-05-31"],
        ["sup_1020", "liability_insurance", "2026-01-01", "2026-12-31"],
        ["sup_1021", "liability_insurance", "2026-08-01", "2027-07-31"],
        ["sup_1021", "data_processing_agreement", "2025-09-15", null],
        ["sup_1022", "liability_insurance", "2025-12-21", "2026-12-20"],
        ["sup_1023", "liability_insurance", "2025-08-16", "2026-08-15"],
        ["sup_1024", "liability_insurance", "2025-11-01", "2026-10-31"],
        ["sup_1024", "liability_insurance", "2026-11-01", "2027-10-31"],
        ["sup_1025", "liability_insurance", "2026-01-11", "2027-01-10"],
        ["sup_1026", "liability_insurance", "2026-01-01", "2026-12-31"],
    ].map(([supplierId, type, validFrom, validUntil], index) => ({
        id: "doc_" + (3101 + index),
        supplierId,
        type,
        fileName: type + "_" + supplierId.slice(4) + "_" + validFrom.slice(0, 4) + ".pdf",
        validFrom,
        validUntil,
        uploadedAt: validFrom + "T10:15:00Z",
    }));
    documents.sort((a, b) => a.uploadedAt < b.uploadedAt ? -1 : a.uploadedAt > b.uploadedAt ? 1 : 0);

    const requests = [
        { id: "req_455", supplierId: "sup_1017", type: "liability_insurance", status: "fulfilled", createdOn: "2026-01-05", dueDate: "2026-01-23", message: null },
        { id: "req_460", supplierId: "sup_1009", type: "liability_insurance", status: "fulfilled", createdOn: "2026-03-16", dueDate: "2026-04-03", message: null },
        { id: "req_471", supplierId: "sup_1023", type: "liability_insurance", status: "cancelled", createdOn: "2026-08-20", dueDate: "2026-09-04", message: "Your certificate ran out on 15 August." },
        { id: "req_489", supplierId: "sup_1005", type: "liability_insurance", status: "fulfilled", createdOn: "2026-09-21", dueDate: "2026-10-02", message: null },
        { id: "req_498", supplierId: "sup_1015", type: "data_processing_agreement", status: "open", createdOn: "2026-11-24", dueDate: "2026-12-18", message: null },
        { id: "req_501", supplierId: "sup_1004", type: "liability_insurance", status: "open", createdOn: "2026-12-01", dueDate: "2026-12-31", message: null },
        { id: "req_502", supplierId: "sup_1022", type: "liability_insurance", status: "open", createdOn: "2026-12-07", dueDate: "2027-01-08", message: "Please include the annex on hazardous waste." },
    ];

    let nextRequest = 503;
    let attempts = 0;

    const pageOf = (list, page) => ({
        items: list.slice((page - 1) * pageSize, page * pageSize),
        nextPage: page * pageSize < list.length ? page + 1 : null,
    });

    return {
        listSuppliers({ status, page = 1 } = {}) {
            const { items, nextPage } = pageOf(suppliers.filter(s => !status || s.status === status), page);
            return { suppliers: items, nextPage };
        },
        listDocuments({ supplierId, type, page = 1 } = {}) {
            const found = documents.filter(d => (!supplierId || d.supplierId === supplierId) && (!type || d.type === type));
            const { items, nextPage } = pageOf(found, page);
            return { documents: items, nextPage };
        },
        listDocumentRequests({ supplierId, type, status } = {}) {
            return {
                requests: requests.filter(r =>
                    (!supplierId || r.supplierId === supplierId) && (!type || r.type === type) && (!status || r.status === status)),
            };
        },
        createDocumentRequest({ supplierId, type, dueDate, message }) {
            const supplier = suppliers.find(s => s.id === supplierId);
            if (!supplier) throw new Error("Unknown supplier: " + supplierId);
            if (!["liability_insurance", "iso_27001", "data_processing_agreement"].includes(type)) {
                throw new Error("Unknown document type: " + type);
            }
            if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) throw new Error("dueDate must be YYYY-MM-DD");
            if (!supplier.contactEmail) throw new Error("Supplier " + supplierId + " has no contact email");
            attempts += 1;
            if (attempts === 3 || attempts === 8) throw new Error("Service temporarily unavailable");
            const request = {
                id: "req_" + nextRequest,
                supplierId,
                type,
                status: "open",
                createdOn: "2026-12-14",
                dueDate,
                message: message || null,
            };
            nextRequest += 1;
            requests.push(request);
            return request;
        },
    };
}
