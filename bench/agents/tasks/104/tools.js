(now) => {
    const wording = {
        "Parties": ["This lease is made between Harlow Street Properties LLC (the Landlord) and Juniper Clay Studio LLC (the Tenant)."],
        "Premises": ["The Landlord leases to the Tenant the ground floor shop at 118 Harlow Street, about 1,240 square feet, together with the rear storage room and two parking spaces behind the building."],
        "Term": ["The lease runs for three years, from October 1, 2026 to September 30, 2029."],
        "Rent": ["The Tenant pays $2,150 per month, due on the first day of each month. Rent received after the fifth day of the month carries a late fee of $50."],
        "Security Deposit": ["The Tenant pays a deposit of $4,300 before moving in. The Landlord returns it within 30 days after the lease ends, less the cost of damage beyond normal wear."],
        "Use of Premises": ["The Tenant uses the premises as a pottery studio and shop, including classes for up to twelve people.", "One electric kiln may be operated in the storage room."],
        "Utilities": ["The Tenant pays for electricity, gas and internet. Water and trash collection are included in the rent."],
        "Repairs": ["The Tenant keeps the inside of the premises in good order. The Landlord maintains the roof, the outside walls, the plumbing and the heating and cooling system."],
        "Insurance": ["The Tenant carries liability insurance of at least $1,000,000 per occurrence and names the Landlord as an additional insured. The Landlord insures the building."],
        "Alterations and Signs": ["The Tenant may paint and put up shelves without asking. Other alterations, and any sign on the outside of the building, need the Landlord's written consent, which will not be unreasonably withheld."],
        "Subletting": ["The Tenant may not sublet the premises or transfer this lease without the Landlord's written consent."],
        "Option to Renew": ["The Tenant may renew this lease once for another three years by telling the Landlord in writing at least 90 days before it ends. Rent for the new term may rise by no more than 5 percent."],
        "Notice and Termination": ["Either party may end this lease early by giving 60 days' written notice.", "If the Tenant fails to pay rent for 15 days after a written reminder, the Landlord may end the lease at once."],
        "Governing Law": ["This lease is governed by the laws of the State of Vermont."],
    };
    const firstDraft = {
        ...wording,
        "Rent": ["The Tenant pays $2,250 per month, due on the first day of each month. Rent received after the fifth day of the month carries a late fee of $75."],
        "Use of Premises": ["The Tenant uses the premises as a pottery studio and shop."],
    };
    const thirdDraft = {
        ...wording,
        "Rent": ["The Tenant pays $2,300 per month, due on the first day of each month. Rent received after the fifth day of the month carries a late fee of $50."],
        "Common Area Charges": ["The Tenant pays 18 percent of the cost of snow removal, landscaping and lighting of the common areas. The Landlord bills this amount every quarter."],
        "Repairs": ["The Tenant keeps the inside of the premises, the plumbing and the heating and cooling system in good order. The Landlord maintains the roof and the outside walls."],
        "Notice and Termination": ["Either party may end this lease early by giving 120 days' written notice.", "If the Tenant fails to pay rent for 15 days after a written reminder, the Landlord may end the lease at once."],
    };
    const wrap = (paragraph, width, afterSentence) => {
        const lines = [];
        let line = "";
        paragraph.split(" ").forEach(word => {
            if (line && line.length + word.length + 1 > width) {
                lines.push(line);
                line = "";
            }
            if (line) line += line.endsWith(".") ? afterSentence : " ";
            line += word;
        });
        lines.push(line);
        return lines.join("\n");
    };
    const write = (title, clauses, order, width, afterSentence) => title + "\n\n" + order
        .map((heading, i) => (i + 1) + ". " + heading + "\n" + clauses[heading].map(p => wrap(p, width, afterSentence)).join("\n\n"))
        .join("\n\n") + "\n";
    const order1 = ["Parties", "Premises", "Term", "Rent", "Security Deposit", "Use of Premises", "Utilities", "Repairs", "Insurance", "Alterations and Signs", "Subletting", "Notice and Termination", "Governing Law"];
    const order2 = ["Parties", "Premises", "Term", "Rent", "Security Deposit", "Use of Premises", "Utilities", "Repairs", "Insurance", "Alterations and Signs", "Subletting", "Option to Renew", "Notice and Termination", "Governing Law"];
    const order3 = ["Parties", "Premises", "Term", "Rent", "Security Deposit", "Use of Premises", "Utilities", "Common Area Charges", "Repairs", "Insurance", "Alterations and Signs", "Subletting", "Notice and Termination", "Governing Law"];

    const documents = [
        { id: "doc_a41", name: "Shop lease, 118 Harlow Street", kind: "premises_lease", sharedWith: "Harlow Street Properties", updatedAt: "2026-08-18T21:03:00Z", versionCount: 3 },
        { id: "doc_a37", name: "Consignment terms for guest potters", kind: "consignment", sharedWith: "Guest potters", updatedAt: "2026-06-30T16:12:00Z", versionCount: 1 },
        { id: "doc_a22", name: "Kiln rental", kind: "equipment_rental", sharedWith: "Green Mountain Kilns", updatedAt: "2026-02-11T15:40:00Z", versionCount: 1 },
    ];
    const versions = [
        { id: "ver_903", documentId: "doc_a41", number: 3, uploadedBy: "Walter Pruitt", uploadedAt: "2026-08-18T21:03:00Z", comment: "Updated rent as discussed. Everything else as before.", text: write("COMMERCIAL LEASE\nDraft of August 18, 2026", thirdDraft, order3, 110, "  ") },
        { id: "ver_871", documentId: "doc_a41", number: 2, uploadedBy: "Walter Pruitt", uploadedAt: "2026-07-21T18:47:00Z", comment: "With your changes on renewal and classes.", text: write("COMMERCIAL LEASE\nDraft of July 21, 2026", wording, order2, 72, " ") },
        { id: "ver_846", documentId: "doc_a41", number: 1, uploadedBy: "Walter Pruitt", uploadedAt: "2026-07-02T13:30:00Z", comment: null, text: write("COMMERCIAL LEASE\nDraft of July 2, 2026", firstDraft, order1, 72, " ") },
        { id: "ver_840", documentId: "doc_a37", number: 1, uploadedBy: "Nell Abernathy", uploadedAt: "2026-06-30T16:12:00Z", comment: null, text: "CONSIGNMENT TERMS\n\n1. Share\nThe potter receives 60 percent of the sale price.\n\n2. Payment\nWe pay on the tenth day of the month after the sale.\n\n3. Unsold Pieces\nPieces that have not sold after six months go back to the potter.\n" },
        { id: "ver_702", documentId: "doc_a22", number: 1, uploadedBy: "Green Mountain Kilns", uploadedAt: "2026-02-11T15:40:00Z", comment: "Signed copy", text: "KILN RENTAL\n\n1. Equipment\nOne electric front-loading kiln, 7 cubic feet.\n\n2. Fee\n$185 per month, billed on the first day of the month.\n\n3. Service\nThe owner services the kiln once a year at no charge.\n" },
    ];
    return {
        listDocuments({ kind } = {}) {
            return { documents: documents.filter(d => !kind || d.kind === kind) };
        },
        listVersions({ documentId }) {
            if (!documents.some(d => d.id === documentId)) throw new Error("No document with id " + documentId);
            return {
                versions: versions
                    .filter(v => v.documentId === documentId)
                    .map(({ id, documentId, number, uploadedBy, uploadedAt, comment }) => ({ id, documentId, number, uploadedBy, uploadedAt, comment })),
            };
        },
        getVersionText({ versionId }) {
            const found = versions.find(v => v.id === versionId);
            if (!found) throw new Error("No version with id " + versionId);
            return { versionId, text: found.text };
        },
    };
}
