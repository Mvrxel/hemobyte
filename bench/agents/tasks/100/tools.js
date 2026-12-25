(now) => {
    const places = [
        { id: "pl_74010", name: "Annecy", type: "city", region: "Haute-Savoie", country: "France", lat: 45.8992, lon: 6.1294 },
        { id: "pl_74011", name: "Annecy-le-Vieux", type: "village", region: "Haute-Savoie", country: "France", lat: 45.9196, lon: 6.1432 },
        { id: "pl_74910", name: "Gare d'Annecy", type: "station", region: "Haute-Savoie", country: "France", lat: 45.9019, lon: 6.1217 },
        { id: "pl_74911", name: "Annecy Mont-Blanc Airport", type: "airport", region: "Haute-Savoie", country: "France", lat: 45.9308, lon: 6.1064 },
        { id: "pl_73008", name: "Aix-les-Bains", type: "city", region: "Savoie", country: "France", lat: 45.6885, lon: 5.9153 },
        { id: "pl_73065", name: "Chambéry", type: "city", region: "Savoie", country: "France", lat: 45.5646, lon: 5.9178 },
        { id: "pl_74225", name: "Rumilly", type: "city", region: "Haute-Savoie", country: "France", lat: 45.8672, lon: 5.9447 },
        { id: "pl_74280", name: "Thônes", type: "village", region: "Haute-Savoie", country: "France", lat: 45.8812, lon: 6.3257 },
    ];

    const allYear = [["01-01", "12-31"]];
    const rows = [
        // name, town, lat, lon, stars, open, max length, amps, power price, low, high, dogs, service point, phone
        ["Camping du Semnoz", "Annecy", 45.8905, 6.1330, 3, [["04-03", "10-15"]], 8, 10, 4.8, 23.5, 34, true, true, "+33 4 50 55 01 12"],
        ["Aire de la Rocade", "Annecy", 45.8915, 6.1390, null, allYear, null, null, null, 9, 12, true, true, null],
        ["Camping Les Rives du Lac", "Sévrier", 45.8640, 6.1420, 3, [["04-01", "10-31"]], 7, 10, 4.5, 25, 39, true, true, "+33 4 50 55 01 27"],
        ["Camping du Crêt Vert", "Sévrier", 45.8560, 6.1440, 3, [["04-10", "11-02"]], 8, 10, 4.5, 24.5, 36.5, true, true, "+33 4 50 55 01 34"],
        ["Camping Au Bord de l'Eau", "Saint-Jorioz", 45.8330, 6.1580, 4, [["04-24", "09-27"]], 9, 10, 6, 31, 52, false, true, "+33 4 50 55 01 40"],
        ["Camping La Prairie Verte", "Saint-Jorioz", 45.8260, 6.1680, 2, [["04-01", "10-31"]], null, 6, 4, 21, 29.5, true, false, "+33 4 50 55 01 46"],
        ["Camping Les Champs Fleuris", "Duingt", 45.8270, 6.2010, 3, [["04-04", "10-18"]], 8.5, 10, 4.9, 26, 38, true, true, "+33 4 50 55 01 58"],
        ["Camping Le Taillefer d'en Haut", "Doussard", 45.7890, 6.2180, 4, allYear, 9, 6, 4, 33, 44, true, true, "+33 4 50 55 01 63"],
        ["Camping du Bout du Lac", "Doussard", 45.7850, 6.2200, 4, [["04-15", "10-31"]], 10, 10, 5, 28.5, 47, true, true, "+33 4 50 55 01 71"],
        ["Camping Les Fauvettes", "Rumilly", 45.8670, 5.9470, 2, allYear, 12, null, null, 16, 19, true, false, "+33 4 50 55 01 79"],
        ["Camping L'Écureuil", "Thônes", 45.8850, 6.3120, 2, [["05-01", "09-30"]], 8, 6, 3.9, 18, 24, true, false, "+33 4 50 55 01 85"],
        ["La Ferme des Aravis", "Thônes", 45.8810, 6.3240, null, allYear, 7.5, 6, 3.8, 17.2, 21, true, false, "+33 4 50 55 01 92"],
        ["Camping Les Reflets", "Faverges", 45.7480, 6.2930, 3, [["04-01", "11-10"]], 8.5, 16, 5, 19.9, 27, true, true, "+33 4 50 55 02 03"],
        ["Camping de l'Étale", "La Clusaz", 45.9040, 6.4240, 4, [["01-01", "04-19"], ["06-06", "09-20"], ["12-12", "12-31"]], 9, 10, 8.5, 34, 36, true, true, "+33 4 50 55 02 11"],
        ["Camping Le Clos du Pin", "Le Grand-Bornand", 45.9430, 6.4280, 3, [["01-01", "04-20"], ["06-10", "09-20"], ["12-15", "12-31"]], 8, 10, 7.2, 27, 29, true, true, "+33 4 50 55 02 18"],
        ["Camping de l'Île du Chéran", "Lescheraines", 45.7030, 6.1120, 3, [["04-18", "09-26"]], 8, 10, 4.4, 19, 28, true, true, "+33 4 79 55 02 24"],
        ["Camping du Sierroz d'Aix", "Aix-les-Bains", 45.6990, 5.8870, 3, [["03-15", "11-15"]], 12, 10, 4.6, 22, 31, true, true, "+33 4 79 55 02 30"],
        ["Camping du Pont de Seyssel", "Seyssel", 45.9520, 5.8330, 2, [["04-01", "10-31"]], 7.5, 6, 3.5, 17, 22.5, true, false, "+33 4 50 55 02 37"],
        ["Camping de la Colline", "Neydens", 46.1200, 6.1050, 4, [["03-20", "10-31"]], 12, 10, 5.5, 36, 49, true, true, "+33 4 50 55 02 45"],
        ["Aire du Plateau", "La Roche-sur-Foron", 46.0670, 6.3110, null, allYear, 9, 10, 4, 10, 10, true, true, null],
    ];
    const sites = rows.map((r, i) => ({
        id: "camp_" + (3010 + i * 11),
        name: r[0],
        town: r[1],
        lat: r[2],
        lon: r[3],
        stars: r[4],
        openPeriods: r[5].map(p => ({ firstNight: "2026-" + p[0], lastNight: "2026-" + p[1] }))
            .concat(r[5].map(p => ({ firstNight: "2027-" + p[0], lastNight: "2027-" + p[1] }))),
        maxVehicleLengthM: r[6],
        electricity: r[7] === null ? null : { amps: r[7], pricePerNight: r[8] },
        pitchPrice: { lowSeason: r[9], highSeason: r[10] },
        dogsAllowed: r[11],
        motorhomeServicePoint: r[12],
        phone: r[13],
    }));

    const plain = s => s.toLowerCase().replace(/[éèê]/g, "e").replace(/ô/g, "o");
    const distance = (lat1, lon1, lat2, lon2) => {
        const rad = Math.PI / 180;
        const a = Math.sin((lat2 - lat1) * rad / 2);
        const b = Math.sin((lon2 - lon1) * rad / 2);
        const h = a * a + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * b * b;
        return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) * 10) / 10;
    };

    return {
        searchPlaces({ query }) {
            const q = plain(query.split(",")[0].trim());
            const found = places.filter(p => plain(p.name).indexOf(q) !== -1);
            const exact = found.filter(p => plain(p.name) === q);
            return { places: exact.concat(found.filter(p => plain(p.name) !== q)) };
        },
        findCampsites({ lat, lon, radiusKm }) {
            if (!(radiusKm > 0 && radiusKm <= 50)) throw new Error("radiusKm must be between 0 and 50");
            const found = sites
                .map(s => ({
                    id: s.id,
                    name: s.name,
                    town: s.town,
                    lat: s.lat,
                    lon: s.lon,
                    distanceKm: distance(lat, lon, s.lat, s.lon),
                    stars: s.stars,
                    openPeriods: s.openPeriods,
                    maxVehicleLengthM: s.maxVehicleLengthM,
                    electricity: s.electricity,
                    pitchPrice: s.pitchPrice,
                    dogsAllowed: s.dogsAllowed,
                    motorhomeServicePoint: s.motorhomeServicePoint,
                    phone: s.phone,
                }))
                .filter(s => s.distanceKm <= radiusKm);
            found.sort((a, b) => a.distanceKm - b.distanceKm);
            return { campsites: found };
        },
    };
}
