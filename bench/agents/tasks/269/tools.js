(now) => {
    const documents = [
        ["doc_8841", "Mutual NDA, Tessaro version", "NDA_Veldkamp_Tessaro_rev.docx", "nda", "received", "current", "Tessaro S.p.A.", "2026-07-21T15:32:00Z", "Femke Dijkstra"],
        ["doc_8836", "Company profile Tessaro", "Tessaro_profile_2026.pdf", "other", "received", "current", "Tessaro S.p.A.", "2026-07-14T09:05:00Z", "Ruben Haas"],
        ["doc_8790", "Mutual NDA, signed", "NDA_Orbis_Metrology_signed.pdf", "nda", "signed", "current", "Orbis Metrology Ltd", "2026-06-03T12:48:00Z", "Femke Dijkstra"],
        ["doc_8771", "Calibration services agreement", "Lindholm_services_signed.pdf", "services", "signed", "current", "Lindholm Kalibrering AB", "2026-05-19T08:20:00Z", "Femke Dijkstra"],
        ["doc_8702", "Mutual NDA, standard text 2026", "Veldkamp_NDA_mutual_2026.docx", "nda", "template", "current", null, "2026-01-12T10:00:00Z", "Femke Dijkstra"],
        ["doc_8703", "General purchase conditions 2026", "Veldkamp_GPC_2026.docx", "purchase", "template", "current", null, "2026-01-12T10:04:00Z", "Femke Dijkstra"],
        ["doc_8655", "Software licence, measurement suite", "Quantrace_licence.pdf", "licence", "signed", "current", "Quantrace Software GmbH", "2025-11-27T14:11:00Z", "Ruben Haas"],
        ["doc_8110", "Mutual NDA, standard text 2023", "Veldkamp_NDA_mutual_2023.docx", "nda", "template", "superseded", null, "2023-02-06T09:30:00Z", "Femke Dijkstra"],
        ["doc_8034", "Service agreement, standard text", "Veldkamp_services_2022.docx", "services", "template", "current", null, "2022-10-17T13:25:00Z", "Femke Dijkstra"],
    ].map(r => ({ id: r[0], title: r[1], fileName: r[2], category: r[3], origin: r[4], status: r[5], counterparty: r[6], uploadedAt: r[7], uploadedBy: r[8] }));
    const texts = {
        doc_8702: `MUTUAL NON-DISCLOSURE AGREEMENT
between Veldkamp Instruments B.V., Eindhoven, the Netherlands,
and [name and address of the other party]

1. Purpose
The parties want to discuss a possible cooperation in the field of optical measuring
equipment and will share confidential information with each other for that purpose only.

2. Confidential information
Confidential information means all technical, commercial and financial information that one
party gives to the other, in any form, whether or not it is marked as confidential.

3. Obligations of the receiving party
The receiving party keeps the information secret, uses it only for the purpose of this
agreement and protects it with at least the same care as its own confidential information.

4. Permitted disclosure
The receiving party may share the information with employees and professional advisers who
need it for the purpose of this agreement and who are bound by a duty of confidentiality.

5. Exceptions
The obligations do not apply to information that is public, that the receiving party already
had, or that it must disclose by law or by order of a court.

6. Term
This agreement runs for two years from the date of the last signature. The duty of
confidentiality continues for five years after the end of the agreement.

7. Return of information
At the request of the disclosing party, the receiving party returns or destroys all
confidential information within 30 days and confirms this in writing.

8. No licence
Nothing in this agreement gives a party any right to the patents, trademarks or know-how of
the other party.

9. Liability
A party that breaches this agreement compensates the other party for the damage that results
from the breach.

10. Governing law and disputes
This agreement is governed by the law of the Netherlands. The court of Oost-Brabant has
exclusive jurisdiction.

11. General
Changes to this agreement are valid only if both parties agree to them in writing.
`,
        doc_8841: `MUTUAL NON-DISCLOSURE AGREEMENT
between Veldkamp Instruments B.V., Eindhoven, the Netherlands,
and Tessaro S.p.A., Via Mecenate 84, Milan, Italy

1. Purpose
The parties want to discuss a possible cooperation in the field of
optical measuring equipment and will share confidential information with
each other for that purpose only.

2. Confidential information
Confidential information means all technical, commercial and financial
information that one party gives to the other in writing and that is
clearly marked as confidential.

3. Obligations of the receiving party
The receiving party keeps the information secret, uses it only for the
purpose of this agreement and protects it with at least the same care as
its own confidential  information.

4. Permitted disclosure
The receiving party may share the information with employees and
professional advisers who need it for the purpose of this agreement and
who are bound by a duty of confidentiality.

5. Exceptions
The obligations do not apply to information that is public, that the
receiving party already had, or that it must disclose by law or by order
of a court.

6. Non-solicitation
During the term of this agreement and for one year after it, neither party
will hire employees of the other party who took part in the discussions.

7. Term
This agreement runs for two years from the date of the last signature.
The duty of confidentiality continues for two years after the end of the
agreement.

8. No licence
Nothing in this agreement gives a party any right to the patents,
trademarks or know-how of the other party.

9. Liability
A party that breaches this agreement compensates the other party for the
damage that results from the breach, up to a maximum of EUR 50,000 in
total. Indirect damage and loss of profit are excluded.

10. Governing law and disputes
This agreement is governed by the law of Italy. The court of Milan has
exclusive jurisdiction.

11. General
Changes to this agreement are valid only if both parties agree to them in
writing.
`,
        doc_8110: `MUTUAL NON-DISCLOSURE AGREEMENT
between Veldkamp Instruments B.V., Eindhoven, the Netherlands,
and [name and address of the other party]

1. Purpose
The parties want to discuss a possible cooperation and will share confidential information
with each other for that purpose only.

2. Confidential information
Confidential information means all information that one party gives to the other and that is
marked as confidential.

3. Obligations of the receiving party
The receiving party keeps the information secret and uses it only for the purpose of this
agreement.

4. Term
This agreement runs for three years from the date of the last signature.

5. Governing law
This agreement is governed by the law of the Netherlands.
`,
        doc_8790: `MUTUAL NON-DISCLOSURE AGREEMENT
between Veldkamp Instruments B.V., Eindhoven, the Netherlands,
and Orbis Metrology Ltd, 12 Tanner Row, York, United Kingdom

1. Purpose
The parties want to discuss a possible cooperation in the field of optical measuring
equipment and will share confidential information with each other for that purpose only.

2. Term
This agreement runs for two years from the date of the last signature.
`,
        doc_8836: "Tessaro S.p.A.\nPrecision optics since 1968\n\nTessaro makes lenses and prisms for industrial cameras.\nThe company has 340 employees in Milan and Brescia.\n",
        doc_8771: "SERVICE AGREEMENT\nbetween Veldkamp Instruments B.V. and Lindholm Kalibrering AB\n\n1. Services\nLindholm calibrates reference instruments twice a year.\n\n2. Price\nThe price is EUR 18,400 a year without VAT.\n",
        doc_8703: "GENERAL PURCHASE CONDITIONS\nof Veldkamp Instruments B.V.\n\n1. Orders\nOnly written orders are binding.\n\n2. Delivery\nDelivery takes place at the Eindhoven warehouse.\n\n3. Payment\nInvoices are paid within 45 days.\n",
        doc_8655: "SOFTWARE LICENCE\nbetween Quantrace Software GmbH and Veldkamp Instruments B.V.\n\n1. Licence\nVeldkamp may use the software at 60 workplaces.\n\n2. Term\nThe licence runs until 30 November 2028.\n",
        doc_8034: "SERVICE AGREEMENT\nbetween Veldkamp Instruments B.V. and [name and address of the other party]\n\n1. Services\nThe services are described in the annex.\n\n2. Payment\nInvoices are paid within 45 days.\n",
    };
    const pages = { doc_8702: 2, doc_8841: 3, doc_8836: 12, doc_8790: 2, doc_8771: 9, doc_8703: 4, doc_8655: 14, doc_8110: 1, doc_8034: 6 };
    return {
        listDocuments({ category, origin, status, counterparty } = {}) {
            const found = documents.filter(d => (!category || d.category === category) && (!origin || d.origin === origin) && (!status || d.status === status) &&
                (!counterparty || d.counterparty !== null && d.counterparty.toLowerCase().indexOf(counterparty.toLowerCase()) >= 0));
            found.sort((a, b) => a.uploadedAt < b.uploadedAt ? 1 : -1);
            return { documents: found };
        },
        getDocumentText({ documentId }) {
            if (!texts[documentId]) throw new Error("No document with id " + documentId);
            return { documentId, pageCount: pages[documentId], text: texts[documentId] };
        },
    };
}
