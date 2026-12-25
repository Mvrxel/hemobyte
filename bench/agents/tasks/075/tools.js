(now) => {
    const lists = [
        { id: "lst_groceries", name: "Groceries", memberNames: ["Megan", "Luis", "Sofia", "Eli"] },
        { id: "lst_hardware", name: "Hardware store", memberNames: ["Megan", "Luis"] },
        { id: "lst_school", name: "School supplies", memberNames: ["Megan", "Sofia", "Eli"] }
    ];

    const row = (id, text, checked, addedBy, addedAt) => ({ id, text, checked, addedBy, addedAt });
    const items = {
        lst_groceries: [
            row("itm_501", "Coffee", true, "Luis", "2026-10-03T14:20:00Z"),
            row("itm_502", "Spaghetti", true, "Megan", "2026-10-03T14:21:00Z"),
            row("itm_503", "Milk", false, "Megan", "2026-10-05T12:02:00Z"),
            row("itm_504", "eggs", false, "Megan", "2026-10-05T12:02:30Z"),
            row("itm_505", "chicken thighs", false, "Megan", "2026-10-05T12:03:00Z"),
            row("itm_506", "TOILET PAPER!!!", false, "Eli", "2026-10-05T21:47:00Z"),
            row("itm_507", "peanut butter", false, "Eli", "2026-10-05T21:48:00Z"),
            row("itm_508", "Bananas ", false, "Luis", "2026-10-06T11:15:00Z"),
            row("itm_509", "lettuce", true, "Luis", "2026-10-06T11:15:20Z"),
            row("itm_510", "Black beans", false, "Luis", "2026-10-06T11:16:00Z"),
            row("itm_511", "tortillas", false, "Luis", "2026-10-06T11:16:15Z"),
            row("itm_512", "jalapeños", false, "Luis", "2026-10-06T11:16:40Z"),
            row("itm_513", "milk", false, "Sofia", "2026-10-06T22:05:00Z"),
            row("itm_514", "Greek yogurt", false, "Sofia", "2026-10-06T22:05:30Z"),
            row("itm_515", "granola", false, "Sofia", "2026-10-06T22:06:00Z"),
            row("itm_516", " Toilet paper", false, "Megan", "2026-10-07T00:31:00Z"),
            row("itm_517", "Dish soap", false, "Megan", "2026-10-07T00:31:20Z"),
            row("itm_518", "olive  oil", false, "Megan", "2026-10-07T00:32:00Z"),
            row("itm_519", "coffee!", false, "Luis", "2026-10-07T12:40:00Z"),
            row("itm_520", "PEANUT BUTTER!!", false, "Eli", "2026-10-07T20:58:00Z"),
            row("itm_521", "Apples", false, "Megan", "2026-10-07T21:10:00Z"),
            row("itm_522", "apple juice", false, "Eli", "2026-10-07T21:12:00Z"),
            row("itm_523", "Tortillas", false, "Sofia", "2026-10-08T01:19:00Z"),
            row("itm_524", "greek yogurt", false, "Megan", "2026-10-08T12:07:00Z"),
            row("itm_525", "Olive oil", false, "Luis", "2026-10-08T12:30:00Z"),
            row("itm_526", "cat food", false, "Sofia", "2026-10-08T22:44:00Z"),
            row("itm_527", "Cat food!!", false, "Sofia", "2026-10-09T11:55:00Z"),
            row("itm_528", "Eggs", false, "Luis", "2026-10-09T12:01:00Z"),
            row("itm_529", "MILK!!", false, "Eli", "2026-10-09T21:33:00Z"),
            row("itm_530", "bananas", false, "Sofia", "2026-10-09T21:40:00Z")
        ],
        lst_hardware: [
            row("itm_610", "Wood screws 2 in", false, "Luis", "2026-09-19T15:00:00Z"),
            row("itm_611", "furnace filter 16x25x1", false, "Megan", "2026-09-28T13:12:00Z"),
            row("itm_612", "AA batteries", true, "Megan", "2026-09-28T13:13:00Z")
        ],
        lst_school: [
            row("itm_701", "Graph paper", true, "Sofia", "2026-08-20T17:30:00Z"),
            row("itm_702", "glue sticks", false, "Eli", "2026-10-01T22:15:00Z")
        ]
    };

    return {
        getLists() {
            return { lists: lists.map(l => ({ ...l, openItemCount: items[l.id].filter(i => !i.checked).length })) };
        },
        getListItems({ listId }) {
            if (!items[listId]) throw new Error("List not found: " + listId);
            return { items: items[listId] };
        }
    };
}
