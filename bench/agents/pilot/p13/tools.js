(now) => {
    const hosts = [
        ["h-101", "atlas", "A", "active", 64],
        ["h-102", "boreas", "A", "active", 64],
        ["h-103", "ceres", "A", "active", 128],
        ["h-104", "dione", "A", "active", 64],
        ["h-201", "europa", "B", "active", 128],
        ["h-202", "fenrir", "B", "active", 128],
        ["h-203", "ganymed", "B", "active", 64],
        ["h-204", "hyperion", "B", "retired", 32],
        ["h-301", "io", "C", "active", 128],
        ["h-302", "juno", "C", "active", 64],
        ["h-303", "kallisto", "C", "active", 64],
    ].map(([id, name, rack, status, memoryGb]) => ({
        id, name, rack, status, memoryGb, os: "Debian 12", kernel: rack === "B" ? "6.1.0-25" : "6.1.0-28",
    }));

    const services = [
        ["svc_api-gateway", "api-gateway", 1, "team_platform"],
        ["svc_catalog", "catalog", 1, "team_shop"],
        ["svc_checkout", "checkout", 1, "team_payments"],
        ["svc_feature-flags", "feature-flags", 2, "team_platform"],
        ["svc_image-resizer", "image-resizer", 3, "team_media"],
        ["svc_invoice-pdf", "invoice-pdf", 2, "team_finance"],
        ["svc_legacy-ftp", "legacy-ftp", 3, null],
        ["svc_mailer", "mailer", 2, "team_growth"],
        ["svc_payments-worker", "payments-worker", 1, "team_payments"],
        ["svc_recommendations", "recommendations", 3, "team_data"],
        ["svc_reporting", "reporting", 3, "team_data"],
        ["svc_scheduler", "scheduler", 2, "team_platform"],
        ["svc_search", "search", 2, "team_shop"],
        ["svc_session-cache", "session-cache", 1, "team_platform"],
    ].map(([id, name, tier, teamId]) => ({
        id, name, tier, teamId, repository: teamId ? "git.corp.example/" + name : null,
    }));

    const instances = [
        ["svc_api-gateway", "h-101", "running", "5.12.0", "2026-11-10T09:14:00Z"],
        ["svc_api-gateway", "h-201", "running", "5.12.0", "2026-11-10T09:16:00Z"],
        ["svc_api-gateway", "h-301", "running", "5.12.0", "2026-11-10T09:18:00Z"],
        ["svc_catalog", "h-101", "running", "2.40.1", "2026-11-12T13:02:00Z"],
        ["svc_catalog", "h-302", "running", "2.40.1", "2026-11-12T13:05:00Z"],
        ["svc_checkout", "h-102", "running", "8.3.2", "2026-11-16T10:31:00Z"],
        ["svc_checkout", "h-202", "running", "8.3.2", "2026-11-16T10:33:00Z"],
        ["svc_checkout", "h-302", "running", "8.3.2", "2026-11-16T10:35:00Z"],
        ["svc_feature-flags", "h-101", "running", "1.9.0", "2026-10-02T07:45:00Z"],
        ["svc_feature-flags", "h-303", "running", "1.9.0", "2026-10-02T07:46:00Z"],
        ["svc_image-resizer", "h-202", "running", "0.17.4", "2026-09-21T15:20:00Z"],
        ["svc_image-resizer", "h-202", "running", "0.17.4", "2026-09-21T15:20:30Z"],
        ["svc_invoice-pdf", "h-104", "failed", "3.0.8", "2026-11-03T06:12:00Z"],
        ["svc_invoice-pdf", "h-203", "running", "3.0.8", "2026-11-03T06:10:00Z"],
        ["svc_legacy-ftp", "h-202", "running", "1.0.2", "2025-04-17T11:00:00Z"],
        ["svc_mailer", "h-104", "running", "4.6.0", "2026-11-05T08:27:00Z"],
        ["svc_mailer", "h-203", "stopped", "4.5.3", "2026-08-19T08:02:00Z"],
        ["svc_payments-worker", "h-103", "stopped", "8.2.9", "2026-10-28T12:40:00Z"],
        ["svc_payments-worker", "h-201", "running", "8.3.2", "2026-11-16T10:40:00Z"],
        ["svc_payments-worker", "h-203", "running", "8.3.2", "2026-11-16T10:42:00Z"],
        ["svc_recommendations", "h-201", "running", "0.31.0", "2026-11-11T14:55:00Z"],
        ["svc_recommendations", "h-302", "running", "0.31.0", "2026-11-11T14:58:00Z"],
        ["svc_reporting", "h-201", "running", "2.2.5", "2026-10-14T05:30:00Z"],
        ["svc_scheduler", "h-203", "failed", "1.14.1", "2026-11-17T23:48:00Z"],
        ["svc_scheduler", "h-302", "running", "1.14.1", "2026-11-09T16:21:00Z"],
        ["svc_search", "h-203", "running", "6.0.3", "2026-11-13T09:09:00Z"],
        ["svc_search", "h-303", "running", "6.0.3", "2026-11-13T09:12:00Z"],
        ["svc_session-cache", "h-103", "running", "7.2.5", "2026-08-30T04:00:00Z"],
        ["svc_session-cache", "h-202", "running", "7.2.5", "2026-08-30T04:05:00Z"],
        ["svc_session-cache", "h-301", "running", "7.2.5", "2026-08-30T04:10:00Z"],
    ].map(([serviceId, hostId, state, version, startedAt], index) => ({
        id: "i-" + (7001 + index), serviceId, hostId, state, version, startedAt,
    }));

    const teamNames = {
        team_platform: "Platform",
        team_payments: "Payments",
        team_shop: "Shop",
        team_media: "Media",
        team_growth: "Growth",
        team_data: "Data",
        team_finance: "Finance Systems",
    };

    const shifts = [
        ["team_platform", "Priya Nair", "priya.nair@corp.example", "+44 20 7946 0112", "2026-11-16T08:00:00Z", "2026-11-23T08:00:00Z"],
        ["team_payments", "Tomás Herrera", "tomas.herrera@corp.example", "+34 910 555 014", "2026-11-18T08:00:00Z", "2026-11-18T20:00:00Z"],
        ["team_payments", "Ines Fournier", "ines.fournier@corp.example", "+33 1 99 00 45 12", "2026-11-18T20:00:00Z", "2026-11-19T08:00:00Z"],
        ["team_shop", "Daniel Okafor", "daniel.okafor@corp.example", "+44 20 7946 0187", "2026-11-16T09:00:00Z", "2026-11-23T09:00:00Z"],
        ["team_media", "Lotte Janssen", "lotte.janssen@corp.example", null, "2026-11-18T06:00:00Z", "2026-11-18T18:00:00Z"],
        ["team_media", "Ravi Menon", "ravi.menon@corp.example", "+44 20 7946 0165", "2026-11-18T18:00:00Z", "2026-11-19T06:00:00Z"],
        ["team_growth", "Grace Liu", "grace.liu@corp.example", "+44 20 7946 0134", "2026-11-16T09:00:00Z", "2026-11-23T09:00:00Z"],
        ["team_data", "Mikael Strand", "mikael.strand@corp.example", "+46 8 555 0129", "2026-11-18T07:00:00Z", "2026-11-18T17:00:00Z"],
        ["team_data", "Mikael Strand", "mikael.strand@corp.example", "+46 8 555 0129", "2026-11-19T07:00:00Z", "2026-11-19T17:00:00Z"],
        ["team_finance", "Carla Voss", "carla.voss@corp.example", "+49 30 5550 1420", "2026-11-17T16:00:00Z", "2026-11-18T16:00:00Z"],
        ["team_finance", "Hugo Almeida", "hugo.almeida@corp.example", "+351 21 555 0170", "2026-11-18T16:00:00Z", "2026-11-19T16:00:00Z"],
    ].map(([teamId, name, email, phone, from, until]) => ({
        teamId, person: { name, email, phone }, from, until,
    }));

    return {
        listHosts({ rack } = {}) {
            return { hosts: hosts.filter(h => !rack || h.rack === rack) };
        },
        listServices({ teamId } = {}) {
            return { services: services.filter(s => !teamId || s.teamId === teamId) };
        },
        listInstances({ hostId, serviceId } = {}) {
            return {
                instances: instances.filter(i => (!hostId || i.hostId === hostId) && (!serviceId || i.serviceId === serviceId)),
            };
        },
        getOnCall({ teamId, at }) {
            const teamName = teamNames[teamId];
            if (!teamName) throw new Error("Unknown team: " + teamId);
            if (!at) throw new Error("Missing value: at");
            const moment = at.slice(0, 19);
            const found = shifts.find(s => s.teamId === teamId && s.from.slice(0, 19) <= moment && moment < s.until.slice(0, 19));
            return {
                teamId,
                teamName,
                shift: found ? { person: found.person, from: found.from, until: found.until } : null,
            };
        },
    };
}
