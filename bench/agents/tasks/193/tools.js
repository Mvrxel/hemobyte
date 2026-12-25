(now) => {
    const people = [
        { id: "mem_01", name: "Petra Sandell", email: "petra@sandell-studio.se", jobTitle: "Founder", lastSeenAt: "2026-08-31T07:42:00Z" },
        { id: "mem_02", name: "Aylin Demir", email: "aylin@sandell-studio.se", jobTitle: "Developer", lastSeenAt: "2026-08-31T07:15:00Z" },
        { id: "mem_03", name: "Jonas Thiele", email: "jonas@sandell-studio.se", jobTitle: "System administrator", lastSeenAt: "2026-08-28T14:55:00Z" },
        { id: "mem_04", name: "Marc Oduya", email: "marc@sandell-studio.se", jobTitle: "Designer", lastSeenAt: "2026-08-28T15:20:00Z" },
        { id: "mem_05", name: "Sofia Brandl", email: "sofia@sandell-studio.se", jobTitle: "Project manager", lastSeenAt: "2026-08-30T18:03:00Z" },
        { id: "mem_06", name: "Tom Reiter", email: "tom.reiter@freelance.example", jobTitle: null, lastSeenAt: null }
    ];
    const P = "mem_01", A = "mem_02", J = "mem_03", M = "mem_04", S = "mem_05", T = "mem_06";
    const rows = [
        ["web-prod-1", "server", [[P, "owner"], [J, "admin"], [A, "member"]]],
        ["web-prod-2", "server", [[J, "owner"], [P, "admin"], [A, "member"]]],
        ["db-prod", "server", [[P, "owner"], [A, "admin"]]],
        ["staging", "server", [[J, "owner"], [A, "owner"], [T, "member"]]],
        ["Code hosting", "service", [[P, "owner"], [J, "admin"], [A, "admin"], [M, "member"], [T, "member"]]],
        ["Uptime monitoring", "service", [[J, "owner"], [A, "member"]]],
        ["Mail relay", "service", [[A, "owner"], [P, "admin"]]],
        ["DNS", "service", [[P, "owner"], [J, "owner"]]],
        ["Error tracking", "service", [[J, "owner"], [A, "admin"], [P, "member"]]],
        ["Client file share", "service", [[S, "owner"], [M, "admin"], [J, "member"]]],
        ["Backup storage", "service", [[P, "owner"], [T, "member"]]],
        ["Office VPN", "service", [[P, "owner"], [A, "member"], [J, "member"], [M, "member"], [S, "member"]]],
        ["Invoicing", "service", [[P, "owner"], [S, "admin"]]],
        ["Image delivery", "service", [[M, "owner"], [J, "admin"]]]
    ];
    const services = rows.map((r, i) => ({
        id: "svc_" + (401 + i),
        name: r[0],
        kind: r[1],
        members: r[2].map((m) => ({ memberId: m[0], role: m[1] }))
    }));
    let tokens = [
        { id: "tok_9a1", memberId: J, name: "deploy script", serviceId: "svc_401", lastUsedAt: "2026-08-27T16:12:00Z" },
        { id: "tok_9a4", memberId: J, name: "laptop", serviceId: "svc_405", lastUsedAt: "2026-08-28T13:40:00Z" },
        { id: "tok_9b0", memberId: A, name: "laptop", serviceId: "svc_405", lastUsedAt: "2026-08-31T07:15:00Z" },
        { id: "tok_9b7", memberId: J, name: "status page", serviceId: "svc_406", lastUsedAt: null },
        { id: "tok_9c2", memberId: P, name: "bookkeeping", serviceId: "svc_413", lastUsedAt: "2026-08-01T06:00:00Z" }
    ];

    const getService = (id) => {
        const service = services.find((s) => s.id === id);
        if (!service) throw new Error("Unknown service: " + id);
        return service;
    };
    const getPerson = (id) => {
        const person = people.find((p) => p.id === id);
        if (!person) throw new Error("Unknown member: " + id);
        return person;
    };
    const isLastOwner = (service, memberId) => {
        const owners = service.members.filter((m) => m.role === "owner");
        return owners.length === 1 && owners[0].memberId === memberId;
    };

    return {
        findMembers({ search }) {
            const text = (search || "").toLowerCase();
            return { members: people.filter((p) => p.name.toLowerCase().indexOf(text) !== -1 || p.email.toLowerCase().indexOf(text) !== -1) };
        },
        listServices({ memberId }) {
            if (memberId) getPerson(memberId);
            return {
                services: services
                    .filter((s) => !memberId || s.members.some((m) => m.memberId === memberId))
                    .map((s) => ({ id: s.id, name: s.name, kind: s.kind, members: s.members.map((m) => ({ ...m })) }))
            };
        },
        setRole({ serviceId, memberId, role }) {
            const service = getService(serviceId);
            getPerson(memberId);
            if (["owner", "admin", "member"].indexOf(role) === -1) throw new Error("Unknown role: " + role);
            if (role !== "owner" && isLastOwner(service, memberId)) throw new Error(service.name + " needs at least one owner");
            const entry = service.members.find((m) => m.memberId === memberId);
            if (entry) entry.role = role;
            else service.members.push({ memberId: memberId, role: role });
            return { serviceId: serviceId, memberId: memberId, role: role };
        },
        removeMember({ serviceId, memberId }) {
            const service = getService(serviceId);
            const person = getPerson(memberId);
            if (!service.members.some((m) => m.memberId === memberId)) throw new Error(person.name + " has no access to " + service.name);
            if (isLastOwner(service, memberId)) throw new Error(service.name + " needs at least one owner");
            service.members = service.members.filter((m) => m.memberId !== memberId);
            return { serviceId: serviceId, memberId: memberId, removed: true };
        },
        revokeTokens({ memberId }) {
            getPerson(memberId);
            const mine = tokens.filter((t) => t.memberId === memberId);
            tokens = tokens.filter((t) => t.memberId !== memberId);
            return { revoked: mine.map((t) => ({ id: t.id, name: t.name, serviceId: t.serviceId, lastUsedAt: t.lastUsedAt })) };
        }
    };
}
