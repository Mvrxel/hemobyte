(now) => {
    const members = [
        { id: "m_01", name: "Ines Carvalho", role: "Founder, product", email: "ines@tableside.example", active: true },
        { id: "m_02", name: "Pedro Almeida", role: "Developer", email: "pedro@tableside.example", active: true },
        { id: "m_03", name: "Lotte Jansen", role: "Developer", email: "lotte@tableside.example", active: true },
        { id: "m_04", name: "Samir Haddad", role: "Developer", email: "samir@tableside.example", active: true },
        { id: "m_05", name: "Greta Lund", role: "Support", email: "greta@tableside.example", active: true },
        { id: "m_06", name: "Bram Peeters", role: "Developer", email: "bram@tableside.example", active: false },
    ];
    const tickets = [
        ["MENU-398", "Undo when a dish is deleted", "feature", "done", "1.7", "m_02", 3, "2026-03-19T14:02:00Z"],
        ["MENU-405", "Menu page is slow with many photos", "bug", "done", "1.7", "m_04", 5, "2026-03-27T10:41:00Z"],
        ["MENU-412", "Opening hours on the menu page", "feature", "done", "1.8", "m_02", 3, "2026-04-14T09:20:00Z"],
        ["MENU-415", "Prices with three digits are cut off", "bug", "done", "1.8", "m_03", 1, "2026-04-15T15:33:00Z"],
        ["MENU-417", "Daily specials that hide themselves in the evening", "feature", "done", "1.8", "m_04", 5, "2026-04-28T11:07:00Z"],
        ["MENU-420", "Menus in Dutch and French", "feature", "done", "1.8", "m_02", 8, "2026-04-30T16:45:00Z"],
        ["MENU-423", "Loyalty stamps", "feature", "wont_do", "1.8", null, null, "2026-04-09T08:12:00Z"],
        ["MENU-426", "QR code is blurry when printed large", "bug", "done", "1.8", "m_04", 2, "2026-04-21T13:50:00Z"],
        ["MENU-429", "Wine list with vintages", "feature", "todo", "1.9", "m_03", 5, "2026-04-20T09:00:00Z"],
        ["MENU-431", "Print menu in two columns", "feature", "done", "1.8", "m_03", 3, "2026-05-05T17:18:00Z"],
        ["MENU-433", "Search does not find dishes with accents", "bug", "done", "1.8", "m_02", 2, "2026-04-24T10:26:00Z"],
        ["MENU-436", "Remember the last table number", "feature", "done", "1.8", "m_03", 2, "2026-04-29T14:39:00Z"],
        ["MENU-438", "Copy a menu to another location", "feature", "done", "1.8", "m_04", 5, "2026-05-04T12:55:00Z"],
        ["MENU-440", "Price list for takeaway", "feature", "done", "1.8", "m_01", 2, "2026-05-06T19:31:00Z"],
        ["MENU-441", "Wrong VAT on alcohol-free beer", "bug", "in_review", "1.8", "m_02", 1, "2026-05-06T15:04:00Z"],
        ["MENU-443", "Clean up old test restaurants", "chore", "done", "1.8", "m_04", 1, "2026-05-01T08:47:00Z"],
        ["MENU-446", "Allergen icons on the kids' menu", "feature", "done", "1.8", "m_03", 2, "2026-05-06T09:15:00Z"],
        ["MENU-449", "Guests can rate a dish", "feature", "todo", "1.9", null, 8, "2026-04-22T10:10:00Z"],
        ["MENU-450", "Photos turned sideways after upload", "bug", "in_progress", "1.8", "m_04", 3, "2026-05-06T16:22:00Z"],
        ["MENU-452", "New picture on the start page", "chore", "done", "1.8", null, null, "2026-05-05T11:36:00Z"],
        ["MENU-455", "Waiter call button beeps twice", "bug", "done", "1.8", "m_02", 1, "2026-05-06T13:28:00Z"],
        ["MENU-457", "Table map for the terrace", "feature", "todo", null, null, null, "2026-05-06T18:00:00Z"],
    ].map(t => ({ key: t[0], title: t[1], kind: t[2], status: t[3], milestone: t[4], assigneeId: t[5], estimatePoints: t[6], updatedAt: t[7] }));
    // Newest first.
    const pullRequests = [
        [688, "Takeaway prices", "m_01", "open", ["MENU-440"], "takeaway-prices", "2026-05-06T19:24:00Z", null],
        [687, "Correct VAT for alcohol-free beer", "m_02", "open", ["MENU-441"], "vat-beer", "2026-05-06T14:58:00Z", null],
        [686, "Beep once", "m_02", "merged", ["MENU-455"], "beep-once", "2026-05-06T11:40:00Z", "2026-05-06T13:27:00Z"],
        [685, "Update the translations", "m_02", "merged", [], "texts-may", "2026-05-05T15:12:00Z", "2026-05-05T15:30:00Z"],
        [684, "Two columns for the printed menu", "m_03", "open", ["MENU-431"], "print-columns", "2026-05-05T09:03:00Z", null],
        [683, "Turn photos the right way up", "m_04", "open", ["MENU-450"], "photo-turn", "2026-05-04T16:49:00Z", null],
        [682, "Copy menus between locations", "m_04", "closed", ["MENU-438"], "copy-menu", "2026-05-04T10:15:00Z", null],
        [681, "Remove old test restaurants", "m_04", "merged", ["MENU-443"], "test-data", "2026-04-30T14:20:00Z", "2026-05-01T08:46:00Z"],
        [680, "Dutch and French menus, second part", "m_02", "merged", ["MENU-420"], "languages-2", "2026-04-29T13:37:00Z", "2026-04-30T16:44:00Z"],
        [679, "Keep the last table number", "m_03", "merged", ["MENU-436"], "last-table", "2026-04-28T15:55:00Z", "2026-04-29T14:38:00Z"],
        [678, "Hide specials after closing time", "m_04", "merged", ["MENU-417"], "daily-specials", "2026-04-27T09:29:00Z", "2026-04-28T11:06:00Z"],
        [677, "Newer version of the photo service", "m_04", "closed", [], "photo-service", "2026-04-24T12:18:00Z", null],
        [676, "Find dishes with accents", "m_02", "merged", ["MENU-433"], "accents", "2026-04-23T17:01:00Z", "2026-04-24T10:25:00Z"],
        [675, "Dutch and French menus", "m_02", "merged", ["MENU-420"], "languages", "2026-04-22T08:44:00Z", "2026-04-23T09:10:00Z"],
        [674, "Sharp QR codes at any size", "m_04", "merged", ["MENU-426"], "qr-sharp", "2026-04-20T16:32:00Z", "2026-04-21T13:49:00Z"],
        [673, "QR codes as large pictures", "m_04", "closed", ["MENU-426"], "qr-large", "2026-04-17T11:05:00Z", null],
        [672, "Tidy the style sheets", "m_03", "merged", [], "styles", "2026-04-16T10:22:00Z", "2026-04-16T14:51:00Z"],
        [671, "Room for long prices", "m_03", "merged", ["MENU-415"], "long-prices", "2026-04-15T13:47:00Z", "2026-04-15T15:32:00Z"],
        [670, "Faster tests", "m_02", "merged", [], "faster-tests", "2026-04-14T15:09:00Z", "2026-04-15T08:03:00Z"],
        [669, "Fix a typo in the invoice mail", "m_05", "merged", [], "invoice-typo", "2026-04-14T09:58:00Z", "2026-04-14T10:30:00Z"],
        [668, "Show opening hours", "m_02", "merged", ["MENU-412"], "opening-hours", "2026-04-13T12:40:00Z", "2026-04-14T09:19:00Z"],
        [667, "Hotfix for the payment page", "m_04", "merged", [], "payment-hotfix", "2026-04-10T07:52:00Z", "2026-04-10T08:05:00Z"],
        [666, "Loyalty stamps, sketch", "m_06", "closed", ["MENU-423"], "loyalty", "2026-04-02T14:16:00Z", null],
        [665, "Release 1.7", "m_01", "merged", [], "release-1.7", "2026-03-31T09:00:00Z", "2026-03-31T09:12:00Z"],
        [664, "Pictures for the start page, ideas", "m_06", "closed", [], "start-page", "2026-03-30T13:25:00Z", null],
        [663, "Allergen icons", "m_03", "merged", ["MENU-391"], "allergens", "2026-03-27T15:44:00Z", "2026-03-30T08:20:00Z"],
        [662, "Load photos later", "m_04", "merged", ["MENU-405"], "lazy-photos", "2026-03-26T11:31:00Z", "2026-03-27T10:40:00Z"],
        [661, "Small fixes for the back office", "m_06", "merged", [], "back-office", "2026-03-24T16:08:00Z", "2026-03-25T09:14:00Z"],
        [660, "Bring back deleted dishes", "m_02", "merged", ["MENU-398"], "undo-delete", "2026-03-18T10:53:00Z", "2026-03-19T14:01:00Z"],
    ].map(p => ({ number: p[0], title: p[1], authorId: p[2], state: p[3], ticketKeys: p[4], branch: p[5], createdAt: p[6], mergedAt: p[7] }));
    const messages = [];
    return {
        listTickets({ milestone, status }) {
            return { tickets: tickets.filter(t => t.milestone === milestone && (!status || t.status === status)) };
        },
        listPullRequests({ state, page = 1 }) {
            const found = pullRequests.filter(p => !state || p.state === state);
            return { pullRequests: found.slice((page - 1) * 25, page * 25), nextPage: page * 25 < found.length ? page + 1 : null };
        },
        listMembers() {
            return { members };
        },
        sendDirectMessage({ memberId, text }) {
            const member = members.find(m => m.id === memberId);
            if (!member) throw new Error("Member not found: " + memberId);
            if (!member.active) throw new Error("Member is not active: " + memberId);
            if (!text) throw new Error("Message text is empty");
            messages.push({ memberId, text });
            return { messageId: "msg_" + (90417 + messages.length), sentAt: "2026-05-07T08:40:00Z" };
        },
    };
}
