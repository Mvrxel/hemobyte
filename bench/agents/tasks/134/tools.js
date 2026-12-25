(now) => {
    const row = (id, name, service, supplierSince, endedOn, handlesPatientData, processingAgreement, agreementSignedOn, contactName, contactEmail, dataLocation) =>
        ({ id, name, service, supplierSince, endedOn, handlesPatientData, processingAgreement, agreementSignedOn, contactName, contactEmail, dataLocation });
    const suppliers = [
        row("sup-018", "Agenda Vitaal", "Online appointment booking", "2021-03-15", null, true, "signed", "2021-03-09", "Sanne Bakker", "s.bakker@agendavitaal.example", "NL"),
        row("sup-033", "Belrecht Telefoonservice", "Answers the phone during lunch and holidays", "2025-06-01", null, true, "sent", null, "Wouter Smeets", "wouter@belrecht.example", null),
        row("sup-007", "Boekhouding Van Rijn", "Bookkeeping and payroll", "2018-01-01", null, false, "signed", "2018-05-22", "Marijke van Rijn", "marijke@vanrijnboek.example", "NL"),
        row("sup-029", "Brouwer Schoonmaak", "Cleaning", "2023-09-01", null, false, "none", null, "Theo Brouwer", "info@brouwerschoonmaak.example", null),
        row("sup-012", "Cloudkluis", "Online backup of the practice server", "2020-02-10", null, true, "signed", "2020-02-07", null, "support@cloudkluis.example", "DE"),
        row("sup-010", "Fysiodossier", "Electronic patient records", "2019-06-01", null, true, "signed", "2019-05-28", "Karim El Idrissi", "k.elidrissi@fysiodossier.example", "NL"),
        row("sup-035", "Fysiofilm", "Exercise videos with a personal login for each patient", "2026-01-12", null, true, "none", null, "Daan Verhulst", null, "IE"),
        row("sup-004", "Fysioline", "Treatment tables and equipment", "2016-04-18", null, false, "none", null, "Ria Postma", "verkoop@fysioline.example", null),
        row("sup-021", "Groenrijk Kantoorplanten", "Plants in the waiting room", "2021-11-01", "2024-10-31", false, "none", null, null, "service@groenrijkplanten.example", null),
        row("sup-009", "Helder Declareren", "Billing to health insurers", "2018-10-01", null, true, "signed", "2023-02-14", "Joost Hendriks", "joost.hendriks@helderdeclareren.example", "NL"),
        row("sup-015", "Koffie Centraal", "Coffee machine", "2020-08-03", null, false, "none", null, null, "klantenservice@koffiecentraal.example", null),
        row("sup-024", "Mailduif", "Newsletter to patients", "2022-03-01", "2025-08-31", true, "none", null, "Lotte Prins", "lotte@mailduif.example", "US"),
        row("sup-019", "Netwerk Noord", "Maintenance of computers and network", "2021-05-20", null, true, "signed", "2021-05-20", "Bas Dijkstra", "bas@netwerknoord.example", "NL"),
        row("sup-026", "Papierwolf Archiefvernietiging", "Collects and shreds old patient files", "2022-11-07", null, true, "none", null, null, "info@papierwolf.example", null),
        row("sup-031", "Pinpunt", "Card terminal at reception", "2024-05-13", null, false, "none", null, null, "help@pinpunt.example", "NL"),
        row("sup-028", "Tevreden Meting", "Patient satisfaction survey", "2023-04-03", null, true, "signed", "2023-04-17", "Anouk de Wit", "anouk@tevredenmeting.example", "NL"),
        row("sup-002", "Wasserij De Linde", "Towels", "2015-09-01", null, false, "none", null, "Hans Linde", null, null),
        row("sup-023", "WebAtelier Utrecht", "Website, no contact form", "2022-01-17", null, false, "none", null, "Femke Jonker", "femke@webatelier.example", "NL"),
        row("sup-034", "ZorgMail Direct", "Secure email to family doctors", "2025-10-06", null, true, "sent", null, "Eline Kuipers", "e.kuipers@zorgmaildirect.example", "NL"),
    ];
    return {
        listSuppliers() {
            return { suppliers };
        },
    };
}
