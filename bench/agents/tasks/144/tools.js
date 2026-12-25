(now) => {
    const joost = { name: "Joost Verhagen", address: "j.verhagen@sonavia.example" };
    const marloes = { name: "Marloes Dekker", address: "m.dekker@rijnlandmc.example" };
    const pieter = { name: "Pieter Hoekstra", address: "p.hoekstra@rijnlandmc.example" };
    const purchasing = { name: "Purchasing", address: "purchasing@rijnlandmc.example" };
    const logo = ["image001.png", 14210, true];
    const rows = [
        [joost, "2026-06-18T08:14:00Z", "Our ultrasound portfolio", "Good morning, as promised at the fair, here is our brochure with all ultrasound systems. Kind regards, Joost",
            [["Sonavia_ultrasound_brochure_2026.pdf", 8120400], logo]],
        [marloes, "2026-07-02T12:40:00Z", "Tender documents beds", "Hi all, the tender documents for the ward beds are final now. Marloes", [["Tender_beds_final.pdf", 940112]]],
        [joost, "2026-08-27T13:05:00Z", "Draft framework agreement ultrasound systems", "Dear all, here is the draft of the framework agreement for your legal department. Please send us your remarks by mid September. Kind regards, Joost",
            [["Framework_agreement_ultrasound_draft_v2.docx", 188416], logo]],
        [marloes, "2026-09-10T09:32:00Z", "RE: Draft framework agreement ultrasound systems", "Dear Joost, our remarks are in the document, mainly on liability and delivery times. Marloes",
            [["Framework_agreement_ultrasound_draft_v2_legal.docx", 197020]]],
        [joost, "2026-09-22T14:21:00Z", "RE: Draft framework agreement ultrasound systems", "Dear Marloes, we accept all changes. Version 3 is attached, this is the one to be signed. Kind regards, Joost",
            [["Framework_agreement_ultrasound_v3.docx", 191300], logo]],
        [joost, "2026-09-30T07:58:00Z", "Service contract patient monitors", "Good morning, please find attached the signed service contract for the patient monitors on wards 4 and 5. Joost",
            [["Service_contract_monitors_signed.pdf", 1204551], logo]],
        [joost, "2026-10-05T10:16:00Z", "Signature of the framework agreement", "Dear all, our director is travelling and back on Thursday. You will get the signed framework agreement for the ultrasound systems after that. Joost", [logo]],
        [{ name: "Medipack Orders", address: "orders@medipack.example" }, "2026-10-08T06:30:00Z", "Order confirmation 771204", "Thank you for your order. Delivery is planned for 12 October.", [["OC_771204.pdf", 88012]]],
        [joost, "2026-10-13T09:47:00Z", "Framework agreement ultrasound systems 2026-2030, signed", "Dear all, here is the framework agreement, signed by both sides. We look forward to working with you. Kind regards, Joost",
            [["FA-2026-118_ultrasound_signed.pdf", 2310877], logo]],
        [pieter, "2026-10-14T07:20:00Z", "FW: Framework agreement ultrasound systems 2026-2030, signed", "For the contract file please. Pieter",
            [["FA-2026-118_ultrasound_signed.pdf", 2310877]]],
        [{ name: "Finance Desk", address: "finance@rijnlandmc.example" }, "2026-10-20T11:11:00Z", "Purchase orders without a contract number", "Hello, 14 purchase orders have no contract number. Can you complete them this week?", [["PO_without_contract.xlsx", 23110]]],
        [joost, "2026-11-09T15:02:00Z", "Price list 2027", "Dear all, as laid down in the signed framework agreement, here are the ultrasound prices for 2027. Kind regards, Joost",
            [["Price_list_ultrasound_2027.xlsx", 45210], logo]],
        [{ name: "Anouk Smeets", address: "a.smeets@rijnlandmc.example" }, "2026-11-12T10:45:00Z", "Second probe for radiology", "Hi, can we order a second probe under the new ultrasound agreement? Anouk", []],
        [joost, "2026-11-17T08:33:00Z", "Delivery first two systems", "Good morning, the first two ultrasound systems arrive on 24 November between 8 and 10. Joost", [logo]],
        [{ name: "Internal Audit", address: "audit@rijnlandmc.example" }, "2026-12-01T13:25:00Z", "Sample of contracts 2026", "Dear colleagues, for our sample we need the signed copy and the date of receipt of the ultrasound framework agreement. Thank you.", [["Audit_sample_2026.xlsx", 19800]]],
        [marloes, "2026-12-02T07:50:00Z", "Holiday cover", "I am off from 21 December to 3 January, Pieter covers for me. Marloes", []],
    ];
    const types = { pdf: "application/pdf", png: "image/png", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
    const mails = rows.map(([from, sentAt, subject, bodyText, files], i) => ({
        id: "msg-" + (90417 + i * 211),
        from,
        to: from === marloes && subject.indexOf("RE:") === 0 ? [joost, purchasing] : [purchasing],
        subject,
        snippet: bodyText.slice(0, 100),
        sentAt,
        hasAttachments: files.some(f => !f[2]),
        isFlagged: i === 14,
        bodyText,
        attachments: files.map(([fileName, sizeBytes, isInline = false], k) => ({
            id: "att-" + (i + 1) + "-" + (k + 1), fileName, contentType: types[fileName.slice(fileName.lastIndexOf(".") + 1)], sizeBytes, isInline,
        })),
    })).reverse();

    return {
        searchMail({ query = "", from = "", after, before, limit = 25 } = {}) {
            const words = query.toLowerCase().split(/\s+/).filter(w => w);
            return mails.filter(m => {
                const text = [m.subject, m.bodyText, ...m.attachments.map(a => a.fileName)].join(" ").toLowerCase();
                const sender = (m.from.name + " " + m.from.address).toLowerCase();
                return words.every(w => text.indexOf(w) >= 0) && sender.indexOf(from.toLowerCase()) >= 0
                    && (!after || m.sentAt >= after) && (!before || m.sentAt < before);
            }).slice(0, Math.min(limit, 100)).map(({ bodyText, attachments, ...summary }) => summary);
        },
        getMail({ id }) {
            const mail = mails.filter(m => m.id === id)[0];
            if (!mail) throw new Error("Mail not found: " + id);
            return mail;
        },
    };
}
