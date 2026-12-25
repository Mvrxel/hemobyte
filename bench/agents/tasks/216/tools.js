(now) => {
    const family = [
        { id: "u_nadia", name: "Nadia", role: "parent" },
        { id: "u_tom", name: "Tom", role: "parent" },
        { id: "u_elif", name: "Elif", role: "child" },
        { id: "u_jonah", name: "Jonah", role: "child" },
        { id: "u_bernd", name: "Grandpa Bernd", role: "other" },
    ];
    const lists = [
        { id: "l_81", name: "Shopping", createdAt: "2024-11-02T09:00:00Z", archived: false },
        { id: "l_94", name: "Summer holiday", createdAt: "2026-05-17T18:22:00Z", archived: true },
        { id: "l_97", name: "Move to Elm Road", createdAt: "2026-06-28T20:41:00Z", archived: false },
        { id: "l_99", name: "Back to school", createdAt: "2026-08-09T10:15:00Z", archived: false },
    ];
    const item = (id, text, names, dueOn, doneAt) => ({
        id: "i_" + id, text: text, assignedTo: names.map(n => "u_" + n), dueOn: dueOn, doneAt: doneAt,
    });
    const items = {
        l_81: [
            item(2210, "Milk", ["tom"], null, null),
            item(2211, "Cat food", ["tom"], null, null),
            item(2212, "Packing tape", [], null, "2026-08-15T11:02:00Z"),
        ],
        l_94: [
            item(1902, "Book the ferry", ["nadia"], "2026-05-31", "2026-05-24T19:12:00Z"),
            item(1903, "Air the tent", ["tom", "jonah"], "2026-07-10", "2026-07-11T15:30:00Z"),
        ],
        l_97: [
            item(2001, "Book the removal van", ["nadia"], "2026-07-05", "2026-07-02T08:30:00Z"),
            item(2002, "Give notice on the flat", ["tom"], "2026-06-30", "2026-06-29T17:05:00Z"),
            item(2003, "Collect boxes from the supermarket", ["tom", "elif"], "2026-07-31", "2026-07-25T12:48:00Z"),
            item(2004, "Post redirection", ["nadia"], "2026-08-20", null),
            item(2005, "New address for bank, doctor and insurance", ["nadia"], "2026-08-28", null),
            item(2006, "Cancel the old internet contract", ["tom"], "2026-07-31", "2026-07-30T20:11:00Z"),
            item(2007, "Order internet for Elm Road", ["tom"], "2026-08-05", "2026-08-06T18:40:00Z"),
            item(2008, "Sort out the cellar", ["tom", "bernd"], "2026-08-22", null),
            item(2009, "Pack the books", ["elif"], "2026-08-23", null),
            item(2010, "Pack own room", ["elif", "jonah"], "2026-08-27", null),
            item(2011, "Pack the kitchen", ["nadia", "tom"], "2026-08-28", null),
            item(2012, "Sell the old wardrobe", ["nadia"], "2026-08-15", null),
            item(2013, "Take down the lamps", ["tom"], "2026-08-28", null),
            item(2014, "Fill the holes in the walls", ["bernd"], "2026-08-30", null),
            item(2015, "Paint Jonah's new room", ["tom", "jonah"], "2026-08-21", null),
            item(2016, "Measure the windows for curtains", ["nadia"], null, "2026-08-08T14:20:00Z"),
            item(2017, "Order curtains", ["nadia"], "2026-08-18", null),
            item(2018, "Reserve parking space for the van", ["nadia"], "2026-08-17", null),
            item(2019, "Ask the neighbours about the cat on moving day", ["jonah"], null, null),
            item(2020, "Read the meters", ["tom"], "2026-08-29", null),
            item(2021, "Hand over the keys", ["nadia"], "2026-08-31", null),
            item(2022, "Bring the bikes over", ["elif", "jonah"], "2026-08-30", null),
            item(2023, "Drive the plants over", ["bernd"], "2026-08-29", null),
            item(2024, "Sandwiches for the helpers", [], "2026-08-29", null),
            item(2025, "Throw out old paint", [], null, null),
            item(2026, "Make a list of what goes to the tip", ["tom"], "2026-08-09", "2026-08-10T21:00:00Z"),
        ],
        l_99: [
            item(2301, "New gym shoes for Jonah", ["nadia"], "2026-09-04", null),
            item(2302, "Cover the exercise books", ["elif", "jonah"], "2026-09-06", null),
            item(2303, "Sign the forms for the school trip", ["nadia"], "2026-09-07", null),
        ],
    };
    return {
        getLists() {
            return lists;
        },
        getItems({ listId }) {
            if (!items[listId]) throw new Error("List not found: " + listId);
            return items[listId];
        },
        getFamily() {
            return family;
        },
    };
}
