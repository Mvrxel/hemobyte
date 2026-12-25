(now) => {
    const doc = (id, type, title, holder, numberEnding, issuedBy, issuedOn, expiresOn, replacedBy, scanCount) =>
        ({ id, type, title, holder, numberEnding, issuedBy, issuedOn, expiresOn, replacedBy, scanCount });
    const documents = [
        doc("doc_1101", "birth certificate", "Birth certificate Arun", "Arun Collins", "0482", "Reading Register Office", "2014-08-21", null, null, 1),
        doc("doc_1102", "passport", "Arun passport", "Arun Collins", "7716", "HM Passport Office", "2022-03-09", "2027-03-09", null, 2),
        doc("doc_1103", "passport", "Arun first passport", "Arun Collins", "2290", "HM Passport Office", "2016-11-02", "2021-11-02", "doc_1102", 1),
        doc("doc_1104", "birth certificate", "Birth certificate Leela", "Leela Collins", "9137", "Reading Register Office", "2017-10-05", null, null, 1),
        doc("doc_1105", "passport", "Leela passport (old)", "Leela Collins", "5508", "HM Passport Office", "2018-01-30", "2023-01-30", "doc_1106", 1),
        doc("doc_1106", "passport", "Leela passport", "Leela Collins", "6043", "HM Passport Office", "2023-01-25", "2028-01-25", null, 2),
        doc("doc_1107", "birth certificate", "Birth certificate Maya", "Maya Collins", "3375", "Reading Register Office", "2011-06-14", null, null, 1),
        doc("doc_1108", "passport", "Maya passport", "Maya Collins", "8851", "HM Passport Office", "2022-09-30", "2027-09-30", null, 2),
        doc("doc_1109", "driving licence", "Priya driving licence", "Priya Collins", "9PC2", "DVLA", "2019-02-11", "2029-02-10", null, 2),
        doc("doc_1110", "passport", "Priya passport (maiden name)", "Priya Collins", "1174", "HM Passport Office", "2011-04-30", "2021-04-30", "doc_1111", 1),
        doc("doc_1111", "passport", "Priya passport", "Priya Collins", "4429", "HM Passport Office", "2021-04-17", "2031-04-17", null, 2),
        doc("doc_1112", "health card", "Priya GHIC card", "Priya Collins", "6650", "NHS Business Services Authority", "2022-05-03", "2027-05-02", null, 2),
        doc("doc_1113", "passport", "Mum's passport", "Sudha Nair", "3902", "HM Passport Office", "2016-10-19", "2026-10-19", null, 1),
        doc("doc_1114", "other", "Mum's power of attorney", "Sudha Nair", null, "Office of the Public Guardian", "2024-07-08", null, null, 12),
        doc("doc_1115", "driving licence", "Tom driving licence", "Tom Collins", "9TC7", "DVLA", "2020-08-24", "2030-08-23", null, 2),
        doc("doc_1116", "passport", "Tom passport", "Tom Collins", "5067", "HM Passport Office", "2017-08-02", "2027-08-02", null, 2),
        doc("doc_1117", "health card", "Tom GHIC card", "Tom Collins", "6651", "NHS Business Services Authority", "2022-05-03", "2027-05-02", null, 2),
        doc("doc_1118", "insurance", "Home and contents policy", null, "88H1", "Aviva", "2026-04-01", "2027-03-31", null, 9),
        doc("doc_1119", "insurance", "Annual travel insurance", null, "20T6", "Staysure", "2026-06-15", "2027-06-14", null, 7),
        doc("doc_1120", "other", "Car V5C logbook", null, "7YKD", "DVLA", "2023-09-12", null, null, 4)
    ];

    return {
        listDocuments({ type, holder } = {}) {
            return { documents: documents.filter(d => (!type || d.type === type) && (!holder || d.holder === holder)) };
        }
    };
}
