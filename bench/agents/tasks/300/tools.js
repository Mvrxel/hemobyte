(now) => {
    const pets = [
        {
            id: "pet_4471", name: "Miso", species: "cat", sex: "female", neutered: true, coat: "grey_tabby", markings: "White chest, small nick in the left ear",
            bornOn: "2021-05-02", chipNumber: "985141003382716", homePostalCode: "N1E 4R7",
        },
        {
            id: "pet_4472", name: "Waffles", species: "rabbit", sex: "male", neutered: true, coat: "brown_tabby", markings: null,
            bornOn: "2024-03-20", chipNumber: null, homePostalCode: "N1E 4R7",
        },
    ];

    const shelter = { name: "Speed River Animal Shelter", phone: "519-555-0142", email: "found@speedrivershelter.example" };
    const vet = { name: "Eramosa Veterinary Clinic", phone: "519-555-0117", email: "desk@eramosavet.example" };
    const rescue = { name: "Grand Valley Cat Rescue", phone: "519-555-0188", email: "intake@gvcatrescue.example" };
    const person = (name, phone) => ({ name: name, phone: phone, email: null });

    // Found on, species, place, km, status, coat, sex, chip, description, contact. Latest first.
    const rows = [
        ["2026-03-18", "cat", "Woodlawn Memorial Park", 2.9, "open", "black", "male", null, "Big friendly tom, no collar.", person("Dale Whitcombe", "519-555-0163")],
        ["2026-03-17", "cat", "Laneway behind Eramosa Road", 1.4, "open", "grey_tabby", "male", null, "Not neutered, scratched nose. In a crate in our garage.", person("Jo Petrescu", "519-555-0125")],
        ["2026-03-17", "cat", "Barn on Wellington Road 124, Rockwood", 11.6, "open", "grey_tabby", "unknown", null, "Very shy, hides behind the hay bales. White on the chest as far as we can see.", person("Marlene Kuipers", "519-555-0171")],
        ["2026-03-17", "dog", "Riverside Park", 2.2, "open", "other", "female", "981020027719345", "Young beagle mix with a red harness.", shelter],
        ["2026-03-17", "cat", "Speedvale Avenue East, bus stop", 1.8, "open", "grey_tabby", "female", "985113007260941", "Calm, well fed, pink collar without a tag.", shelter],
        ["2026-03-17", "cat", "Doon Village, Kitchener", 24.3, "open", "grey_tabby", "female", null, "Slim cat, white paws. Came in through the cat flap.", rescue],
        ["2026-03-16", "cat", "Victoria Road North, garden shed", 0.9, "open", "brown_tabby", "female", null, "Hungry and talkative.", person("Amir Saleh", "519-555-0109")],
        ["2026-03-16", "cat", "York Road, by the old reformatory", 3.7, "open", "grey_tabby", "female", null, "Limps a little, nick in one ear. No scanner here, vet visit is planned.", person("Colleen Baird", "519-555-0136")],
        ["2026-03-16", "rabbit", "Exhibition Park", 3.1, "open", "white", "unknown", null, "White rabbit with grey ears.", vet],
        ["2026-03-16", "cat", "Stone Road Mall, parking level 1", 6.4, "reunited", "grey_tabby", "female", null, "Picked up by her family the same evening.", vet],
        ["2026-03-16", "cat", "Main Street, Hespeler", 17.8, "open", "grey_tabby", "unknown", null, "Sits on the porch every evening since Sunday.", person("Trevor Lang", "519-555-0154")],
        ["2026-03-16", "cat", "Gordon Street, student residence", 5.2, "open", "tortoiseshell", "female", null, "About one year old.", shelter],
        ["2026-03-16", "dog", "Highway 6 near Morriston", 18.9, "open", "black", "male", null, "Older Labrador, slow but cheerful.", rescue],
        ["2026-03-15", "cat", "Grange Road, school yard", 2.6, "open", "grey_tabby", "unknown", null, "Up a tree until the fire crew came. Did not let anybody touch her or him.", shelter],
        ["2026-03-15", "cat", "Elora, Mill Street", 21.5, "open", "ginger", "male", "985141002915508", "Lovely ginger, green eyes.", rescue],
        ["2026-03-15", "cat", "Watson Parkway, construction site", 2.3, "open", "grey", "female", null, "Solid grey, long fur, matted.", vet],
        ["2026-03-15", "cat", "Arkell Road, farm shop", 8.8, "open", "grey_tabby", "female", null, "White bib, spayed according to the vet. Eats everything.", vet],
        ["2026-03-15", "cat", "Clair Road, garage", 9.7, "reunited", "black_and_white", "male", "985141001174320", "Home again.", shelter],
        ["2026-03-15", "other", "Royal City Park", 3.3, "open", "other", "unknown", null, "Tame cockatiel, whistles the hockey theme.", person("Sheila Donnelly", "519-555-0195")],
        ["2026-03-14", "cat", "Downtown, Quebec Street", 2.7, "open", "white", "female", null, "Deaf, it seems.", shelter],
        ["2026-03-14", "dog", "Guelph Lake trail", 5.8, "reunited", "brown_tabby", "male", null, "Ran off after a deer, owner found at the parking lot.", shelter],
        ["2026-03-12", "cat", "Eastview Road", 1.6, "open", "grey_tabby", "female", null, "Has been around for a few weeks, seems to be a stray.", person("Priscilla Yeo", "519-555-0128")],
        ["2026-03-11", "cat", "Paisley Road", 5.5, "open", "black", "unknown", null, "Kitten, four months or so.", rescue],
        ["2026-03-09", "cat", "Aberfoyle, antique market", 12.4, "open", "grey_tabby", "unknown", null, "Thin, sleeps under the stands.", person("Doug Farrell", "519-555-0177")],
        ["2026-03-07", "cat", "Woolwich Street", 3.4, "reunited", "ginger", "male", "985113004418820", "Reunited after two days.", vet],
        ["2026-03-02", "rabbit", "Hanlon Creek", 6.9, "open", "black_and_white", "female", null, "Dutch rabbit, very tame.", shelter],
    ];
    const reports = rows.map((r, i) => ({
        id: "fr-" + (20618 - i * 3), species: r[1], foundOn: r[0], foundAt: r[2], distanceKm: r[3], status: r[4],
        coat: r[5], sex: r[6], chipNumber: r[7], description: r[8], contact: r[9],
        photoUrls: i % 3 === 2 ? [] : ["https://photos.pawfinder.example/fr-" + (20618 - i * 3) + "-1.jpg"],
    }));

    return {
        listMyPets() {
            return { pets: pets };
        },
        searchFoundReports({ postalCode, radiusKm, species, foundSince, page = 1 }) {
            if (String(postalCode).split(" ").join("").toUpperCase() !== "N1E4R7") throw new Error("Unknown postal code: " + postalCode);
            if ([5, 10, 25, 50].indexOf(radiusKm) < 0) throw new Error("The radius must be 5, 10, 25 or 50 km");
            const found = reports.filter(r => r.distanceKm <= radiusKm && (!species || r.species === species) && (!foundSince || r.foundOn >= foundSince));
            return {
                reports: found.slice((page - 1) * 10, page * 10).map(r => ({
                    id: r.id, species: r.species, foundOn: r.foundOn, foundAt: r.foundAt, distanceKm: r.distanceKm, status: r.status,
                })),
                nextPage: page * 10 < found.length ? page + 1 : null,
            };
        },
        getFoundReport({ reportId }) {
            const r = reports.filter(x => x.id === reportId)[0];
            if (!r) throw new Error("No report with id " + reportId);
            return {
                id: r.id, species: r.species, foundOn: r.foundOn, foundAt: r.foundAt, status: r.status, coat: r.coat, sex: r.sex,
                chipNumber: r.chipNumber, description: r.description, contact: r.contact, photoUrls: r.photoUrls,
            };
        },
    };
}
