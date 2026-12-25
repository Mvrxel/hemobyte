(now) => {
    const customers = [
        ["Ben Castellanos", "ben.castellanos@example.com", "503-555-0110", ["subscription"], "2024-02-11", 19],
        ["Yolanda Pruitt", "yolanda.pruitt@example.com", null, [], "2024-05-03", 4],
        ["Mark Tillman", "mtillman@example.net", "503-555-0128", ["wholesale"], "2024-06-27", 31],
        ["Aiko Shimizu", "aiko.shimizu@example.com", null, ["decaf"], "2024-09-15", 7],
        ["Denise Farrow", "denise.farrow@example.org", "971-555-0133", ["harvest-market"], "2025-10-12", 2],
        ["Rafael Quintana", "rafa.q@example.com", null, [], "2025-01-19", 1],
        ["Corner Street Bakery", "orders@cornerstreet.example", "503-555-0146", ["wholesale"], "2025-03-08", 44],
        ["Hilde Brandvold", "hilde.brandvold@example.com", "971-555-0151", ["subscription", "decaf"], "2025-04-22", 12],
        ["Jamal Whitaker", "jamal.whitaker@example.com", null, [], "2025-08-30", 3],
        ["Steph Nakamura", "steph.nakamura@example.net", null, ["gift"], "2025-12-14", 1],
        ["Ellen Voss", "ellen.voss@example.com", "503-555-0169", [], "2026-02-05", 5],
        ["Trevor Lang", "trevor.lang@example.org", null, ["subscription"], "2026-06-17", 4],
    ].map((c, i) => ({ id: "cus_" + (5021 + i * 37), name: c[0], email: c[1], phone: c[2], tags: c[3], createdOn: c[4], orderCount: c[5] }));

    const signups = [
        ["2026-10-08T21:14:00", "website", "Gail Hutchins", "gail.hutchins@example.com", null, true],
        ["2026-10-10T08:55:00", "website", "Peter Amsel", "peter.amsel@example.net", null, true],
        ["2026-10-10T09:12:00", "tablet", "Nora Feldman", "nora.feldman@example.com", "503-555-0172", true],
        ["2026-10-10T09:20:00", "tablet", "Luis Ortega", "luis.ortega@example.com", null, false],
        ["2026-10-10T09:31:00", "tablet", "Aiko Shimizu", "Aiko.Shimizu@example.com", null, true],
        ["2026-10-10T09:47:00", "tablet", "Jo Marsh", "jo.marsh@gmail", null, true],
        ["2026-10-10T09:58:00", "tablet", "Winnie Baptiste", "winnie.baptiste@example.org", "971-555-0180", true],
        ["2026-10-10T10:06:00", "tablet", "Carl Eriksen", null, "503-555-0187", true],
        ["2026-10-10T10:15:00", "tablet", "Denise Farrow", "denise.farrow@example.org", "971-555-0133", true],
        ["2026-10-10T10:22:00", "tablet", "Tara Singh", "tara.singh@example.com", null, true],
        ["2026-10-10T10:40:00", "tablet", "Miles Overton", "miles.overton@example.net", "503-555-0194", false],
        ["2026-10-10T10:51:00", "tablet", "Jamal Whitaker", "jamal.whitaker@example.com", "503-555-0198", false],
        ["2026-10-10T11:03:00", "tablet", "Nora Feldman", "Nora.Feldman@example.com", "503-555-0172", true],
        ["2026-10-10T11:19:00", "tablet", "Beatriz Lemos", "beatriz.lemos@example.com", null, true],
        ["2026-10-10T11:26:00", "tablet", "Sam Okoro", "sam okoro@example.com", null, false],
        ["2026-10-10T11:44:00", "tablet", "Paige Donnelly", "paige.donnelly@example.com", null, true],
        ["2026-10-10T12:02:00", "website", "Rob Kessler", "rob.kessler@example.com", null, false],
        ["2026-10-10T12:10:00", "tablet", "Ellen Voss", "ellen.voss@example.com", null, true],
        ["2026-10-10T12:27:00", "tablet", "Hank Dubois", "hank.dubois@example.org", "971-555-0206", true],
        ["2026-10-10T12:48:00", "tablet", "Carla Benitez", "carla.benitez.example.com", null, true],
        ["2026-10-10T13:05:00", "tablet", "Suki Park", "suki.park@example.com", null, true],
        ["2026-10-10T13:21:00", "tablet", "Owen Tate", "owen.tate@example.net", null, false],
        ["2026-10-11T10:37:00", "website", "Mina Calloway", "mina.calloway@example.com", null, true],
    ].map((s, i) => ({ id: "su_" + (880 + i), signedUpAt: s[0], source: s[1], name: s[2], email: s[3], phone: s[4], wantsNews: s[5] }));

    const sent = [];
    const byEmail = email => customers.find(c => c.email.toLowerCase() === String(email).toLowerCase());
    const byId = id => {
        const found = customers.find(c => c.id === id);
        if (!found) throw new Error("Customer not found: " + id);
        return found;
    };
    const copy = c => ({ ...c, tags: [...c.tags] });

    return {
        listSignups({ from, to }) {
            return { signups: signups.filter(s => s.signedUpAt.slice(0, 10) >= from && s.signedUpAt.slice(0, 10) <= to) };
        },
        findCustomer({ email }) {
            const found = byEmail(email);
            return { customer: found ? copy(found) : null };
        },
        createCustomer({ name, email, phone = null, tags = [] }) {
            if (!name) throw new Error("A name is required");
            if (!/^[^@\s]+@[^@\s]+\.[^@\s.]+$/.test(String(email))) throw new Error("Invalid email address: " + email);
            if (byEmail(email)) throw new Error("Already a customer: " + email);
            const added = { id: "cus_" + (6200 + customers.length * 11), name, email, phone, tags: [...tags], createdOn: "2026-10-12", orderCount: 0 };
            customers.push(added);
            return copy(added);
        },
        addTag({ customerId, tag }) {
            const found = byId(customerId);
            if (found.tags.indexOf(tag) < 0) found.tags.push(tag);
            return copy(found);
        },
        sendTemplate({ customerId, template }) {
            const found = byId(customerId);
            if (["welcome", "order_ready", "we_miss_you"].indexOf(template) < 0) throw new Error("Unknown template: " + template);
            sent.push({ customerId, template });
            return { messageId: "msg_" + (31000 + sent.length), sentTo: found.email };
        },
    };
}
