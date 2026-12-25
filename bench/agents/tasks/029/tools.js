(now) => {
    const managers = {
        fac: { name: "Joanne Pickering", email: "joanne.pickering@northmoor.example" },
        it: { name: "Rahul Bhatt", email: "rahul.bhatt@northmoor.example" },
        hwy: { name: "Stephen Garside", email: "stephen.garside@northmoor.example" },
        care: { name: "Louise Tennant", email: "louise.tennant@northmoor.example" },
        corp: { name: "Daniel Okafor", email: "daniel.okafor@northmoor.example" },
    };
    // id, reference, title, description, category, type, status, supplier, company number, start, end, maximum, ordered, manager, extension
    const rows = [
        ["ctr_1007", "NCC/2019/044", "Office furniture framework 2020-2024", "Desks, chairs, tables and storage for council offices.", "furniture", "framework", "expired", "Calder Contract Interiors Ltd", "03318842", "2020-04-01", "2024-03-31", 600000, 588214.6, "fac", null],
        ["ctr_1012", "NCC/2020/009", "Grounds maintenance, parks and cemeteries", "Grass cutting, hedges and planting at 61 sites.", "construction", "contract", "expired", "Greenway Landscapes Ltd", "05120077", "2020-10-01", "2025-09-30", 2150000, 2098340, "hwy", null],
        ["ctr_1015", "NCC/2021/003", "Highways resurfacing framework", "Surface dressing, patching and resurfacing of B and C roads.", "construction", "framework", "active", "Tarrant Civil Engineering plc", "01847263", "2021-07-01", "2026-06-30", 18500000, 15922410.75, "hwy", null],
        ["ctr_1019", "NCC/2021/021", "Electricity supply, corporate buildings", "Half-hourly and non half-hourly metered supply.", "utilities", "contract", "active", "Fenland Power Supply Ltd", "06633019", "2021-10-01", "2026-09-30", null, 4210933.18, "fac", null],
        ["ctr_1023", "NCC/2022/006", "Home care framework, north and coast", "Domiciliary care for adults, bought by the hour.", "social_care", "framework", "active", "Harbour Home Care Ltd", "07420518", "2022-04-01", "2027-03-31", 9200000, 7034118.4, "care", "One extension of 12 months"],
        ["ctr_1026", "NCC/2022/015", "Refreshment of Civic Centre reception", "New reception desk, visitor seating and lighting.", "furniture", "contract", "expired", "Birchall & Dunne Shopfitting Ltd", "04902216", "2022-09-05", "2022-12-16", 48500, 47960, "fac", null],
        ["ctr_1028", "NCC/2022/031", "Window cleaning, corporate buildings", "Quarterly cleaning, inside and outside.", "cleaning", "contract", "active", "Brightpane Services Ltd", "08115520", "2023-01-01", "2026-12-31", 96000, 71250, "fac", null],
        ["ctr_1031", "NCC/2023/002", "Temporary staff framework", "Agency workers for administrative, manual and professional posts.", "professional_services", "framework", "active", "Pennant Resourcing Ltd", "05577301", "2023-04-01", "2027-03-31", 6400000, 4871202.9, "corp", null],
        ["ctr_1034", "NCC/2023/011", "IT service desk", "First and second line support for 3,900 users, weekdays 7:30 to 18:30.", "it", "contract", "active", "Corvid Managed Services Ltd", "09027714", "2023-07-01", "2028-06-30", 2750000, 1412500, "it", "Two extensions of 12 months"],
        ["ctr_1035", "NCC/2023/014", "Laptops and monitors", "Supply of laptops, docking stations, monitors and accessories.", "it", "framework", "active", "Stratus Devices UK Ltd", "10448291", "2023-09-01", "2026-08-31", 3100000, 2544870.32, "it", null],
        ["ctr_1038", "NCC/2023/017", "Printing and mailing of council tax bills", "Annual billing run and reminders.", "print_and_post", "contract", "active", "Marlin Print & Post Ltd", "02981145", "2023-11-01", "2026-10-31", 540000, 361407.55, "corp", null],
        ["ctr_1041", "NCC/2024/005", "Office furniture supply and installation", "Office desks, sit-stand desks, task chairs, meeting tables and storage units for all council buildings, with delivery, assembly and removal of old furniture.", "furniture", "framework", "active", "Ashdown Workspace Ltd", "07719364", "2024-04-01", "2028-03-31", 750000, 612480.5, "fac", "One extension of 24 months"],
        ["ctr_1044", "NCC/2024/008", "School catering, primary schools", "Hot meals at 38 primary schools during term time.", "catering", "contract", "active", "Tablewright Foods Ltd", "06281190", "2024-08-01", "2027-07-31", 5900000, 2966310, "corp", null],
        ["ctr_1047", "NCC/2024/012", "Legal advice framework", "Property, employment and planning law, bought by the hour.", "professional_services", "framework", "active", "Hollis Wrenford LLP", "OC318822", "2024-06-01", "2028-05-31", 1200000, 401877.25, "corp", null],
        ["ctr_1050", "NCC/2024/019", "Home-to-school transport, routes 1 to 44", "Coaches and minibuses with trained escorts.", "transport", "framework", "active", "Dales Coachways Ltd", "03004476", "2024-09-01", "2027-08-31", 7800000, 3522940, "care", null],
        ["ctr_1053", "NCC/2024/026", "Fire doors, Highfield House", "Survey and replacement of 112 fire doors.", "construction", "contract", "terminated", "Locke Joinery Ltd", "09930218", "2024-10-14", "2025-03-28", 265000, 88300, "fac", null],
        ["ctr_1056", "NCC/2025/002", "Office cleaning", "Daily cleaning of 23 council offices, including consumables.", "cleaning", "contract", "active", "Spindle Facilities Ltd", "05810933", "2025-04-01", "2029-03-31", 1980000, 402115, "fac", null],
        ["ctr_1058", "NCC/2025/007", "Multi-function printers", "Lease and maintenance of 140 printers, price per page.", "it", "contract", "active", "Corvid Managed Services Ltd", "09027714", "2025-06-01", "2030-05-31", 690000, 74120.4, "it", null],
        ["ctr_1061", "NCC/2025/013", "Gritting salt", "De-icing salt, delivered to four depots.", "construction", "framework", "active", "Boulby Minerals Ltd", "00417735", "2025-08-01", "2028-07-31", 880000, 219450, "hwy", null],
        ["ctr_1064", "NCC/2025/018", "Shelving for the Whitcombe Library", "Fixed and mobile shelving, supplied and fitted.", "furniture", "contract", "active", "Birchall & Dunne Shopfitting Ltd", "04902216", "2025-11-10", "2026-03-31", 73200, 73200, "fac", null],
        ["ctr_1067", "NCC/2026/001", "Occupational health", "Health checks, referrals and vaccinations for staff.", "professional_services", "contract", "draft", "Medivale Health Ltd", null, "2026-04-01", "2029-03-31", 330000, 0, "corp", null],
    ];
    const contracts = rows.map(r => ({
        id: r[0], reference: r[1], title: r[2], category: r[4], type: r[5], status: r[6], supplierName: r[7],
        startDate: r[9], endDate: r[10], description: r[3], supplierCompanyNumber: r[8],
        maximumValue: r[11], orderedValue: r[12], contractManager: managers[r[13]], extensionOption: r[14],
    }));
    return {
        searchContracts({ query, type, status }) {
            const words = query.toLowerCase().split(/[\s,]+/).filter(w => w !== "");
            const found = contracts.filter(c => {
                const text = (c.title + " " + c.description + " " + c.category + " " + c.supplierName).toLowerCase();
                return (!type || c.type === type) && (!status || c.status === status) && words.every(w => text.indexOf(w) >= 0);
            });
            found.sort((a, b) => a.startDate < b.startDate ? 1 : a.startDate > b.startDate ? -1 : 0);
            return {
                contracts: found.slice(0, 20).map(c => ({
                    id: c.id, reference: c.reference, title: c.title, category: c.category, type: c.type, status: c.status,
                    supplierName: c.supplierName, startDate: c.startDate, endDate: c.endDate,
                })),
            };
        },
        getContract({ id }) {
            const contract = contracts.find(c => c.id === id);
            if (!contract) throw new Error("No contract with id " + id);
            return contract;
        },
    };
}
