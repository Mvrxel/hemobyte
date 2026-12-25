(now) => {
    const invoices = [];
    const add = (id, supplierId, supplierName, supplierInvoiceNumber, invoiceDate, dueDate, netAmount, vatAmount, grossAmount, status, purchaseOrderNumber, department, payment, hold) => {
        invoices.push({ id, supplierId, supplierName, supplierInvoiceNumber, invoiceDate, dueDate, grossAmount, currency: "GBP", status, netAmount, vatAmount, purchaseOrderNumber, department, payment, hold });
    };
    const paid = (paidOn, reference, method) => ({ paidOn, reference, method });

    add("inv_40388", "sup_204", "Fennimore Catering Ltd", "FC/3311", "2026-03-09", "2026-04-08", 1312.5, 262.5, 1575, "received", "PO-5601", "Civic Events", null, null);
    add("inv_40371", "sup_118", "Marsh & Tilley Roofing Ltd", "20902", "2026-03-05", "2026-04-04", 1180, 236, 1416, "approved", "PO-5588", "Property Services", null, null);
    add("inv_40365", "sup_077", "Calder Office Supplies", "INV-88120", "2026-03-04", "2026-04-03", 246.3, 49.26, 295.56, "approved", "PO-5593", "Revenues and Benefits", null, null);
    add("inv_40359", "sup_311", "Oakridge Tree Care", "1187", "2026-03-02", "2026-04-01", 2200, 440, 2640, "on_hold", null, "Parks and Open Spaces", null,
        { reason: "no_purchase_order", note: "No PO quoted. Asked Parks to raise one retrospectively.", placedOn: "2026-03-05", placedBy: "Joanne Pickering", waitingFor: "Samir Dhillon (Parks and Open Spaces)" });
    add("inv_40340", "sup_152", "Swiftclean Services (North) Ltd", "SC-20455", "2026-02-27", "2026-03-29", 6420, 1284, 7704, "approved", "PO-5402", "Property Services", null, null);
    add("inv_40327", "sup_260", "Penrose Highways Signs", "PHS 7716", "2026-02-24", "2026-03-26", 3875.4, 775.08, 4650.48, "on_hold", "PO-5540", "Highways", null,
        { reason: "goods_not_received", note: "Depot has 18 of 24 signs. Rest due week of 16 March.", placedOn: "2026-02-27", placedBy: "Joanne Pickering", waitingFor: "Colin Reay (Highways Depot)" });
    add("inv_40312", "sup_118", "Marsh & Tilley Roofing Ltd", "20871", "2026-02-16", "2026-03-18", 4050, 810, 4860, "on_hold", "PO-5519", "Property Services", null,
        { reason: "over_purchase_order", note: "Invoice is £850.00 net over the £3,200.00 left on PO-5519 (extra lead flashing at Westgate Library). Order has to be increased before we can release it.", placedOn: "2026-02-20", placedBy: "Joanne Pickering", waitingFor: "Dean Ashworth (Property Services)" });
    add("inv_40298", "sup_077", "Calder Office Supplies", "INV-87764", "2026-02-12", "2026-03-14", 512, 102.4, 614.4, "paid", "PO-5530", "Democratic Services", paid("2026-03-06", "BACS-260306-0147", "bacs"), null);
    add("inv_40281", "sup_118", "Marsh & Tilley Roofing Ltd", "20846", "2026-02-09", "2026-03-11", 2925, 585, 3510, "paid", "PO-5497", "Property Services", paid("2026-03-06", "BACS-260306-0152", "bacs"), null);
    add("inv_40266", "sup_204", "Fennimore Catering Ltd", "FC/3278", "2026-02-05", "2026-03-07", 890, 178, 1068, "paid", "PO-5511", "Civic Events", paid("2026-02-27", "BACS-260227-0098", "bacs"), null);
    add("inv_40240", "sup_198", "Brightwater Facilities Management", "BW-0093315", "2026-01-31", "2026-03-02", 14250, 2850, 17100, "paid", "PO-5310", "Leisure Centres", paid("2026-02-27", "BACS-260227-0103", "bacs"), null);
    add("inv_40233", "sup_152", "Swiftclean Services (North) Ltd", "SC-20391", "2026-01-30", "2026-03-01", 6420, 1284, 7704, "paid", "PO-5402", "Property Services", paid("2026-02-27", "BACS-260227-0110", "bacs"), null);
    add("inv_40209", "sup_118", "Marsh & Tilley Roofing Ltd", "20788", "2026-01-19", "2026-02-18", 7640, 1528, 9168, "paid", "PO-5438", "Schools Estate", paid("2026-02-13", "BACS-260213-0071", "bacs"), null);
    add("inv_40177", "sup_340", "Hadrian Locksmiths", "HL2609", "2026-01-12", "2026-02-11", 165, 33, 198, "cancelled", null, "Property Services", null, null);
    add("inv_40176", "sup_340", "Hadrian Locksmiths", "HL2608", "2026-01-12", "2026-02-11", 165, 33, 198, "paid", null, "Property Services", paid("2026-01-23", "FP-7730918", "faster_payment"), null);
    add("inv_40151", "sup_260", "Penrose Highways Signs", "PHS 7640", "2026-01-06", "2026-02-05", 1940, 388, 2328, "paid", "PO-5461", "Highways", paid("2026-01-30", "BACS-260130-0066", "bacs"), null);

    const summary = (i) => ({
        id: i.id, supplierId: i.supplierId, supplierName: i.supplierName, supplierInvoiceNumber: i.supplierInvoiceNumber,
        invoiceDate: i.invoiceDate, dueDate: i.dueDate, grossAmount: i.grossAmount, currency: i.currency, status: i.status,
    });

    return {
        searchInvoices({ query, status }) {
            const q = query.trim().toLowerCase();
            const found = invoices.filter(i =>
                (i.supplierName.toLowerCase().indexOf(q) >= 0 || i.supplierInvoiceNumber.toLowerCase().indexOf(q) >= 0) &&
                (!status || i.status === status));
            return { invoices: found.slice(0, 25).map(summary) };
        },
        getInvoice({ id }) {
            const found = invoices.find(i => i.id === id);
            if (!found) throw new Error("Invoice not found: " + id);
            return found;
        },
    };
}
