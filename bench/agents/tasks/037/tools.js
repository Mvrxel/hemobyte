(now) => {
    const me = "dale@hutchinsyardworks.example";
    const crew = [
        ["in", "Rosa Delgado", "rosa.delgado77@mail.example", "Crew position", "2026-02-23T22:41:00Z",
            "Hello,\n\nI saw your ad for the landscaping crew. I worked two seasons at a nursery in Canby and I know plants well. I can start March 9.\n\nYou can reach me at (971) 555-0163 after 4pm.\n\nThank you,\nRosa Delgado", []],
        ["in", "Tessa Moody", "tmoody@post.example", "Re: Landscaping job", "2026-02-23T19:05:00Z",
            "Oops, forgot my number. It's 971.555.0126. Text is best!\nTessa", []],
        ["in", "Tessa Moody", "tmoody@post.example", "Landscaping job", "2026-02-23T18:52:00Z",
            "Hi there! Is the crew job still open? I have my own truck and 3 years of mowing and hedge work behind me. Looking for 30+ hours a week.\nTessa Moody", []],
        ["in", "Brian Castellano", "bcastellano@mail.example", "Your ad", "2026-02-23T15:30:00Z",
            "Dale, I'm interested. 11 years in irrigation, licensed backflow tester (no. 40718). Asking $28/hr. Call me 503-555-0177.\n\nBrian Castellano\nGresham 97030", ["Castellano_resume.pdf"]],
        ["in", "Kayla Brandt", "kayla.brandt@post.example", "crew help", "2026-02-22T23:14:00Z",
            "Hi, I'm 19 and looking for outdoor work until school starts in September. No experience but I learn quickly and I don't mind the rain. Would love to hear from you!\n\nKayla", []],
        ["out", "Dale Hutchins", me, "Re: Crew member application", "2026-02-22T20:20:00Z",
            "Marcus,\n\nThanks for writing. I'm going through everybody this week and will get back to you.\n\nDale Hutchins\nHutchins Yardworks\n503-555-0100", []],
        ["in", "Marcus Trujillo", "marcus.trujillo@mail.example", "Crew member application", "2026-02-22T17:48:00Z",
            "Good morning,\n\nPlease find my resume attached. I ran a 4-man crew for Evergreen Grounds from 2019 to 2024 and I hold an Oregon pesticide applicator license.\n\nMarcus Trujillo\nPhone: +1 503 555 0151", ["Resume - Marcus Trujillo.pdf"]],
        ["in", "Luis Ortega", "luis.ortega.pdx@post.example", "Re: Job", "2026-02-22T02:37:00Z",
            "Sure, 5035550119. Any time.\nLuis", []],
        ["out", "Dale Hutchins", me, "Re: Job", "2026-02-22T01:10:00Z",
            "Hi Luis, sounds good. What's the best number to call you on?\n\nDale Hutchins\nHutchins Yardworks\n503-555-0100", []],
        ["in", "Luis Ortega", "luis.ortega.pdx@post.example", "Job", "2026-02-21T21:55:00Z",
            "I do pavers, retaining walls and fences. 6 years. I'm in Beaverton and can start right away.\nLuis Ortega", []],
        ["in", "Hank Voorhees", "hvoorhees@mail.example", "Landscape help wanted", "2026-02-21T16:12:00Z",
            "Saw your ad at the feed store. Retired from the county road dept, can run a skid steer and a small excavator. 3 days a week suits me. Home phone (503) 555-0108.\n\nHank Voorhees", []],
        ["in", "Jasmine Coe", "jasminecoe@post.example", "Crew opening", "2026-02-21T03:26:00Z",
            "Hi Dale,\n\nI'm finishing the horticulture certificate at Clackamas in June and could do weekends until then, full time after June 12.\n\nBest,\nJasmine Coe\n1-971-555-0139", ["Jasmine_Coe_CV.pdf", "transcript.pdf"]],
        ["in", "Pete Szymanski", "pete.szymanski@mail.example", "yard work", "2026-02-20T19:33:00Z",
            "Is this W2 or 1099? What do you pay? I've got 15 yrs of tree work and my own saws.\nPete Szymanski", []],
        ["in", "Nadia Farouk", "nadia.farouk@mail.example", "Application: landscaping crew", "2026-02-20T17:01:00Z",
            "Dear Mr. Hutchins,\n\nI would like to apply for the crew position. I have worked for the parks department in Vancouver since 2021 and have a clean driving record.\n\nMy cell is 360 555 0184.\n\nKind regards,\nNadia Farouk", ["Farouk_Nadia.pdf"]],
        ["in", "cody ellison", "codyellison04@post.example", "job", "2026-02-20T05:44:00Z",
            "hey is the job still available im free every day but sunday. 503 555 0192", []],
        ["in", "Andre Whitfield", "a.whitfield@post.example", "Crew job", "2026-02-19T22:09:00Z",
            "Hello, my resume is attached with all my details. I'm available from March 1.\n\nAndre Whitfield", ["whitfield-resume.docx"]],
        ["in", "Sam Okada", "sam.okada@mail.example", "Your ad for crew help", "2026-02-19T18:27:00Z",
            "Hi Dale - 4 years with a design/build firm in Lake Oswego, mostly planting and drip lines. Looking for something closer to home (97045). Reach me at 503.555.0135.\n\nSam", []],
        ["in", "Olivia Crane", "olivia.crane@mail.example", "Interested in crew job", "2026-02-19T15:58:00Z",
            "Hello! I've done garden maintenance for private clients for about 8 years and want steadier hours. My number is (971)555-0110. Mornings are good.\n\nOlivia Crane", []],
        ["in", "Greg Tomlin", "gregtomlin@post.example", "Ad", "2026-02-19T14:40:00Z",
            "Experienced with mowers, blowers, aerators. CDL class B. $25 an hour minimum.\n\nGreg Tomlin, 503-555-0166", []],
    ];
    const customers = [
        ["in", "Marion Pell", "marion.pell@mail.example", "Spring cleanup", "2026-02-23T16:20:00Z",
            "Hi Dale, could you put us down for the last week of March again? Same as last year. 503-555-0123.\nMarion", []],
        ["in", "Willow Creek HOA", "board@willowcreek.example", "Mowing contract 2026", "2026-02-18T20:00:00Z",
            "Attached is the signed contract for 2026.\n\nJudy Lane, Treasurer", ["contract-2026.pdf"]],
    ];
    const build = (rows, prefix) => rows.map(([direction, fromName, fromEmail, subject, sentAt, body, attachments], i) => {
        const out = direction === "out";
        const other = out ? rows.slice(i).filter(r => r[0] === "in")[0] : null;
        const partner = out ? other[2] : fromEmail;
        return {
            id: prefix + (900 - i),
            threadId: "thr_" + partner.split("@")[0],
            direction, fromName, fromEmail,
            toEmail: out ? partner : me,
            subject, body, sentAt, attachments,
        };
    });
    const folders = { "Crew job": build(crew, "msg_c"), "Customers": build(customers, "msg_k"), "Receipts": [] };
    return {
        listMessages({ folder, page = 1 }) {
            const all = folders[folder];
            if (!all) throw new Error("Folder not found: " + folder);
            return {
                messages: all.slice((page - 1) * 10, page * 10).map(m => ({ ...m, attachments: m.attachments.slice() })),
                nextPage: page * 10 < all.length ? page + 1 : null,
            };
        },
    };
}
