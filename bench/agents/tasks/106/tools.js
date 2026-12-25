(now) => {
    const packages = [
        { id: "pkg_0193", name: "@stlukas/auth-client", description: "Sign-in and session handling for all hospital applications", latestVersion: "4.12.1", ownerTeam: "Identity" },
        { id: "pkg_0207", name: "@stlukas/auth-client-mock", description: "Stand-in for auth-client in tests", latestVersion: "1.6.0", ownerTeam: "Identity" },
        { id: "pkg_0114", name: "@stlukas/ui-components", description: "Buttons, forms and tables in the house style", latestVersion: "9.3.0", ownerTeam: "Design System" },
        { id: "pkg_0288", name: "@stlukas/hl7-parser", description: null, latestVersion: "2.0.4", ownerTeam: "Integration" },
    ];
    const root = "dependencies.toml";
    // repository, manifest, version, team, archived, last commit
    const rows = [
        ["admission-desk", root, "4.12.1", "Patient Administration", false, "2026-12-09"],
        ["allergy-register", root, "4.10.0", "Clinical Records", false, "2026-11-27"],
        ["ambulance-board", root, "4.11.0", "Emergency", false, "2026-12-04"],
        ["bed-planner", root, "4.9.2", "Patient Administration", false, "2026-12-08"],
        ["birth-register", root, "4.10.3", "Clinical Records", false, "2026-10-19"],
        ["blood-bank", root, "4.12.0", "Laboratory", false, "2026-12-01"],
        ["cafeteria-menu", root, "3.7.5", "Facilities", true, "2023-05-16"],
        ["care-pathways", root, "4.12.1", "Clinical Records", false, "2026-12-10"],
        ["cleaning-rota", root, "4.2.0", "Facilities", false, "2026-03-02"],
        ["clinic-letters", "backend/" + root, "4.10.3", "Clinical Records", false, "2026-12-07"],
        ["clinic-letters", "frontend/" + root, "4.10.3", "Clinical Records", false, "2026-12-07"],
        ["consent-forms", root, "4.11.0", "Clinical Records", false, "2026-11-13"],
        ["diet-orders", root, "4.10.0", "Facilities", false, "2026-09-24"],
        ["discharge-summary", root, "4.12.1", "Clinical Records", false, "2026-12-11"],
        ["doctor-rota", root, "4.12.0", "Workforce", false, "2026-11-30"],
        ["emergency-triage", "tablet/" + root, "4.8.1", "Emergency", false, "2026-12-03"],
        ["emergency-triage", "web/" + root, "4.12.1", "Emergency", false, "2026-12-03"],
        ["endoscopy-booking", root, "4.10.1", "Outpatients", false, "2026-10-08"],
        ["equipment-loans", root, "4.12.0", "Facilities", false, "2026-11-18"],
        ["fax-gateway", root, "2.4.0", null, true, "2021-08-30"],
        ["fever-chart", root, "4.11.2", "Clinical Records", false, "2026-12-02"],
        ["gp-portal", "api/" + root, "4.9.0", "Outpatients", false, "2026-11-25"],
        ["gp-portal", "web/" + root, "4.9.0", "Outpatients", false, "2026-11-25"],
        ["guest-wifi", root, "4.10.0", "Infrastructure", false, "2026-06-11"],
        ["incident-reports", root, "4.11.0", "Quality", false, "2026-10-29"],
        ["infection-control", root, "4.12.1", "Quality", false, "2026-12-08"],
        ["interpreter-booking", root, "4.10.3", "Outpatients", false, "2026-08-21"],
        ["key-cards", root, "4.9.2", "Facilities", false, "2026-07-15"],
        ["lab-orders", root, "4.12.0", "Laboratory", false, "2026-12-10"],
        ["lab-results", root, "4.12.0", "Laboratory", false, "2026-12-09"],
        ["lab-results-archive", root, "3.11.0", "Laboratory", true, "2024-02-12"],
        ["lost-property", root, "4.10.0", null, false, "2026-02-17"],
        ["maternity-diary", root, "4.11.2", "Outpatients", false, "2026-11-06"],
        ["medication-round", root, "4.12.1", "Pharmacy", false, "2026-12-11"],
        ["mortuary-register", root, "4.10.1", "Patient Administration", false, "2026-05-28"],
        ["nurse-handover", root, "4.11.0", "Clinical Records", false, "2026-11-20"],
        ["oncology-board", root, "4.12.0", "Clinical Records", false, "2026-12-04"],
        ["operating-lists", root, "4.8.1", "Surgery", false, "2026-12-10"],
        ["parking-permits", root, "4.10.0", "Facilities", false, "2026-04-09"],
        ["patient-app", root, "4.12.1", "Outpatients", false, "2026-12-11"],
        ["patient-transport", root, "4.10.3", "Emergency", false, "2026-09-03"],
        ["pharmacy-stock", root, "4.12.0", "Pharmacy", false, "2026-12-07"],
        ["physio-exercises", root, "4.11.0", "Outpatients", false, "2026-10-22"],
        ["pre-op-checklist", root, "4.10.0", "Surgery", false, "2026-11-11"],
        ["private-invoices", root, "4.12.0", "Patient Administration", false, "2026-12-02"],
        ["radiology-viewer", root, "4.9.2", "Imaging", false, "2026-11-30"],
        ["referral-inbox", root, "4.11.2", "Outpatients", false, "2026-12-01"],
        ["research-consent", root, "4.10.1", "Clinical Records", false, "2026-07-30"],
        ["scan-booking", root, "4.10.3", "Imaging", false, "2026-10-14"],
        ["staff-directory", root, "4.12.1", "Workforce", false, "2026-12-08"],
        ["staff-surveys-2022", root, "3.7.5", "Workforce", true, "2022-12-19"],
        ["sterile-supplies", root, "4.7.0", "Surgery", false, "2026-01-22"],
        ["training-records", root, "4.11.0", "Workforce", false, "2026-11-04"],
        ["vaccination-list", root, "4.10.3", "Pharmacy", false, "2026-10-01"],
        ["visitor-passes", root, "4.12.0", "Facilities", false, "2026-11-24"],
        ["volunteer-rota", root, "4.0.6", "Workforce", true, "2024-09-05"],
        ["ward-display", root, "4.11.0", "Infrastructure", false, "2026-11-16"],
        ["wound-photos", root, "4.12.1", "Clinical Records", false, "2026-12-09"],
    ];
    const toDependent = (r, i) => ({
        repository: r[0],
        manifestPath: r[1],
        version: r[2],
        team: r[3],
        archived: r[4],
        lastCommitAt: r[5] + "T" + (8 + i % 9) + ":" + (10 + (i * 7) % 50) + ":00Z",
    });
    const pad = d => (d.lastCommitAt.length === 19 ? Object.assign({}, d, { lastCommitAt: d.lastCommitAt.replace("T", "T0") }) : d);
    const dependents = {
        pkg_0193: rows.map(toDependent).map(pad),
        pkg_0207: rows.filter((r, i) => i % 6 === 0).map(r => [r[0], r[1], "1.6.0", r[3], r[4], r[5]]).map(toDependent).map(pad),
        pkg_0114: rows.filter((r, i) => i % 2 === 0).map(r => [r[0], r[1], "9.1.0", r[3], r[4], r[5]]).map(toDependent).map(pad),
        pkg_0288: [],
    };
    return {
        searchPackages({ query }) {
            const q = query.toLowerCase();
            return { packages: packages.filter(p => (p.name + " " + (p.description || "")).toLowerCase().includes(q)) };
        },
        listDependents({ packageId, page = 1 }) {
            const all = dependents[packageId];
            if (!all) throw new Error("Package not found: " + packageId);
            return {
                dependents: all.slice((page - 1) * 25, page * 25),
                totalEntries: all.length,
                nextPage: page * 25 < all.length ? page + 1 : null,
            };
        },
    };
}
