(now) => {
    const mailings = [
        ["ml_0642", "Asparagus evening: first announcement", "Regular guests", "draft", null, "Femke"],
        ["ml_0641", "Your knife skills certificate", "Course January", "draft", "2027-02-01T09:00", "Femke"],
        ["ml_0640", "Team outings: menus for 2027", "Companies", "scheduled", "2027-01-18T08:30", "Joris"],
        ["ml_0638", "Bread weekend: what to bring", "Bread weekend", "scheduled", "2027-02-08T10:00", "Femke"],
        ["ml_0637", "Two places left for Valentine's dinner", "Newsletter", "draft", "2027-02-10T16:00", "Joris"],
        ["ml_0636", "Cooking for Valentine's Day", "Newsletter", "scheduled", "2027-01-23T10:00", "Joris"],
        ["ml_0634", "Leftovers masterclass", "Newsletter", "cancelled", "2027-01-28T10:00", "Femke"],
        ["ml_0633", "Happy new year from our kitchen", "Newsletter", "scheduled", "2027-01-04T10:00", "Joris"],
        ["ml_0631", "Survey: which cuisine do you miss?", "Regular guests", "draft", null, "Joris"],
        ["ml_0630", "Knife skills: practical information", "Course January", "scheduled", "2027-01-14T09:00", "Femke"],
        ["ml_0629", "Easter brunch workshop", "Newsletter", "scheduled", "2027-03-09T10:00", "Joris"],
        ["ml_0628", "Summer camp for young cooks", "Parents", "draft", "2027-03-02T10:00", "Femke"],
        ["ml_0626", "Gift vouchers: last chance before Christmas", "Newsletter", "scheduled", "2026-12-21T09:00", "Joris"],
        ["ml_0625", "Closed between Christmas and New Year", "Companies", "scheduled", "2026-12-18T12:00", "Femke"],
        ["ml_0623", "Christmas menu: shopping list", "Christmas menu", "scheduled", "2026-12-19T08:00", "Femke"],
        ["ml_0622", "Recipe: spiced biscuits", "Newsletter", "sent", "2026-12-03T10:00", "Joris"],
        ["ml_0620", "Gift vouchers for Saint Nicholas", "Newsletter", "sent", "2026-11-26T10:00", "Joris"],
        ["ml_0619", "Christmas menu: places available", "Newsletter", "sent", "2026-11-17T10:00", "Femke"],
        ["ml_0617", "Black Friday offer", "Newsletter", "cancelled", "2026-11-27T08:00", "Joris"],
        ["ml_0616", "Game and mushrooms: thank you", "Course November", "sent", "2026-11-09T12:00", "Femke"],
        ["ml_0614", "Winter programme", "Newsletter", "sent", "2026-10-29T10:00", "Joris"],
        ["ml_0611", "Wine evening moved to February", "Wine evening", "scheduled", "2027-02-13T11:00", "Femke"],
        ["ml_0608", "Pasta for beginners: thank you", "Course October", "sent", "2026-10-12T12:00", "Femke"],
        ["ml_0605", "Autumn programme", "Newsletter", "sent", "2026-09-03T10:00", "Joris"],
    ].map(m => ({ id: m[0], subject: m[1], audience: m[2], status: m[3], sendAt: m[4], createdBy: m[5] }));
    const holidays = {
        north: [
            ["Autumn break", "2026-10-10", "2026-10-18"],
            ["Christmas break", "2026-12-19", "2027-01-03"],
            ["Spring break", "2027-02-20", "2027-02-28"],
            ["May break", "2027-04-24", "2027-05-02"],
            ["Summer holidays", "2027-07-10", "2027-08-22"],
        ],
        central: [
            ["Autumn break", "2026-10-17", "2026-10-25"],
            ["Christmas break", "2026-12-19", "2027-01-03"],
            ["Spring break", "2027-02-20", "2027-02-28"],
            ["May break", "2027-04-24", "2027-05-02"],
            ["Summer holidays", "2027-07-17", "2027-08-29"],
        ],
        south: [
            ["Autumn break", "2026-10-17", "2026-10-25"],
            ["Christmas break", "2026-12-19", "2027-01-03"],
            ["Spring break", "2027-02-13", "2027-02-21"],
            ["May break", "2027-04-24", "2027-05-02"],
            ["Summer holidays", "2027-07-24", "2027-09-05"],
        ],
    };
    return {
        listMailings({ status, page = 1 }) {
            const found = mailings.filter(m => !status || m.status === status);
            return {
                mailings: found.slice((page - 1) * 15, page * 15),
                nextPage: page * 15 < found.length ? page + 1 : null,
            };
        },
        getSchoolHolidays({ region, schoolYear }) {
            if (!holidays[region]) throw new Error("Unknown region: " + region);
            if (schoolYear !== "2026-2027") throw new Error("No holidays known for school year " + schoolYear);
            return { region, schoolYear, holidays: holidays[region].map(h => ({ name: h[0], from: h[1], to: h[2] })) };
        },
    };
}
