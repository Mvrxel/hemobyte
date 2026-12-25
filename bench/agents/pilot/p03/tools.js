(now) => {
    const me = "Hannah Brandt";

    // id, name, city, industry, status, owner, annualValue, renewsOn, lastContactOn, lastContactType
    const accounts = [
        ["acc_1120", "Autohaus Friedl", "Passau", "Car dealer", "former", "Hannah Brandt", null, null, "2026-02-24", "email"],
        ["acc_1057", "Bergmann Feinmechanik", "Jena", "Manufacturing", "customer", "Hannah Brandt", 46500, "2027-01-01", "2026-06-11", "meeting"],
        ["acc_1140", "Brauhaus Tegernsee", "Tegernsee", "Food and drink", "customer", "Priya Nair", 27500, "2027-03-01", "2026-07-30", "call"],
        ["acc_1060", "Café Morgenrot Filialen", "Bonn", "Food and drink", "customer", "Priya Nair", 11900, "2026-12-01", "2026-05-20", "email"],
        ["acc_1114", "Druckhaus Volkmar", "Kassel", "Printing", "customer", "Hannah Brandt", 17600, "2027-02-15", null, null],
        ["acc_1117", "Fahrradladen Speiche", "Freiburg", "Retail", "prospect", "Priya Nair", null, null, "2026-08-12", "call"],
        ["acc_1131", "Gärtnerei Blumhoff", "Erfurt", "Retail", "prospect", "Hannah Brandt", null, null, null, null],
        ["acc_1085", "Holzbau Prantl", "Rosenheim", "Construction", "customer", "Hannah Brandt", 22400, "2026-11-01", "2026-04-17", "call"],
        ["acc_1144", "Ingenieurbüro Tandler", "Regensburg", "Engineering", "customer", "Hannah Brandt", 13200, "2027-05-01", "2026-06-02", "email"],
        ["acc_1063", "Kaffeerösterei Albrecht", "Leipzig", "Food and drink", "customer", "Hannah Brandt", 9800, "2027-04-01", "2026-08-03", "email"],
        ["acc_1088", "Klinikum Vogtland", "Plauen", "Health care", "customer", "Priya Nair", 154000, "2027-01-01", "2026-09-28", "meeting"],
        ["acc_1137", "Lübecker Marzipanhaus", "Lübeck", "Food and drink", "customer", "Hannah Brandt", 29750, "2027-06-01", "2026-07-16", "call"],
        ["acc_1096", "Meyer & Söhne Kältetechnik", "Oldenburg", "Manufacturing", "customer", "Hannah Brandt", 61200, "2026-12-15", "2026-07-28", "meeting"],
        ["acc_1129", "Musikschule Ravensburg", "Ravensburg", "Education", "former", "Luis Ortega", null, null, "2026-01-20", "email"],
        ["acc_1042", "Nordhafen Logistik", "Hamburg", "Logistics", "customer", "Hannah Brandt", 84000, "2027-01-01", "2026-09-22", "call"],
        ["acc_1090", "Optik Seidel", "Ulm", "Retail", "former", "Hannah Brandt", null, null, "2025-12-02", "email"],
        ["acc_1078", "Praxisverbund Weserbergland", "Hameln", "Health care", "prospect", "Hannah Brandt", null, null, "2026-05-14", "meeting"],
        ["acc_1109", "Reha-Zentrum Bad Aibling", "Bad Aibling", "Health care", "customer", "Hannah Brandt", 38900, "2027-02-01", "2026-09-30", "email"],
        ["acc_1048", "Rheintal Verpackungen", "Neuwied", "Manufacturing", "customer", "Luis Ortega", 73000, "2027-04-01", "2026-09-14", "call"],
        ["acc_1075", "Schreinerei Obermaier", "Landshut", "Construction", "prospect", "Luis Ortega", null, null, "2026-06-24", "call"],
        ["acc_1099", "Spedition Hartwig", "Magdeburg", "Logistics", "customer", "Luis Ortega", 33300, "2026-11-15", "2026-06-08", "email"],
        ["acc_1071", "Stadtwerke Lindau", "Lindau", "Utilities", "customer", "Hannah Brandt", 128000, "2027-01-01", "2026-06-29", "meeting"],
        ["acc_1126", "Textilwerke Auerbach", "Auerbach", "Manufacturing", "customer", "Hannah Brandt", 52000, "2027-03-15", "2026-08-19", "call"],
        ["acc_1103", "Weingut Kessler-Rau", "Deidesheim", "Food and drink", "customer", "Hannah Brandt", 7300, "2026-12-31", "2026-03-05", "email"]
    ].map(([id, name, city, industry, status, owner, annualValue, renewsOn, lastContactOn, lastContactType]) => ({
        id, name, city, industry, status, owner, annualValue, renewsOn, lastContactOn, lastContactType
    }));

    return {
        listAccounts({ owner = "everyone", status }) {
            return {
                accounts: accounts.filter(a =>
                    (owner !== "me" || a.owner === me) &&
                    (!status || a.status === status))
            };
        }
    };
}
