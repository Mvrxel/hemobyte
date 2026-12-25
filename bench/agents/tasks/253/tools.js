(now) => {
    const OLD = "198.51.100.23";
    const NEW = "203.0.113.80";
    const V6 = "2001:db8:4f::80";
    const MAIL = "mail.rv-falkenberg.de";

    // domain, renewal date, DNS kept here, records as [host, type, value]
    const rows = [
        ["rv-falkenberg.de", "2027-02-11", true, [
            ["", "A", NEW], ["", "AAAA", V6], ["www", "CNAME", "rv-falkenberg.de"], ["mail", "A", NEW], ["fotos", "A", OLD],
            ["", "MX", MAIL], ["", "TXT", "v=spf1 ip4:" + OLD + " mx -all"], ["_dmarc", "TXT", "v=DMARC1; p=quarantine; rua=mailto:post@rv-falkenberg.de"]
        ]],
        ["falkenberg-marathon.de", "2026-10-03", true, [
            ["", "A", OLD], ["www", "A", OLD], ["", "MX", MAIL], ["", "TXT", "v=spf1 include:rv-falkenberg.de -all"]
        ]],
        ["radjugend-falkenberg.de", "2026-08-19", true, [
            ["", "A", NEW], ["", "AAAA", V6], ["www", "CNAME", "radjugend-falkenberg.de"], ["", "MX", MAIL]
        ]],
        ["rennrad-falkenberg.de", "2026-12-01", true, [
            ["", "A", NEW], ["www", "A", NEW]
        ]],
        ["mtb-falkenberg.de", "2027-04-22", true, [
            ["", "A", NEW], ["www", "CNAME", "mtb-falkenberg.de"], ["strecken", "A", OLD], ["", "TXT", "google-site-verification=Zk3vX0b1QmT7"]
        ]],
        ["radreisen-falkenberg.de", "2026-09-14", false, []],
        ["falkenberger-radtag.de", "2027-01-30", true, [
            ["", "A", NEW], ["www", "A", NEW], ["", "MX", MAIL], ["", "TXT", "v=spf1 ip4:" + NEW + " ip4:" + OLD + " -all"]
        ]],
        ["kidsbike-falkenberg.de", "2026-07-08", true, [
            ["", "A", OLD], ["www", "CNAME", "kidsbike-falkenberg.de"]
        ]],
        ["radwerkstatt-falkenberg.de", "2027-03-17", true, [
            ["", "A", NEW], ["www", "CNAME", "radwerkstatt-falkenberg.de"], ["termine", "A", NEW], ["", "MX", MAIL]
        ]],
        ["triathlon-falkenberg.de", "2026-11-25", false, []],
        ["bahnrad-falkenberg.de", "2026-08-02", true, [
            ["", "A", "192.0.2.140"], ["www", "CNAME", "bahnrad-falkenberg.de"]
        ]],
        ["rvf-shop.de", "2027-05-06", true, [
            ["", "A", "192.0.2.61"], ["www", "CNAME", "stores.shopanbieter.example"], ["alt", "A", OLD], ["", "MX", MAIL]
        ]],
        ["rv-falkenberg.eu", "2026-06-29", true, [
            ["", "A", NEW], ["www", "A", OLD]
        ]]
    ];

    const domains = rows.map((r, i) => ({ id: "dom-" + (61 + i), name: r[0], renewsOn: r[1], dnsHostedHere: r[2] }));
    let number = 9000;
    const records = {};
    rows.forEach((r, i) => {
        records[domains[i].id] = r[3].map((x) => {
            number += 7;
            return {
                id: "rec-" + number,
                name: x[0] === "" ? r[0] : x[0] + "." + r[0],
                type: x[1],
                value: x[2],
                priority: x[1] === "MX" ? 10 : null,
                ttlSeconds: x[1] === "TXT" ? 86400 : 3600
            };
        });
    });

    return {
        listDomains() {
            return { domains: domains };
        },
        getDnsRecords({ domainId }) {
            const domain = domains.find((d) => d.id === domainId);
            if (!domain) throw new Error("There is no domain with the id " + domainId);
            if (!domain.dnsHostedHere) throw new Error("The DNS of " + domain.name + " is not hosted here");
            return { domain: domain.name, records: records[domainId] };
        }
    };
}
