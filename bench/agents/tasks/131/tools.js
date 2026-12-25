(now) => {
    const customers = [
        ["cus_101", "Ellen Prouty", null, "+18025550101", null, "ellen.prouty@example.com", "2021-05-02"],
        ["cus_102", "Maple & Rye Café", "Dana Kimball", "+18025550102", "+18025550140", "orders@mapleandrye.example", "2019-06-14"],
        ["cus_103", "The Whitcomb Inn", "Chef Andre", "+18025550103", "+18025550141", "kitchen@whitcombinn.example", "2018-04-20"],
        ["cus_104", "Hank Delorme", null, null, "+18025550142", null, "2017-05-11"],
        ["cus_105", "Priya Raman", null, "+18025550105", null, "priya.raman@example.com", "2024-06-01"],
        ["cus_106", "Seth Olmstead", null, "+18025550106", null, "seth.o@example.com", "2023-05-19"],
        ["cus_107", "Joan Tatro", null, null, "+18025550143", "jtatro@example.com", "2016-06-03"],
        ["cus_108", "Riverside Daycare", "Miss Carol", "+18025550108", "+18025550144", "office@riversidedaycare.example", "2022-09-05"],
        ["cus_109", "Marcus Bell", null, "+18025550109", null, "marcus.bell@example.com", "2025-05-28"],
        ["cus_110", "Gretchen Vogel", null, "+18025550110", null, "gvogel@example.com", "2020-05-15"],
        ["cus_111", "Pete Surprenant", null, "+18025550111", "+18025550145", null, "2019-05-30"],
        ["cus_112", "Luis Ortega", null, "+18025550112", null, "luis.ortega@example.com", "2024-05-24"],
        ["cus_113", "Nora Fitch", null, "+18025550113", null, "nora.fitch@example.com", "2022-06-10"],
        ["cus_114", "Covered Bridge Bakery", "Ruthie", "+18025550114", "+18025550146", "hello@coveredbridgebakery.example", "2018-07-01"],
        ["cus_115", "Tom and Abby Lane", null, "+18025550115", null, "thelanes@example.com", "2021-06-18"],
        ["cus_116", "Wren Castillo", null, "+18025550116", null, "wren.c@example.com", "2025-06-06"],
        ["cus_117", "Green Door Tavern", "Mick", "+18025550117", "+18025550147", "mick@greendoortavern.example", "2020-08-12"],
        ["cus_118", "Alice Boudreau", null, "+18025550118", null, "aboudreau@example.com", "2017-06-22"],
        ["cus_119", "Dev Patel", null, "+18025550119", null, "dev.patel@example.com", "2023-06-09"],
        ["cus_120", "St. Mark's Senior Lunch", "Father Ray", null, "+18025550148", "lunch@stmarks.example", "2019-09-13"],
    ].map(([id, name, contact, mobile, phone, email, customerSince]) => ({ id, name, contact, mobile, phone, email, customerSince }));

    const deliveries = [
        ["cus_116", "2026-07-15", "08:00", "10:00", "41 Mill St", "Half share", "delivered", null],
        ["cus_117", "2026-07-15", "09:00", "10:00", "7 Depot Sq", "2 cases tomatoes, 1 case lettuce, basil", "delivered", "Back door"],
        ["cus_118", "2026-07-15", "10:00", "12:00", "212 Quarry Rd", "Full share", "delivered", null],
        ["cus_119", "2026-07-15", "13:00", "15:00", "19 Elm Ct", "Half share, eggs", "delivered", null],
        ["cus_120", "2026-07-15", "15:00", "16:00", "3 Church St", "30 lb potatoes, 3 cases greens", "scheduled", "Ramp on the left side"],
        ["cus_114", "2026-07-16", "06:30", "07:30", "88 River Rd", "4 flats strawberries, 20 lb rhubarb", "scheduled", "Leave in the walk-in"],
        ["cus_102", "2026-07-16", "07:00", "08:00", "15 Main St", "Salad mix 6 lb, 2 flats strawberries, herbs", "scheduled", null],
        ["cus_103", "2026-07-16", "07:00", "08:00", "600 Whitcomb Hill Rd", "Kitchen order: greens, beets, carrots, herbs", "scheduled", "Kitchen entrance"],
        ["cus_101", "2026-07-16", "08:00", "10:00", "27 Orchard Ln", "Full share", "scheduled", null],
        ["cus_104", "2026-07-16", "09:00", "11:00", "1140 Hollow Rd", "Half share, eggs", "scheduled", "Watch out for the dog"],
        ["cus_105", "2026-07-16", "10:00", "12:00", "9 College St, Apt 3", "Half share", "scheduled", null],
        ["cus_106", "2026-07-16", "10:00", "12:00", "52 Ferry Rd", "Full share", "cancelled", "On vacation"],
        ["cus_107", "2026-07-16", "10:00", "12:00", "334 Hollow Rd", "Half share", "scheduled", null],
        ["cus_108", "2026-07-16", "11:00", "12:00", "70 School St", "Snack box: carrots, snap peas, berries", "scheduled", "Ring at the office"],
        ["cus_109", "2026-07-16", "13:00", "15:00", "5 Birch Ter", "Half share", "scheduled", null],
        ["cus_110", "2026-07-16", "13:00", "15:00", "18 Birch Ter", "Full share, eggs", "scheduled", null],
        ["cus_111", "2026-07-16", "14:00", "16:00", "461 Lake Rd", "Half share", "cancelled", null],
        ["cus_112", "2026-07-16", "14:00", "16:00", "102 Lake Rd", "Full share", "scheduled", "Cooler on the porch"],
        ["cus_113", "2026-07-16", "15:00", "17:00", "36 Summit Ave", "Half share, flowers", "scheduled", null],
        ["cus_103", "2026-07-16", "16:00", "17:00", "600 Whitcomb Hill Rd", "Farm stand: 10 quarts berries, 8 bouquets", "scheduled", "Front porch"],
        ["cus_115", "2026-07-16", "16:00", "18:00", "77 Summit Ave", "Full share", "scheduled", null],
        ["cus_117", "2026-07-17", "09:00", "10:00", "7 Depot Sq", "2 cases tomatoes, corn", "scheduled", "Back door"],
        ["cus_116", "2026-07-17", "10:00", "12:00", "41 Mill St", "Eggs, 2 dozen", "scheduled", null],
        ["cus_102", "2026-07-17", "13:00", "14:00", "15 Main St", "Weekend order: greens, berries, eggs", "scheduled", null],
        ["cus_119", "2026-07-17", "15:00", "17:00", "19 Elm Ct", "Flowers", "cancelled", null],
        ["cus_118", "2026-07-18", "08:00", "10:00", "212 Quarry Rd", "Canning tomatoes, 25 lb", "scheduled", null],
        ["cus_114", "2026-07-18", "06:30", "07:30", "88 River Rd", "6 flats blueberries", "scheduled", "Leave in the walk-in"],
    ].map(([customerId, date, windowStart, windowEnd, address, items, status, note], i) => ({ id: "del_" + (5520 + i), customerId, date, windowStart, windowEnd, address, items, status, note }));

    const landlines = ["+18025550108", "+18025550140", "+18025550141", "+18025550142", "+18025550143", "+18025550144", "+18025550145", "+18025550146", "+18025550147", "+18025550148"];
    const optedOut = ["+18025550110"];
    let sent = 0;

    return {
        listDeliveries({ from, to }) {
            const key = d => d.date + " " + d.windowStart + " " + d.id;
            return deliveries.filter(d => d.date >= from && d.date <= to).sort((a, b) => (key(a) < key(b) ? -1 : 1)).map(d => ({ ...d }));
        },
        updateDelivery({ deliveryId, date, windowStart, windowEnd, note }) {
            const delivery = deliveries.find(d => d.id === deliveryId);
            if (!delivery) throw new Error("Delivery not found: " + deliveryId);
            if (delivery.status !== "scheduled") throw new Error("Delivery " + deliveryId + " is " + delivery.status + " and cannot be changed");
            if (date !== undefined) {
                if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Invalid date: " + date);
                delivery.date = date;
            }
            if (windowStart !== undefined) delivery.windowStart = windowStart;
            if (windowEnd !== undefined) delivery.windowEnd = windowEnd;
            if (note !== undefined) delivery.note = note;
            return { ...delivery };
        },
        getCustomer({ customerId }) {
            const customer = customers.find(c => c.id === customerId);
            if (!customer) throw new Error("Customer not found: " + customerId);
            return { ...customer };
        },
        sendText({ to, body }) {
            if (!/^\+1\d{10}$/.test(to)) throw new Error("Not a valid phone number: " + to);
            if (!body) throw new Error("The message is empty");
            if (landlines.indexOf(to) >= 0) throw new Error("This number cannot receive text messages: " + to);
            if (optedOut.indexOf(to) >= 0) throw new Error("The recipient has opted out of text messages: " + to);
            sent++;
            return { messageId: "msg_" + (31400 + sent), to, status: "sent" };
        },
    };
}
