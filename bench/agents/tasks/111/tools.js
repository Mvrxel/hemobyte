(now) => {
    const version1 = [
        ["R-001", "Scope", "The migration covers all case files opened on or after 1 January 2009.", "must"],
        ["R-002", "Scope", "Closed case files are migrated as read only records.", "must"],
        ["R-003", "Scope", "Each case file keeps its original file number.", "must"],
        ["R-009", "Quality", "The supplier checks every tenth case file by hand.", "could"],
    ];
    const version2 = [
        ["R-001", "Scope", "The migration covers all case files opened on or after 1 January 2009.", "must"],
        ["R-002", "Scope", "Closed case files are migrated as read only records.", "must"],
        ["R-003", "Scope", "Each case file keeps its original file number.", "must"],
        ["R-004", "Scope", "Paper attachments that were scanned are migrated together with the case file.", "must"],
        ["R-005", "Scope", "The supplier delivers a mapping of all source fields to target fields before the first test run.", "must"],
        ["R-006", "Quality", "At least 99.5 percent of the case files in a test run must be migrated without an error.", "must"],
        ["R-007", "Quality", "Every rejected record is listed in an error report with the reason.", "must"],
        ["R-008", "Quality", "The error report is available within 4 hours of the end of a run.", "should"],
        ["R-010", "Quality", "Dates of birth are checked against the population register.", "should"],
        ["R-011", "Quality", "Duplicate persons are marked but not merged.", "must"],
        ["R-012", "Security", "Data is encrypted during transfer and at rest.", "must"],
        ["R-013", "Security", "Only staff with a valid security clearance have access to the production data.", "must"],
        ["R-014", "Security", "All access to case files is logged, and the log is kept for five years.", "must"],
        ["R-015", "Security", "Test runs use anonymised data only.", "must"],
        ["R-016", "Operation", "The old system stays available for reading for 12 months after the migration.", "should"],
        ["R-017", "Operation", "The migration runs outside office hours, between 19:00 and 06:00.", "must"],
        ["R-018", "Operation", "A run can be stopped and continued without loss of data.", "must"],
        ["R-019", "Operation", "The supplier provides a fallback plan for each migration weekend.", "must"],
        ["R-020", "Training and support", "The supplier trains 40 key users before the first migration weekend.", "should"],
        ["R-021", "Training and support", "User guides are delivered in Dutch and French.", "must"],
        ["R-022", "Training and support", "A help desk is staffed on working days from 08:00 to 18:00 during the first four weeks.", "should"],
    ];
    const version3 = [
        ["R-001", "Scope", "The migration covers all case files opened on or after 1 January 2012.", "must"],
        ["R-002", "Scope", "Closed case files are migrated as read only records", "must"],
        ["R-003", "Scope", "Each case file keeps its original file number.", "must"],
        ["R-004", "Scope", "Paper attachments that were scanned are migrated together with the case file.", "must"],
        ["R-024", "Scope", "Case files under legal hold are migrated last.", "must"],
        ["R-005", "Scope", "The supplier delivers a mapping of all  source fields to target fields before the first test run.", "must"],
        ["R-006", "Quality", "At least 99.8 percent of the case files in a test run must be migrated without an error.", "must"],
        ["R-007", "Quality", "Every rejected record is listed in an error report with the reason.", "must"],
        ["R-008", "Quality", "The error report is available within 24 hours of the end of a run.", "should"],
        ["R-011", "Quality", "Duplicate persons are marked, but not merged.", "must"],
        ["R-025", "Quality", "The audit department receives read access to the error reports.", "should"],
        ["R-012", "Security", "Data is encrypted during transfer and at rest.", "must"],
        ["R-013", "Security", "Only Staff with a valid Security Clearance have access to the production data.", "must"],
        ["R-014", "Security", "All access to case files is logged, and the log is kept for two years.", "must"],
        ["R-015", "Security", "Test runs use anonymised data only.", "must"],
        ["R-016", "Operation", "The old system stays available for reading for 6 months after the migration.", "should"],
        ["R-017", "Operation", "The migration runs outside office hours, between 19:00 and 06:00.", "must"],
        ["R-018", "Operation", "A run can be stopped and continued without loss of data.", "must"],
        ["R-019", "Operation", "The supplier provides a fallback plan for each migration weekend.", "must"],
        ["R-023", "Operation", "The supplier reports progress every Friday by 12:00.", "should"],
        ["R-021", "Training and support", "User guides are delivered in Dutch, French and German.", "must"],
        ["R-022", "Training and support", "A help desk is staffed on working days from 08:00 to 18:00 during the first four weeks ", "should"],
    ];
    const versions = [
        { version: 1, status: "accepted", issuedBy: "Lien Verhaegen", issuedAt: "2025-11-06T13:20:00Z", rows: version1 },
        { version: 2, status: "accepted", issuedBy: "Lien Verhaegen", issuedAt: "2026-01-22T10:45:00Z", rows: version2 },
        { version: 3, status: "in_review", issuedBy: "Datavance Services", issuedAt: "2026-04-21T18:52:00Z", rows: version3 },
    ];
    const comments = [
        { id: "RC-501", version: 2, requirementId: "R-006", author: "Bart Claes", text: "Is this per run or over all runs?", createdAt: "2026-01-14T09:10:00Z", resolved: true },
        { id: "RC-507", version: 2, requirementId: "R-016", author: "Nathalie Dubois", text: "The complaints team needs the full 12 months.", createdAt: "2026-01-19T15:31:00Z", resolved: true },
        { id: "RC-522", version: 3, requirementId: null, author: "Bart Claes", text: "Received, will read it this week.", createdAt: "2026-04-22T07:05:00Z", resolved: false },
    ];
    const checkSpec = (specId) => {
        if (specId !== "SPEC-118") throw new Error("Specification not found: " + specId);
    };
    return {
        getSpecification({ specId, version = 3 }) {
            checkSpec(specId);
            const found = versions.filter(v => v.version === version)[0];
            if (!found) throw new Error("SPEC-118 has no version " + version);
            return {
                specId,
                title: "Case File Migration - Requirements",
                version: found.version,
                status: found.status,
                issuedBy: found.issuedBy,
                issuedAt: found.issuedAt,
                requirements: found.rows.map(([id, section, text, priority]) => ({ id, section, text, priority })),
            };
        },
        listReviewComments({ specId, version }) {
            checkSpec(specId);
            return { comments: comments.filter(c => !version || c.version === version) };
        },
    };
}
