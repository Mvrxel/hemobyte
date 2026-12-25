(now) => {
    const shops = [
        ["shop-nl", "Netherlands", "veldrun.example/nl", "EUR", "Europe/Amsterdam", "live", "Joost Vermeer"],
        ["shop-de", "Germany", "veldrun.example/de", "EUR", "Europe/Berlin", "live", "Katrin Vogel"],
        ["shop-uk", "United Kingdom", "veldrun.example/uk", "GBP", "Europe/London", "live", "Amy Fletcher"],
        ["shop-pt", "Portugal", "veldrun.example/pt", "EUR", "Europe/Lisbon", "live", "Rui Tavares"],
        ["shop-fi", "Finland", "veldrun.example/fi", "EUR", "Europe/Helsinki", "live", "Aino Laine"],
        ["shop-us", "United States", "veldrun.example/us", "USD", "America/New_York", "live", "Derek Olson"],
        ["shop-ca", "Canada", "veldrun.example/ca", "CAD", "America/Toronto", "live", "Chloe Tremblay"],
        ["shop-mx", "Mexico", "veldrun.example/mx", "MXN", "America/Mexico_City", "live", "Lucía Herrera"],
        ["shop-br", "Brazil", "veldrun.example/br", "BRL", "America/Sao_Paulo", "paused", "Thiago Prado"],
        ["shop-ae", "United Arab Emirates", "veldrun.example/ae", "AED", "Asia/Dubai", "live", "Omar Haddad"],
        ["shop-in", "India", "veldrun.example/in", "INR", "Asia/Kolkata", "live", "Priya Raman"],
        ["shop-jp", "Japan", "veldrun.example/jp", "JPY", "Asia/Tokyo", "live", "Kenji Mori"],
        ["shop-au", "Australia", "veldrun.example/au", "AUD", "Australia/Sydney", "live", "Hannah Doyle"],
    ].map(([id, country, domain, currency, timeZone, status, name]) => ({
        id, country, domain, currency, timeZone, status,
        contact: { name, email: name.toLowerCase().replace("í", "i").replace(" ", ".") + "@veldrun.example" },
    }));
    const europe = ["shop-nl", "shop-de", "shop-uk", "shop-pt", "shop-fi"];
    const campaigns = [
        {
            id: "cmp-2601", name: "Winter clearance", status: "finished", startsAtLocal: "2026-01-02T08:00", endsAtLocal: "2026-01-25T23:59", discountPercent: 40,
            shopIds: [...europe, "shop-us", "shop-ca"],
        },
        {
            id: "cmp-2604", name: "Valentine's running shoes", status: "finished", startsAtLocal: "2026-02-09T00:00", endsAtLocal: "2026-02-15T23:59", discountPercent: 15,
            shopIds: ["shop-uk", "shop-us", "shop-jp"],
        },
        {
            id: "cmp-2607", name: "Spring sale", status: "planned", startsAtLocal: "2026-03-26T09:00", endsAtLocal: "2026-04-06T23:59", discountPercent: 25,
            shopIds: [...europe, "shop-us", "shop-ca", "shop-mx", "shop-ae", "shop-in", "shop-jp", "shop-au"],
        },
        {
            id: "cmp-2611", name: "Marathon weeks", status: "planned", startsAtLocal: "2026-04-13T07:00", endsAtLocal: "2026-04-27T23:59", discountPercent: 20,
            shopIds: ["shop-nl", "shop-de", "shop-uk", "shop-us"],
        },
        {
            id: "cmp-2618", name: "Summer kick-off", status: "planned", startsAtLocal: "2026-06-04T09:00", endsAtLocal: "2026-06-14T23:59", discountPercent: 20,
            shopIds: europe,
        },
    ];
    return {
        listCampaigns({ year }) {
            return campaigns.filter(c => c.startsAtLocal.slice(0, 4) === String(year));
        },
        listCountryShops() {
            return shops;
        },
    };
}
