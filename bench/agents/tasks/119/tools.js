(now) => {
    const suppliers = [
        ["SUP-101", "Perigee CRM Inc.", "United States", "legal@perigeecrm.example"],
        ["SUP-104", "Cloudharbor Ltd", "Ireland", "contracts@cloudharbor.example"],
        ["SUP-107", "Medivance Occupational Health", "Ireland", "office@medivance.example"],
        ["SUP-108", "Tally & Stone Software Ltd", "United Kingdom", "support@tallystone.example"],
        ["SUP-112", "Nimbus Archive GmbH", "Germany", "vertrag@nimbusarchive.example"],
        ["SUP-113", "Fieldnote Surveys", "Ireland", "hello@fieldnote.example"],
        ["SUP-117", "Oakline Telephony Ltd", "Ireland", null],
        ["SUP-120", "Arbeta Recruiting AB", "Sweden", "avtal@arbeta.example"],
        ["SUP-121", "Verity Screening Ltd", "United Kingdom", "compliance@verityscreening.example"],
        ["SUP-125", "Mosaic Learning", "Netherlands", "contracts@mosaiclearning.example"],
        ["SUP-126", "Quillon Translations", "Belgium", null],
        ["SUP-130", "Kerrigan Payroll Bureau", "Ireland", "gdpr@kerriganpayroll.example"],
        ["SUP-133", "Weatherglass Data", "Denmark", "sales@weatherglass.example"],
        ["SUP-136", "Lantern Building Access", "Ireland", "info@lanternaccess.example"],
        ["SUP-139", "Relay Mailworks", "France", "privacy@relaymailworks.example"],
        ["SUP-142", "Cobble Street Catering", "Ireland", "orders@cobblestreet.example"],
    ].map(r => ({ id: r[0], name: r[1], country: r[2], contactEmail: r[3] }));
    const people = [
        ["U0418", "Aoife Brennan", "Claims", "Head of Claims Operations"],
        ["U0522", "Conor Mulcahy", "Sales", "Broker Channel Manager"],
        ["U0537", "Siobhan Keane", "Human Resources", "HR Operations Manager"],
        ["U0611", "Piotr Zielinski", "IT", "Platform Lead"],
        ["U0640", "Grace Adeleke", "Marketing", "Customer Insight Manager"],
        ["U0702", "Eoin Farrelly", "Finance", "Financial Controller"],
        ["U0718", "Niamh Costello", "Sales", "CRM Manager"],
        ["U0733", "Mark Tuohy", "Facilities", "Facilities Manager"],
        ["U0759", "Lena Vogt", "Underwriting", "Pricing Actuary"],
        ["U0781", "Declan Roche", "Compliance", "Records Manager"],
    ].map(r => ({ id: r[0], name: r[1], email: r[1].toLowerCase().replace(" ", ".") + "@corribmutual.example", department: r[2], jobTitle: r[3] }));
    // id, name, purpose, lifecycle, personal data, supplier, owner, hosting country, live since
    const systems = [
        ["SYS-01", "Access Cards", "Door access for the Galway and Dublin offices", "live", "ordinary", "SUP-136", "U0733", "Ireland", "2019-03-04"],
        ["SYS-02", "ArchiveOne", "Long-term archive for closed policies", "live", "special", "SUP-112", "U0781", "Germany", "2018-11-19"],
        ["SYS-03", "Background Checks", "Screening of new employees", "live", "ordinary", "SUP-121", "U0537", "United Kingdom", "2024-02-12"],
        ["SYS-04", "Broker Portal", "Quotes and policies for brokers", "live", "ordinary", "SUP-104", "U0522", "Ireland", "2021-05-10"],
        ["SYS-05", "Call Recording", "Recording of customer calls", "live", "ordinary", "SUP-117", "U0418", "Ireland", "2020-01-27"],
        ["SYS-06", "Canteen Orders", "Lunch orders for meetings", "live", "none", "SUP-142", "U0733", "Ireland", "2022-08-15"],
        ["SYS-07", "Careers Site", "Job adverts and applications", "live", "ordinary", "SUP-120", null, "Sweden", "2022-10-03"],
        ["SYS-08", "Claims Core", "Handling of claims", "live", "special", null, "U0418", "Ireland", "2012-06-01"],
        ["SYS-09", "Claims Photo Upload", "Customers send photos of the damage", "live", "ordinary", "SUP-104", "U0418", "Ireland", "2023-09-18"],
        ["SYS-10", "Customer Satisfaction Survey", "Survey after each claim", "live", "ordinary", "SUP-113", "U0640", "Ireland", "2025-03-31"],
        ["SYS-11", "Data Warehouse", "Reports and statistics", "live", "ordinary", null, "U0611", "Ireland", "2016-04-11"],
        ["SYS-12", "Document Translation", "Translation of policy documents", "planned", "ordinary", "SUP-126", "U0781", "Belgium", null],
        ["SYS-13", "E-Learning", "Mandatory staff training", "live", "ordinary", "SUP-125", "U0537", "Netherlands", "2021-01-11"],
        ["SYS-14", "Flood Risk Maps", "Risk zones for home insurance", "live", "none", "SUP-133", "U0759", "Denmark", "2023-02-06"],
        ["SYS-15", "General Ledger", "Accounting", "live", "ordinary", "SUP-108", "U0702", "United Kingdom", "2017-01-02"],
        ["SYS-16", "Mailing List Manager", "Newsletters", "live", "ordinary", "SUP-139", "U0640", "France", "2024-06-17"],
        ["SYS-17", "Occupational Health Records", "Appointments and results of health checks", "live", "special", "SUP-107", "U0537", "Ireland", "2020-09-07"],
        ["SYS-18", "Payroll", "Monthly payroll", "live", "ordinary", "SUP-130", "U0537", "Ireland", "2015-01-01"],
        ["SYS-19", "Perigee CRM", "Customer contacts and sales", "live", "ordinary", "SUP-101", "U0718", "United States", "2020-04-06"],
        ["SYS-20", "Policy Administration", "Policies and premiums", "live", "ordinary", null, "U0611", "Ireland", "2011-10-03"],
        ["SYS-21", "Survey Tool (old)", "Earlier customer survey", "retired", "ordinary", "SUP-113", "U0640", "Ireland", "2019-05-20"],
        ["SYS-22", "Weather Alerts", "Storm warnings for claims planning", "live", "none", "SUP-133", "U0418", "Denmark", "2023-02-06"],
    ].map(r => ({ id: r[0], name: r[1], purpose: r[2], lifecycle: r[3], personalData: r[4], supplierId: r[5], ownerId: r[6], hostingCountry: r[7], liveSince: r[8] }));
    // supplier, type, title, signed on, valid until
    const agreements = [
        ["SUP-101", "msa", "Master Subscription Agreement", "2020-03-20", "2027-03-31"],
        ["SUP-101", "dpa", "Data Processing Addendum", "2020-03-20", "2026-03-31"],
        ["SUP-101", "order_form", "Order Form 2026", "2026-01-15", "2026-12-31"],
        ["SUP-104", "msa", "Hosting Agreement", "2021-04-12", null],
        ["SUP-104", "dpa", "Data Processing Agreement", null, null],
        ["SUP-104", "nda", "Mutual NDA", "2021-02-01", null],
        ["SUP-107", "msa", "Occupational Health Services", "2020-08-14", "2028-08-31"],
        ["SUP-107", "dpa", "Data Processing Agreement 2020", "2020-08-14", "2024-08-31"],
        ["SUP-107", "dpa", "Data Processing Agreement 2024", "2024-08-19", "2028-08-31"],
        ["SUP-108", "msa", "Software Licence and Support", "2016-11-30", null],
        ["SUP-108", "dpa", "GDPR Data Processing Agreement", "2018-05-22", null],
        ["SUP-112", "msa", "Archivvertrag / Archive Services", "2018-10-01", "2028-09-30"],
        ["SUP-112", "dpa", "Data Processing Agreement (Art. 28)", "2018-10-01", "2028-09-30"],
        ["SUP-113", "nda", "Mutual NDA", "2019-04-29", null],
        ["SUP-113", "order_form", "Survey Package, 24 months", "2025-03-10", "2027-03-09"],
        ["SUP-117", "msa", "Telephony Services", "2019-12-09", "2026-12-31"],
        ["SUP-117", "dpa", "Data Processing Agreement", "2019-12-09", "2026-12-31"],
        ["SUP-120", "msa", "Recruiting Platform Agreement", "2022-09-05", "2026-09-30"],
        ["SUP-120", "dpa", "Data Processing Agreement", "2022-09-05", "2025-12-31"],
        ["SUP-121", "msa", "Screening Services Terms", "2024-01-29", "2027-01-31"],
        ["SUP-125", "msa", "Learning Platform", "2020-12-01", null],
        ["SUP-125", "dpa", "Verwerkersovereenkomst / DPA", "2020-12-01", null],
        ["SUP-126", "nda", "NDA for pilot", "2026-04-14", null],
        ["SUP-130", "msa", "Payroll Services", "2014-11-17", null],
        ["SUP-130", "dpa", "Data Processing Agreement", "2018-05-18", null],
        ["SUP-133", "order_form", "Weather and Flood Data", "2025-12-08", "2026-12-31"],
        ["SUP-136", "msa", "Access System Maintenance", "2019-02-11", null],
        ["SUP-136", "dpa", "Data Processing Agreement", "2023-06-27", "2027-06-30"],
        ["SUP-139", "msa", "Terms of Service", "2024-06-03", null],
        ["SUP-139", "dpa", "Data Processing Agreement", "2024-06-03", null],
    ].map((r, i) => ({ id: "AGR-" + (2001 + i), supplierId: r[0], type: r[1], title: r[2], signedOn: r[3], validUntil: r[4] }));
    return {
        listSystems() {
            return { systems };
        },
        listSuppliers() {
            return { suppliers };
        },
        listAgreements({ supplierId }) {
            if (!suppliers.some(s => s.id === supplierId)) throw new Error("Unknown supplier: " + supplierId);
            return { agreements: agreements.filter(a => a.supplierId === supplierId) };
        },
        getPerson({ personId }) {
            const person = people.find(p => p.id === personId);
            if (!person) throw new Error("No person with id " + personId);
            return person;
        },
    };
}
