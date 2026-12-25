(now) => {
    const agencies = [
        { id: "AG-009", name: "Brightwell Search", contactName: "Oliver Tennant", contactEmail: "oliver.tennant@brightwell.example", contractUntil: "2027-03-31" },
        { id: "AG-014", name: "Harlan Reid", contactName: "Claire Donnelly", contactEmail: "accounts@harlanreid.example", contractUntil: "2026-12-31" },
        { id: "AG-021", name: "Northgate Interim", contactName: "Sunita Rao", contactEmail: "s.rao@northgate-interim.example", contractUntil: null },
    ];
    const rows = [
        ["E-20858", "Rebecca Lyle", "Library Assistant", "Libraries", 26400, "2026-06-15", null, "careers_page", null],
        ["E-20863", "Colin Bateman", "Finance Business Partner", "Finance", 57800, "2026-06-22", null, "agency", "AG-014"],
        ["E-20869", "Jade Thornton", "Housing Officer", "Housing", 34100, "2026-07-01", null, "careers_page", null],
        ["E-20871", "Priya Nair", "Procurement Manager", "Finance", 64500, "2026-07-06", null, "agency", "AG-014"],
        ["E-20874", "Tom Whitlock", "Payroll Analyst", "Human Resources", 38200, "2026-07-13", "2026-08-28", "agency", "AG-014"],
        ["E-20877", "Ewan McKay", "Highways Inspector", "Highways", 36900, "2026-07-13", null, "agency", "AG-009"],
        ["E-20883", "Sadia Malik", "Social Worker", "Adult Services", 42600, "2026-07-20", null, "careers_page", null],
        ["E-20890", "Aisha Rahman", "HR Adviser", "Human Resources", 41750, "2026-08-03", null, "agency", "AG-014"],
        ["E-20894", "Lewis Grant", "Planning Officer", "Planning", 39800, "2026-08-10", "2026-09-25", "careers_page", null],
        ["E-20902", "Gareth Pugh", "Estates Surveyor", "Property", 52400, "2026-08-17", null, "agency", "AG-014"],
        ["E-20908", "Martin Keane", "IT Service Analyst", "Digital", 44000, "2026-08-24", null, "employee_referral", null],
        ["E-20911", "Holly Spencer", "Policy Officer", "Chief Executive's Office", 40500, "2026-09-01", null, "internal_move", null],
        ["E-20915", "Lucy Ferreira", "Head of Internal Audit", "Finance", 78000, "2026-09-07", null, "agency", "AG-014"],
        ["E-20918", "Mark Appleby", "Fleet Manager", "Highways", 51200, "2026-09-14", null, "agency", "AG-009"],
        ["E-20921", "Daniel Osei", "Business Analyst", "Digital", 47300, "2026-09-21", null, "agency", "AG-014"],
        ["E-20925", "Fiona Baird", "Customer Services Adviser", "Customer Services", 27900, "2026-09-28", null, "careers_page", null],
        ["E-20931", "Rahul Desai", "Solicitor", "Legal", 58900, "2026-10-05", null, "agency", "AG-014"],
        ["E-20934", "Karen Holt", "Democratic Services Officer", "Legal", 35600, "2026-10-12", null, "careers_page", null],
    ];
    const hires = rows.map(([employeeId, fullName, jobTitle, department, annualSalary, startedOn, leftOn, channel, agencyId]) =>
        ({ employeeId, fullName, jobTitle, department, annualSalary, startedOn, leftOn, channel, agencyId }));
    const line = (position, employeeId, description, netAmount) => ({ position, employeeId, description, netAmount });
    const invoices = [
        {
            number: "HR-2026-0251", agencyId: "AG-014", issuedOn: "2026-07-03", dueOn: "2026-08-02", status: "paid",
            lines: [line(1, "E-20863", "Placement fee C. Bateman, Finance Business Partner", 10404)],
            netTotal: 10404, vatAmount: 2080.8, grossTotal: 12484.8,
        },
        {
            number: "HR-2026-0387", agencyId: "AG-014", issuedOn: "2026-10-12", dueOn: "2026-11-11", status: "received",
            lines: [
                line(1, "E-20871", "Placement fee P. Nair, Procurement Manager", 14190),
                line(2, "E-20874", "Placement fee T. Whitlock, Payroll Analyst", 6876),
                line(3, "E-20890", "Placement fee A. Rahman, HR Adviser", 7515),
                line(4, "E-20902", "Placement fee G. Pugh, Estates Surveyor", 11528),
                line(5, "E-20908", "Placement fee M. Keane, IT Service Analyst", 7920),
                line(6, "E-20915", "Placement fee L. Ferreira, Head of Internal Audit", 17160),
                line(7, "E-20921", "Placement fee D. Osei, Business Analyst", 8514),
            ],
            netTotal: 73703, vatAmount: 14740.6, grossTotal: 88443.6,
        },
        {
            number: "BW-11873", agencyId: "AG-009", issuedOn: "2026-10-02", dueOn: "2026-11-01", status: "approved",
            lines: [
                line(1, "E-20877", "E. McKay, Highways Inspector", 5904),
                line(2, "E-20918", "M. Appleby, Fleet Manager", 8192),
            ],
            netTotal: 14096, vatAmount: 2819.2, grossTotal: 16915.2,
        },
    ];
    return {
        listAgencies() {
            return { agencies };
        },
        getInvoice({ invoiceNumber }) {
            const invoice = invoices.find(i => i.number === invoiceNumber);
            if (!invoice) throw new Error("Invoice not found: " + invoiceNumber);
            return invoice;
        },
        listHires({ startedFrom, startedTo }) {
            return { hires: hires.filter(h => h.startedOn >= startedFrom && h.startedOn <= startedTo) };
        },
    };
}
