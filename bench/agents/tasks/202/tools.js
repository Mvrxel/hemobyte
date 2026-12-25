(now) => {
    const rows = [
        ["10482", "Renate Vogel", "Accounting", "1988-04-01", "2024-11-30", "retirement", true],
        ["13307", "Dominik Lang", "Logistics", "2022-02-14", "2024-12-31", "resignation", true],
        ["13951", "Sabrina Koch", "Sales", "2024-03-01", "2024-12-31", "contract_ended", false],
        ["12876", "Marco Bianchi", "Production", "2019-09-02", "2025-01-15", "resignation", true],
        ["10231", "Helmut Krause", "Production", "1984-08-01", "2025-01-31", "retirement", true],
        ["14102", "Elif Kaya", "Customer Service", "2024-08-19", "2025-01-31", "resignation", false],
        ["13544", "Stefan Wolf", "IT", "2022-10-01", "2025-02-28", "group_transfer", false],
        ["13018", "Nicole Brandl", "Marketing", "2020-05-04", "2025-02-28", "resignation", true],
        ["14155", "Patrick Huber", "Production", "2024-10-07", "2025-03-14", "dismissal", false],
        ["10677", "Ursula Ebner", "Quality Control", "1991-10-01", "2025-03-31", "retirement", true],
        ["13720", "Anja Seidel", "Human Resources", "2023-04-01", "2025-03-31", "contract_ended", true],
        ["12490", "Christian Maurer", "Logistics", "2017-06-12", "2025-03-31", "mutual_agreement", true],
        ["13402", "Yusuf Aksoy", "Production", "2022-05-02", "2025-04-15", "resignation", false],
        ["14088", "Laura Steiner", "Sales", "2024-07-15", "2025-04-30", "resignation", true],
        ["10915", "Karl-Heinz Pohl", "Maintenance", "1993-01-04", "2025-04-30", "retirement", false],
        ["12033", "Birgit Lechner", "Accounting", "2013-03-01", "2025-05-09", "deceased", false],
        ["13865", "Tim Schuster", "IT", "2023-11-01", "2025-05-31", "resignation", true],
        ["13611", "Monika Reiter", "Sales", "2023-01-09", "2025-05-31", "mutual_agreement", false],
        ["14230", "Kevin Baumann", "Logistics", "2025-01-13", "2025-06-06", "dismissal", false],
        ["10540", "Gerhard Winkler", "Production", "1989-07-03", "2025-06-30", "retirement", true],
        ["12958", "Julia Hofer", "Marketing", "2020-01-07", "2025-06-30", "resignation", true],
        ["13788", "Omar Haddad", "Production", "2023-07-01", "2025-06-30", "contract_ended", false],
        ["14019", "Vanessa Graf", "Customer Service", "2024-05-02", "2025-06-30", null, false],
        ["13233", "Andreas Pichler", "Research", "2021-09-01", "2025-07-31", "group_transfer", false],
        ["12711", "Sandra Weiss", "Quality Control", "2018-11-05", "2025-07-31", "resignation", true],
        ["14267", "Lukas Berger", "Production", "2025-03-03", "2025-08-08", "resignation", false],
        ["10788", "Ingeborg Haas", "Human Resources", "1992-02-01", "2025-08-31", "retirement", true],
        ["13829", "Milena Petrovic", "Research", "2023-09-01", "2025-08-31", "contract_ended", true],
        ["13096", "Thomas Eder", "Maintenance", "2020-10-01", "2025-08-31", "resignation", false],
        ["12255", "Carmen Ruiz", "Sales", "2015-04-13", "2025-09-15", "dismissal", false],
        ["14301", "Florian Moser", "IT", "2025-04-01", "2025-09-30", "contract_ended", false],
        ["11006", "Walter Schmid", "Production", "1994-06-01", "2025-09-30", "retirement", true],
        ["13480", "Aleksandra Nowak", "Accounting", "2022-08-15", "2025-09-30", "resignation", true],
        ["12604", "Matthias Fink", "Logistics", "2018-02-01", "2025-10-31", "mutual_agreement", true],
        ["14180", "Selina Auer", "Customer Service", "2024-11-18", "2025-10-31", "resignation", true],
        ["13155", "Robert Kainz", "Production", "2021-03-15", "2025-10-31", null, false],
        ["13907", "Hanna Zimmermann", "Marketing", "2024-01-15", "2025-11-30", "resignation", false],
        ["14322", "Dennis Roth", "Production", "2025-05-19", "2025-11-14", "resignation", false],
        ["12817", "Eva Lindner", "Research", "2019-04-01", "2025-11-30", "group_transfer", true],
        ["10399", "Josef Aigner", "Maintenance", "1986-09-01", "2025-12-31", "retirement", true],
        ["13674", "Nina Hartl", "Sales", "2023-02-20", "2025-12-31", "resignation", true],
        ["13990", "Paul Wimmer", "IT", "2024-04-02", "2025-12-31", "contract_ended", false],
        ["12342", "Silvia Marinelli", "Accounting", "2016-01-11", "2025-12-31", "mutual_agreement", false],
        ["10862", "Franz Gruber", "Production", "1992-08-17", "2026-01-31", "retirement", false],
        ["14011", "Deniz Arslan", "Logistics", "2024-04-29", "2026-01-15", "resignation", true],
    ];
    const departures = rows.map(([employeeId, fullName, department, hiredOn, lastDay, reason, exitInterview]) =>
        ({ employeeId, fullName, department, hiredOn, lastDay, reason, exitInterview }));
    departures.sort((a, b) => a.lastDay < b.lastDay ? -1 : a.lastDay > b.lastDay ? 1 : 0);
    return {
        listDepartures({ from, to }) {
            return { departures: departures.filter(d => d.lastDay >= from && d.lastDay <= to) };
        },
    };
}
