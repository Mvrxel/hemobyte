(now) => {
    const me = { name: "Ruben Vos", email: "ruben@vlotkits.example" };
    const people = {
        hilde: { name: "Hilde Janssen", email: "hilde.janssen@telenet.example" },
        bram: { name: "Bram Kuipers", email: "bramkuipers@gmail.example" },
        yasmin: { name: "Yasmin Aydin", email: "yasmin.aydin@outlook.example" },
        dieter: { name: "Dieter Hoffmann", email: "d.hoffmann@web.example" },
        margriet: { name: "Margriet Postma", email: "margriet.postma@ziggo.example" },
        owen: { name: "Owen Pritchard", email: "owen@pritchard.example" },
        sofie: { name: "Sofie Claes", email: "sofie.claes@gmail.example" },
        lars: { name: "Lars Nygaard", email: "lars.nygaard@nygaardbygg.example" },
        chiara: { name: "Chiara Fontana", email: "chiara.fontana@libero.example" },
        joost: { name: "Joost van Leeuwen", email: "joost.vanleeuwen@kpnmail.example" },
        petra: { name: "Petra Simkova", email: "petra.simkova@seznam.example" },
        ahmed: { name: "Ahmed Rahimi", email: "a.rahimi@gmail.example" },
        nele: { name: "Nele Wouters", email: "nele.wouters@telenet.example" },
        frank: { name: "Frank Bosman", email: "frank.bosman@bosmanfietsen.example" },
    };
    const subject = "Flickering display: two questions";
    const question = person => [
        "Hi " + person.name.split(" ")[0] + ",",
        "",
        "Thanks for telling me about the flickering display. I think I know what it is, but I need two things from you:",
        "",
        "1. The serial number of the motor. It is printed on the underside and looks like VK-23-00001.",
        "2. The firmware version. On the display go to Menu, then Info. It looks like 2.0.0.",
        "",
        "Best,",
        "Ruben",
    ];
    const quoted = person => question(person).map(line => (line ? "> " + line : ">")).join("\n");
    const english = person => "\n\nOn Mon, 14 Sep 2026 at 09:12, Ruben Vos <ruben@vlotkits.example> wrote:\n" + quoted(person);
    const german = person => "\n\nAm 14.09.2026 um 09:12 schrieb Ruben Vos:\n" + quoted(person);
    const plain = person => "\n\n-----Original Message-----\nFrom: Ruben Vos <ruben@vlotkits.example>\nSent: Monday, 14 September 2026 09:12\nTo: " + person.name + "\nSubject: " + subject + "\n\n" + question(person).join("\n");

    // person, date, subject, own text, quote, attachments
    const rows = [
        ["hilde", "2026-09-14T08:02:00Z", "Re: " + subject, "Hi Ruben,\n\nSerial number VK-24-00318, firmware 2.1.4.\n\nGreetings,\nHilde", english, []],
        ["bram", "2026-09-14T09:40:00Z", "Re: " + subject, "vk-24-00452 and the display says v2.1.3\n\nSent from my phone", english, []],
        ["yasmin", "2026-09-14T13:27:00Z", "RE: " + subject, "Hello,\n\nSerial number: VK2400127\nFirmware: 2.1.4\n\nHope this helps!\nYasmin", plain, []],
        ["dieter", "2026-09-14T15:05:00Z", "AW: " + subject, "Hallo Ruben,\n\non the motor it says VK 23 00871. Firmware is V 2.0.9.\n\nBest regards\nDieter Hoffmann\nTel. 0221 5550143", german, []],
        ["margriet", "2026-09-15T05:50:00Z", "Re: " + subject, "Hi Ruben, the serial number is VK-24-00290. I can't get into the menu, it goes dark as soon as I press the button. Could you ring me?\n\nMargriet", english, []],
        ["owen", "2026-09-15T07:33:00Z", "Re: " + subject, "Morning Ruben,\n\n2.1.4 is the version. The motor is behind the mudguard on my bike, so I'll get you the number once I've had that off.\n\nCheers,\nOwen", english, []],
        ["sofie", "2026-09-15T10:10:00Z", "Re: " + subject, "Hi,\n\nit is VK-23-00655 and firmware 2.0.9.\n\nSofie", english, []],
        ["lars", "2026-09-16T04:45:00Z", "SV: " + subject, "Hi Ruben,\n\nMotor VK-24-00033, firmware version 2.1.3. It only flickers when the front light is on.\n\nRegards,\nLars Nygaard\nNygaard Bygg AS", plain, []],
        ["chiara", "2026-09-16T12:31:00Z", "Re: " + subject, "Ciao Ruben, here is a photo of the sticker and one of the screen. I hope you can read them!\n\nChiara", english, [{ fileName: "IMG_2207.jpg", sizeBytes: 2841133 }, { fileName: "IMG_2208.jpg", sizeBytes: 3010422 }]],
        ["sofie", "2026-09-16T16:20:00Z", "Re: " + subject, "Sorry, I misread it in the shed. The serial number is VK-23-00665.\n\nSofie", english, []],
        ["joost", "2026-09-17T18:04:00Z", "Re: " + subject, "Hello Ruben,\n\nThe serial number is VK-24-00509.\nFirmware: 2.1.4\n\nThe kit has done 1840 km, if that helps.\n\nJoost", english, []],
        ["petra", "2026-09-18T06:55:00Z", "Re: " + subject, "Hello Ruben, where on the motor is the number exactly? I only see a sticker with a bar code.\n\nPetra", english, []],
        ["petra", "2026-09-19T09:16:00Z", "Re: " + subject, "Found it, it was under the dirt. VK 24 00076, and the firmware is 2.1.2.\n\nPetra", english, []],
        ["ahmed", "2026-09-20T19:42:00Z", "Re: " + subject, "Serial VK-23-00912\nFirmware 2.0.9\n\nThanks, Ahmed", english, []],

        ["hilde", "2026-09-10T17:21:00Z", "Display flickers", "Hello, the display of my kit started to flicker last week. Is that covered by the warranty?\n\nHilde Janssen", null, []],
        ["owen", "2026-09-11T06:08:00Z", "Screen trouble", "Hi, the screen keeps blinking on and off when I'm riding. Any idea?\n\nOwen", null, []],
        ["joost", "2026-09-12T10:59:00Z", "Problem with the display", "Dear Vlot Kits, my display flickers since the last update to 2.1.4. Before that it was fine.\n\nJoost van Leeuwen", null, []],
        ["frank", "2026-09-15T11:45:00Z", "Ten kits for October", "Hi Ruben, could you do ten 250 W kits for us by the middle of October? Same price as in spring?\n\nFrank Bosman", null, []],
        ["nele", "2026-09-17T07:30:00Z", "Battery does not charge", "Hello, the battery of my kit (motor VK-24-00610) no longer charges. The light on the charger stays green.\n\nNele Wouters", null, []],
        ["frank", "2026-09-18T13:12:00Z", "Re: Ten kits for October", "Great, please send the invoice to the shop.\n\nFrank", null, [{ fileName: "order-bosman-0918.pdf", sizeBytes: 88210 }]],
    ];
    const inbox = rows.map(([who, date, title, text, quote, attachments], i) => ({
        id: "m_" + (5210 + i * 7), threadId: "t_" + who + (quote ? "_1" : "_2"), from: people[who], to: [me], subject: title, date,
        text: text + (quote ? quote(people[who]) : ""), attachments, read: date < "2026-09-20T00:00:00Z",
    }));
    const sent = Object.keys(people).filter(who => who !== "nele" && who !== "frank").map((who, i) => ({
        id: "m_" + (5101 + i * 7), threadId: "t_" + who + "_1", from: me, to: [people[who]], subject, date: "2026-09-14T07:12:" + (10 + i * 3) + "Z",
        text: question(people[who]).join("\n"), attachments: [], read: true,
    }));
    const folders = { inbox, sent };
    for (const name of ["inbox", "sent"]) folders[name].sort((a, b) => (a.date < b.date ? 1 : -1));

    return {
        searchMail({ folder, subject: words, from, after, page = 1 }) {
            if (!folders[folder]) throw new Error("Unknown folder: " + folder);
            const has = (text, part) => text.toLowerCase().includes(part.toLowerCase());
            const found = folders[folder].filter(m =>
                (!words || has(m.subject, words)) && (!from || has(m.from.name + " " + m.from.email, from)) && (!after || m.date > after));
            return { mails: found.slice((page - 1) * 10, page * 10), totalCount: found.length, nextPage: page * 10 < found.length ? page + 1 : null };
        },
    };
}
