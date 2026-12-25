(now) => {
    const siteRows = [
        ["hartwellbakery.co.uk", "Hartwell Bakery", "active"],
        ["oakandpine-joinery.co.uk", "Oak & Pine Joinery", "active"],
        ["finchdentalcare.co.uk", "Finch Dental Care", "active"],
        ["themarlowarms.co.uk", "The Marlow Arms", "active"],
        ["swiftmoves-removals.co.uk", "Swift Moves Removals", "active"],
        ["pottersbarnyoga.co.uk", "Potters Barn Yoga", "active"],
        ["ellenreedphotography.co.uk", "Ellen Reed", "active"],
        ["greenacre-nurseries.co.uk", "Greenacre Nurseries", "active"],
        ["tidewayjuniorrowing.org.uk", "Tideway Junior Rowing", "active"],
        ["kilnandclaystudio.co.uk", "Kiln & Clay Studio", "active"],
        ["northgatevets.co.uk", "Northgate Vets", "active"],
        ["bellandivyweddings.co.uk", "Bell & Ivy Weddings", "cancelled"],
        ["penroseaccounting.co.uk", "Penrose Accounting", "active"],
        ["thornburyscouts.org.uk", "Thornbury Scouts", "active"],
        ["copperkettletearoom.co.uk", "Copper Kettle Tearoom", "active"],
        ["jmroofingbristol.co.uk", "JM Roofing", "cancelled"],
        ["littleoaksnursery.co.uk", "Little Oaks Nursery", "active"],
        ["harbourlightsbnb.co.uk", "Harbour Lights B&B", "active"],
        ["westburyflorist.co.uk", "Westbury Florist", "active"],
        ["stjudeschoir.org.uk", "St Jude's Choir", "active"],
        ["millroadgarage.co.uk", "Mill Road Garage", "active"],
        ["fernhillfarmshop.co.uk", "Fernhill Farm Shop", "active"],
        ["bluedoorbooks.co.uk", "Blue Door Books", "active"],
        ["calderphysio.co.uk", "Calder Physio", "active"],
        ["rosamundinteriors.co.uk", "Rosamund Interiors", "cancelled"],
        ["tamarkayaks.co.uk", "Tamar Kayaks", "active"],
        ["elmtreetutors.co.uk", "Elm Tree Tutors", "active"],
        ["quaysidechandlery.co.uk", "Quayside Chandlery", "active"]
    ];
    const sites = siteRows.map((r, i) => ({
        id: "site_" + (101 + i),
        domain: r[0],
        clientName: r[1],
        status: r[2],
        plan: i % 5 === 0 ? "plus" : "basic"
    }));

    // site number, issued, expires, renews by itself
    const certRows = [
        [1, "2026-10-14T03:12:00Z", "2027-01-12T03:12:00Z", true],
        [2, "2026-08-21T10:05:00Z", "2026-11-19T10:05:00Z", false],
        [3, "2026-09-03T03:20:00Z", "2026-12-02T03:20:00Z", true],
        [4, "2026-08-26T16:41:00Z", "2026-11-24T16:41:00Z", false],
        [5, "2026-10-30T03:08:00Z", "2027-01-28T03:08:00Z", true],
        [6, "2026-09-29T11:30:00Z", "2026-12-28T11:30:00Z", false],
        [7, "2026-10-05T03:15:00Z", "2027-01-03T03:15:00Z", true],
        [8, "2026-09-11T03:31:00Z", "2026-12-10T03:31:00Z", true],
        [9, "2026-08-29T08:22:00Z", "2026-11-27T08:22:00Z", false],
        [10, "2026-11-02T03:05:00Z", "2027-01-31T03:05:00Z", true],
        [11, "2026-09-02T14:10:00Z", "2026-12-01T14:10:00Z", false],
        [12, "2026-08-23T09:00:00Z", "2026-11-21T09:00:00Z", false],
        [13, "2026-10-21T03:44:00Z", "2027-01-19T03:44:00Z", true],
        [14, "2026-10-08T19:26:00Z", "2027-01-06T19:26:00Z", false],
        [15, "2026-09-06T12:18:00Z", "2026-12-05T12:18:00Z", false],
        [16, "2026-08-01T15:52:00Z", "2026-10-30T15:52:00Z", false],
        [17, "2026-11-10T03:27:00Z", "2027-02-08T03:27:00Z", true],
        [18, "2026-09-09T17:03:00Z", "2026-12-08T17:03:00Z", false],
        [19, "2026-09-08T03:39:00Z", "2026-12-07T03:39:00Z", true],
        [20, "2026-10-21T20:11:00Z", "2027-01-19T20:11:00Z", false],
        [21, "2026-10-17T03:02:00Z", "2027-01-15T03:02:00Z", true],
        [22, "2026-09-13T13:47:00Z", "2026-12-12T13:47:00Z", false],
        [23, "2026-09-22T10:33:00Z", "2026-12-21T10:33:00Z", false],
        [24, "2026-11-06T03:18:00Z", "2027-02-04T03:18:00Z", true],
        [25, "2026-09-10T09:29:00Z", "2026-12-09T09:29:00Z", false],
        [26, "2026-10-25T03:50:00Z", "2027-01-23T03:50:00Z", true],
        [27, "2026-09-15T18:06:00Z", "2026-12-14T18:06:00Z", false],
        [28, "2026-10-11T03:36:00Z", "2027-01-09T03:36:00Z", true]
    ];
    const certificates = certRows.map((r) => {
        const site = sites[r[0] - 1];
        return {
            id: "crt_" + (5200 + r[0] * 7),
            siteId: site.id,
            domain: site.domain,
            alsoCovers: ["www." + site.domain],
            issuedAt: r[1],
            expiresAt: r[2],
            autoRenew: r[3]
        };
    });

    const problems = {
        "copperkettletearoom.co.uk": "Validation failed: copperkettletearoom.co.uk points to 192.0.2.77, not to this server",
        "fernhillfarmshop.co.uk": "Validation failed: no DNS record found for www.fernhillfarmshop.co.uk"
    };

    const pageOf = (list, page) => ({
        items: list.slice((page - 1) * 20, page * 20).map((x) => ({ ...x })),
        nextPage: page * 20 < list.length ? page + 1 : null
    });

    return {
        listSites({ page = 1 }) {
            const p = pageOf(sites, page);
            return { sites: p.items, nextPage: p.nextPage };
        },
        listCertificates({ page = 1 }) {
            const p = pageOf(certificates, page);
            return { certificates: p.items, nextPage: p.nextPage };
        },
        renewCertificate({ certificateId }) {
            const cert = certificates.find((c) => c.id === certificateId);
            if (!cert) throw new Error("There is no certificate with the id " + certificateId);
            if (problems[cert.domain]) throw new Error(problems[cert.domain]);
            cert.issuedAt = "2026-11-16T09:10:00Z";
            cert.expiresAt = "2027-02-14T09:10:00Z";
            return { ...cert };
        }
    };
}
