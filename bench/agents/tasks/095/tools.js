(now) => {
    // number, status, date, window, name, address, postcode, phone, remarks, cake, total
    const rows = [
        ["HC-2203", "confirmed", "2026-03-13", "14:00-16:00", "Oliver Pratt", "8 Brudenell Road", "LS6 1BD", "07700 900104", null, "Carrot cake, 8 inch", 38],
        ["HC-2207", "confirmed", "2026-03-13", "14:00-16:00", "Leanne Cooke", "21 Otley Road", "LS6 3AA", null, "Mobile 07700 900266, ring twice please", "Lemon drizzle loaf", 19.5],
        ["HC-2198", "confirmed", "2026-03-14", "08:00-10:00", "Fatima Noor", "14 Harehills Lane", "LS8 4HA", "07700 900112", null, "Pistachio and rose cake, 10 inch", 56],
        ["HC-2211", "confirmed", "2026-03-14", "08:00-10:00", "Gareth Bell", "3 Stainbeck Avenue", "LS7 2QY", null, "Please ring 07700 900 528 when you're outside, the bell is broken. Gate code 4417.", "Chocolate fudge cake, 8 inch", 41],
        ["HC-2214", "confirmed", "2026-03-14", "08:00-10:00", "Joanna Wilk", "Flat 6, 90 Kirkstall Road", "LS3 1LT", "+447700900245", "Flat 6 is on the 2nd floor, lift is at the back", "Honey cake, 8 inch", 39.5],
        ["HC-2216", "confirmed", "2026-03-14", "10:00-12:00", "Dave Hartley", "57 Town Street", "LS28 6EN", null, "Can you write \"Happy 40th Shaz\" on it? And 4 candles please", "Red velvet cake, 10 inch", 58],
        ["HC-2219", "confirmed", "2026-03-14", "10:00-12:00", "Priyanka Shah", "11 Street Lane", "LS8 1BW", "07700900381", "No nuts at all please!!", "Vanilla sponge, 10 inch", 52],
        ["HC-2220", "cancelled", "2026-03-14", "10:00-12:00", "Colin Marsh", "2 Bennett Road", "LS6 3HN", null, "my mobile is 07700 900940", "Coffee and walnut cake, 8 inch", 38],
        ["HC-2222", "confirmed", "2026-03-14", "10:00-12:00", "Beth Sugden", "33 Chapel Hill", "LS27 9JG", null, "Mobile: +44 (0)7700 900633. Dog barks but is friendly", "Lemon and blueberry cake, 8 inch", 42],
        ["HC-2225", "confirmed", "2026-03-14", "10:00-12:00", "Marcus Adeyemi", "5 Roundhay Mount", "LS8 4DW", "0044 7700 900 417", null, "Cupcakes, box of 24", 48],
        ["HC-2226", "confirmed", "2026-03-14", "12:00-14:00", "Ellen Firth", "76 Selby Road", "LS15 7JR", null, "It's a surprise so don't call me, call my sister on 07700-900719 (she's at the house from 11)", "Number cake \"7\"", 64],
        ["HC-2229", "confirmed", "2026-03-14", "12:00-14:00", "Tom Whitaker", "19 Low Lane", "LS18 5DE", null, null, "Victoria sponge, 8 inch", 34],
        ["HC-2230", "confirmed", "2026-03-14", "12:00-14:00", "Raj Bhatt", "40 Broad Lane", "LS13 3HA", "07700 900150", "If there is no answer try Nisha on 07700 900151", "Mango and cardamom cake, 10 inch", 60],
        ["HC-2233", "confirmed", "2026-03-14", "14:00-16:00", "Sally Greenwood", "12 The Drive", "LS16 6BG", null, "text me on 07700900874 10 mins before pls", "Cupcakes, box of 12", 27],
        ["HC-2234", "confirmed", "2026-03-14", "14:00-16:00", "Hannah Doyle", "Unit 4, Meadow Lane", "LS11 5BJ", "(07700) 900 562", "Reception closes at 16:30", "Company logo cake, 12 inch", 95],
        ["HC-2237", "confirmed", "2026-03-14", "14:00-16:00", "Irene Pickles", "28 Church Lane", "LS15 8BD", null, "Leave with number 30 if we are out, order for 12 people", "Chocolate fudge cake, 10 inch", 54],
        ["HC-2238", "confirmed", "2026-03-14", "14:00-16:00", "Yusuf Demir", "101 Dewsbury Road", "LS11 6XD", null, "+44 7700 900 805 is my husband's number, he will be home", "Baklava cheesecake, 10 inch", 57],
        ["HC-2241", "confirmed", "2026-03-14", "16:00-18:00", "Nicola Tate", "9 Weetwood Lane", "LS16 5LT", "07700 900693", null, "Gluten-free brownie cake, 8 inch", 44],
        ["HC-2209", "confirmed", "2026-03-15", "10:00-12:00", "Alan Boothroyd", "66 Bradford Road", "LS28 6AT", null, "Call 07700 900377", "Simnel cake, 8 inch", 40],
        ["HC-2240", "confirmed", "2026-03-15", "10:00-12:00", "Chloe Ramsden", "4 Park Row", "LS1 5HD", "07700 900488", "Mother's Day! Please add a card: \"Love you Mum\"", "Carrot cake, 8 inch", 38],
    ];
    const orders = rows.map(([orderNumber, status, deliveryDate, deliveryWindow, customerName, address, postcode, phone, remarks, title, total]) => ({
        orderNumber, status, deliveryDate, deliveryWindow, customerName, address, postcode, phone, remarks, items: [{ title, quantity: 1 }], total,
    }));
    return {
        listDeliveries({ deliveryDate }) {
            return orders.filter(o => o.deliveryDate === deliveryDate);
        },
    };
}
