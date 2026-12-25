(now) => {
    const fa = (courseDate, provider = "Red Cross") => ({ type: "first_aid", courseDate, provider });
    const lg = (courseDate, provider = "Red Cross") => ({ type: "lifeguard", courseDate, provider });
    const si = (courseDate) => ({ type: "swim_instructor", courseDate, provider: "Red Cross" });
    const staff = [
        ["Ava Dominguez", "lifeguard", true, "585-555-0102", 2025, [lg("2025-04-27"), fa("2025-04-26")]],
        ["Marcus Bell", "lifeguard", true, "585-555-0117", 2023, [fa("2024-05-11"), lg("2024-05-12"), fa("2026-03-14", "Town of Penfield")]],
        ["Zoe Baptiste", "lifeguard", true, null, 2025, [fa("2025-06-07"), lg("2025-06-08")]],
        ["Ethan Brody", "lifeguard", true, "585-555-0123", 2022, [fa("2022-05-14"), lg("2022-05-15"), fa("2024-06-08"), lg("2024-06-09")]],
        ["Karen Dufresne", "manager", true, "585-555-0100", 2014, [{ type: "pool_operator", courseDate: "2023-04-18", provider: "NSPF" }, fa("2023-05-20")]],
        ["Noah Feldman", "lifeguard", true, "585-555-0131", 2025, [lg("2025-05-18")]],
        ["Priscilla Grant", "front_desk", true, "585-555-0133", 2021, []],
        ["Owen Halvorsen", "lifeguard", true, "585-555-0138", 2024, [fa("2024-03-16", "Town of Penfield"), lg("2024-05-12")]],
        ["Isaac Jarvis", "swim_instructor", true, "585-555-0140", 2023, [si("2023-04-02"), fa("2024-04-20")]],
        ["Liam Kowalski", "lifeguard", true, "585-555-0144", 2026, []],
        ["Maya Lindqvist", "lifeguard", true, "585-555-0146", 2024, [fa("2024-05-11"), lg("2024-05-12")]],
        ["Sofia Marchetti", "lifeguard", true, "585-555-0149", 2023, [fa("2023-06-03"), lg("2025-05-18")]],
        ["Tyler Nakamura", "lifeguard", true, null, 2024, [fa("2024-04-20"), lg("2024-05-12")]],
        ["Grace Okafor", "lifeguard", true, "585-555-0155", 2023, [fa("2023-06-03"), lg("2023-06-04"), fa("2025-06-07"), lg("2025-06-08")]],
        ["Dylan Prescott", "lifeguard", false, "585-555-0158", 2022, [fa("2022-05-14"), lg("2022-05-15")]],
        ["Jackson Reeves", "lifeguard", true, "585-555-0162", 2024, [fa("2024-05-18"), lg("2024-05-19")]],
        ["Chloe Renner", "lifeguard", true, "585-555-0165", 2026, [fa("2026-03-14", "Town of Penfield")]],
        ["Amy Sandoval", "swim_instructor", true, "585-555-0169", 2020, [si("2024-03-10"), fa("2025-04-26")]],
        ["Lily Tran", "lifeguard", true, "585-555-0174", 2024, [fa("2024-03-16", "Town of Penfield"), lg("2024-05-12"), fa("2026-03-14", "Town of Penfield")]],
        ["Hannah Voss", "lifeguard", false, null, 2023, [fa("2023-06-03"), lg("2023-06-04")]],
        ["Caleb Winters", "lifeguard", true, "585-555-0181", 2025, [fa("2025-05-10"), lg("2025-05-18")]],
        ["Joan Zielinski", "front_desk", false, "585-555-0186", 2019, [fa("2019-05-11")]],
    ].map(([name, role, active, phone, firstSeason, certificates], i) => (
        { id: "S-" + (1040 + i * 3), name, role, active, phone, firstSeason, certificates }
    )).sort((a, b) => (a.name.split(" ")[1] < b.name.split(" ")[1] ? -1 : 1));
    return {
        listStaff() {
            return staff.map(s => ({ ...s, certificates: s.certificates.map(c => ({ ...c })) }));
        },
    };
}
