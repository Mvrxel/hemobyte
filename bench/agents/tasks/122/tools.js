(now) => {
    // direction, number, time, seconds, result, voicemail
    const days = {
        "2026-01-19": [
            ["inbound", "+353875550152", "09:14:20", 0, "missed", null],
            ["outbound", "+353875550152", "09:40:05", 131, "answered", null],
            ["inbound", "+353915550166", "11:02:48", 74, "answered", null],
            ["inbound", "+353875550199", "15:27:31", 21, "voicemail", "Hi Declan, Padraig here, the new valve is holding up grand. Thanks again."],
            ["outbound", "+353915550190", "16:05:12", 203, "answered", null],
        ],
        "2026-01-20": [
            ["inbound", "+353875550118", "07:52:10", 0, "missed", null],
            ["inbound", "+353915550121", "08:05:33", 142, "answered", null],
            ["outbound", "+353915550190", "08:20:47", 65, "answered", null],
            ["inbound", "+353875550245", "08:31:02", 34, "voicemail", "Hello, I have a leaking tap in the yard, I got your number from the notice board in the shop. Could you ring me back please."],
            ["inbound", "+353875550118", "08:47:29", 0, "missed", null],
            ["inbound", "+353915550144", "09:02:15", 0, "missed", null],
            ["outbound", "+353915550144", "09:15:51", 215, "answered", null],
            ["inbound", "+353875550187", "09:30:08", 118, "answered", null],
            ["inbound", "+353915550173", "09:58:40", 0, "missed", null],
            ["inbound", "+353875550131", "10:06:22", 96, "answered", null],
            ["inbound", "+353875550187", "10:22:57", 0, "missed", null],
            ["inbound", "+353915550190", "10:40:19", 18, "voicemail", "Declan, the shower tray is in, you can collect it any time before five."],
            ["outbound", "+353915550190", "11:05:36", 0, "no_answer", null],
            ["inbound", "+35315550312", "11:12:44", 0, "missed", null],
            ["inbound", null, "11:31:05", 12, "answered", null],
            ["inbound", "+353875550152", "11:48:30", 0, "missed", null],
            ["inbound", "+353875550152", "12:15:03", 184, "answered", null],
        ],
    };
    const contacts = [
        ["Aoife Lydon", [["mobile", "+353875550104"]], "aoife.lydon@eirpost.example", "14 Father Griffin Road, Galway", null],
        ["Corrib Bathrooms (trade counter)", [["work", "+353915550190"]], "trade@corribbathrooms.example", "Liosban Industrial Estate, Galway", "Account 20077"],
        ["Dermot Keady", [["home", "+353915550112"], ["mobile", "+353875550160"]], null, "Barna", "Oil boiler, service every October"],
        ["Eileen Hession", [["home", "+353915550166"]], null, "Claregalway", "Ring after ten"],
        ["Janet Mulkerrin", [["mobile", "+353875550187"]], "janet.mulkerrin@eirpost.example", "3 Shore Road, Oranmore", "New bathroom, start 2 February"],
        ["Kilcolgan National School", [["work", "+353915550121"]], "office@kilcolganns.example", "Kilcolgan", null],
        ["Martin Faherty", [["work", "+353915550144"], ["mobile", "+353875550109"]], "stay@bayviewbnb.example", "Bay View B&B, Salthill", "Six guest rooms"],
        ["Nuala Cooke", [["mobile", "+353875550128"]], null, "Moycullen", null],
        ["Padraig Naughton", [["mobile", "+353875550199"]], null, "Spiddal", "Expansion valve replaced in January"],
        ["Rukhsana Iqbal", [["home", "+353915550173"], ["mobile", "+353875550131"]], "rukhsana.iqbal@eirpost.example", "22 Newcastle Park, Galway", null],
        ["Sheila Concannon", [["mobile", "+353875550118"]], null, "Kinvara", "Prefers a call to a text"],
        ["Tom Geraghty", [["mobile", "+353875550152"]], "tom@geraghtyjoinery.example", "Athenry", "Joiner, passes on jobs"],
        ["Westside Heating Supplies", [["work", "+353915550138"]], "orders@westsideheating.example", "Westside, Galway", null],
    ].map(([name, phones, email, address, notes], i) => ({
        id: "ct_" + (310 + i * 9), name, phones: phones.map(([label, number]) => ({ label, number })), email, address, notes,
    }));

    return {
        listCalls({ date }) {
            const calls = (days[date] || []).map(([direction, number, time, durationSeconds, result, voicemailText], i) => ({
                id: "call_" + date.slice(5, 7) + date.slice(8, 10) + "_" + (101 + i), direction, number, startedAt: date + "T" + time + "Z", durationSeconds, result, voicemailText,
            }));
            return { calls };
        },
        listContacts({ search }) {
            if (!search) return { contacts };
            const part = search.toLowerCase();
            return { contacts: contacts.filter(c => [c.name, c.notes || "", ...c.phones.map(p => p.number)].some(text => text.toLowerCase().includes(part))) };
        },
    };
}
