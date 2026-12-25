(now) => {
    const nowText = "2026-04-17T07:30:00Z";
    const tabs = {
        "Test evening": [
            [2, "Hanne", "Calendar jumps back to today after a booking", "Booked a double for next Saturday, then I was on today again and had to scroll", "Normal", null],
            [3, "Olav", "Same boat can be booked twice", "Per and I both got \"Fjordheks\" for 18:00", "High", null],
            [4, "Olav", "cox seat missing for the eights", "Only eight seats to fill in", "Normal", null],
            [5, "Kristin", "Reminder mail comes twice", "Two mails, one minute apart", "Normal", "BOAT-79"],
            [6, "Per", "Login link does not work from the mail app", "Opens an empty page on my phone. Copying the link works.", "High", null],
            [7, "Hanne", "Boat names cut off on small screens", null, "Low", null],
            [8, "Sindre", "Empty page after cancelling a booking", "The booking is gone but the page stays white", "High", null],
            [9, "Kristin", "Weather box shows yesterday's wind", "Said 3 m/s, it was more like 9", "Low", null],
            [10, "Per", "same boat can be booked twice", "See Olav", "High", null],
            [11, "Tuva", "Damage Report loses the photo", "Took a picture of the scratch, not there after saving", "Normal", null],
            [12, "Sindre", "Juniors can book racing boats", "Logged in as my son and could book \"Stormsvale\"", "High", null],
            [13, "Tuva", "Cannot see who has the boat after me", "Would like to know who is waiting at the dock", null, null],
            [14, "Hanne", "Button says \"Bok\" instead of \"Book\"", null, "Low", null],
            [15, "Magnus", null, null, null, null],
            [16, "Olav", "Times are one hour off in the confirmation mail", "Booked 18:00, mail says 17:00", "High", null],
        ],
        "Winter test": [
            [2, "Tuva", "Reminder mail has no boat name", null, "Normal", "BOAT-44"],
            [3, "Per", "Cannot change the crew after booking", "Have to cancel and start again", "High", "BOAT-45"],
            [4, "Sindre", "Empty page after cancelling a booking", null, "High", "BOAT-46"],
        ],
    };
    const columns = ["Found by", "Title", "What happened", "Priority", "Issue"];
    const issues = [
        ["BOAT-86", "task", "Ask the harbour office for the new dock plan", "normal", "open", "Ingrid", "2026-04-14T18:20:00Z"],
        ["BOAT-85", "bug", "Search field covers the menu on tablets", "low", "open", "Tuva", "2026-04-12T09:41:00Z"],
        ["BOAT-84", "idea", "Show the water level on the start page", "low", "open", "Per", "2026-04-11T16:05:00Z"],
        ["WEB-31", "bug", "Photo gallery shows the summer party twice", "low", "open", "Hanne", "2026-04-10T11:13:00Z"],
        ["BOAT-83", "bug", "New members cannot set a password", "urgent", "closed", "Ingrid", "2026-04-09T07:52:00Z"],
        ["BOAT-82", "task", "Add the two new singles to the boat list", "normal", "open", "Ingrid", "2026-04-08T19:30:00Z"],
        ["BOAT-81", "bug", "Repairs page forgets the filter", "low", "open", "Magnus", "2026-04-06T13:28:00Z"],
        ["BOAT-80", "idea", "Book a boat for a whole weekend", "normal", "open", "Olav", "2026-04-04T10:17:00Z"],
        ["BOAT-79", "bug", "Reminder mails are sent twice", "normal", "open", "Ingrid", "2026-04-02T06:58:00Z"],
        ["BOAT-78", "bug", "Oars are missing in the printed list", "low", "open", "Kristin", "2026-03-30T17:44:00Z"],
        ["BOAT-77", "task", "Write a short guide for new members", "normal", "open", "Ingrid", "2026-03-28T12:09:00Z"],
        ["WEB-30", "task", "New opening hours for the summer", "normal", "open", "Ingrid", "2026-03-27T08:36:00Z"],
        ["BOAT-76", "idea", "Waiting list for popular boats", "normal", "open", "Tuva", "2026-03-25T20:02:00Z"],
        ["BOAT-75", "bug", "Damage report loses the photo", "normal", "open", "Magnus", "2026-03-23T15:51:00Z"],
        ["BOAT-74", "bug", "Crew list is sorted by first name only", "low", "open", "Kristin", "2026-03-21T09:33:00Z"],
        ["BOAT-73", "bug", "Statistics count cancelled trips", "normal", "open", "Per", "2026-03-19T18:47:00Z"],
        ["BOAT-72", "task", "Move the old bookings to the archive", "low", "open", "Ingrid", "2026-03-15T14:26:00Z"],
        ["BOAT-71", "bug", "Page is slow on Sunday evenings", "normal", "closed", "Olav", "2026-03-12T21:10:00Z"],
        ["BOAT-70", "idea", "Colour for boats that need a cox", "low", "open", "Hanne", "2026-03-10T07:39:00Z"],
        ["BOAT-69", "bug", "Notes with line breaks look odd", "low", "open", "Tuva", "2026-03-08T16:55:00Z"],
        ["BOAT-68", "bug", "Old boat \"Havgule\" can still be booked", "normal", "open", "Magnus", "2026-03-05T10:22:00Z"],
        ["BOAT-67", "task", "Get a second person to look after the app", "normal", "open", "Ingrid", "2026-03-01T19:08:00Z"],
        ["BOAT-66", "bug", "Guests get reminders for the members' meeting", "low", "open", "Per", "2026-02-26T12:31:00Z"],
        ["BOAT-65", "idea", "Export trips to a spreadsheet", "low", "open", "Kristin", "2026-02-22T17:14:00Z"],
        ["BOAT-64", "bug", "Cox seat missing for the eights", "normal", "open", "Sindre", "2026-02-18T08:49:00Z"],
        ["BOAT-61", "bug", "Trip length accepts letters", "low", "open", "Magnus", "2026-02-09T13:03:00Z"],
        ["BOAT-58", "idea", "Dark colours for early mornings", "low", "open", "Olav", "2026-01-30T06:27:00Z"],
        ["BOAT-52", "bug", "Boat names cut off on small screens", "low", "open", "Hanne", "2026-01-11T20:40:00Z"],
        ["BOAT-46", "bug", "Empty page after cancelling a booking", "urgent", "closed", "Sindre", "2025-12-04T18:15:00Z"],
        ["BOAT-45", "bug", "Cannot change the crew after booking", "urgent", "closed", "Per", "2025-12-04T18:12:00Z"],
        ["BOAT-44", "bug", "Reminder mail has no boat name", "normal", "closed", "Tuva", "2025-12-04T18:09:00Z"],
        ["WEB-19", "bug", "Contact form does not send", "urgent", "closed", "Kristin", "2025-11-20T09:56:00Z"],
    ].map(i => ({
        key: i[0], project: i[0].split("-")[0], type: i[1], title: i[2], description: null, priority: i[3], status: i[4], reporter: i[5], createdAt: i[6],
    }));
    const nextNumber = { BOAT: 87, WEB: 32 };
    const getTab = tab => {
        if (!tabs[tab]) throw new Error("No tab with the name \"" + tab + "\"");
        return tabs[tab];
    };
    return {
        readBugSheet({ tab }) {
            return {
                tab,
                rows: getTab(tab).map(r => ({ row: r[0], foundBy: r[1], title: r[2], whatHappened: r[3], priority: r[4], issue: r[5] })),
            };
        },
        writeCells({ tab, cells }) {
            const rows = getTab(tab);
            if (cells.length > 10) throw new Error("Too many cells: at most 10 per call");
            for (const c of cells) {
                if (columns.indexOf(c.column) < 0) throw new Error("No such column: " + c.column);
                if (!rows.some(r => r[0] === c.row)) throw new Error("No such row: " + c.row);
            }
            for (const c of cells) rows.find(r => r[0] === c.row)[columns.indexOf(c.column) + 1] = c.value;
            return { updatedCells: cells.length };
        },
        listIssues({ project, status, page = 1 }) {
            const found = issues.filter(i => i.project === project && (!status || i.status === status));
            return { issues: found.slice((page - 1) * 20, page * 20).map(i => ({ ...i })), nextPage: page * 20 < found.length ? page + 1 : null };
        },
        createIssue({ project, type, title, description, priority }) {
            if (!nextNumber[project]) throw new Error("No such project: " + project);
            if (!title) throw new Error("An issue needs a title");
            const issue = {
                key: project + "-" + nextNumber[project]++,
                project, type, title, description: description || null, priority, status: "open", reporter: "Ingrid", createdAt: nowText,
            };
            issues.unshift(issue);
            return { ...issue };
        },
    };
}
