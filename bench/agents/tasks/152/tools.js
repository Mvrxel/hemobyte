(now) => {
    // name, folder, subject, body, author, updated, used
    const rows = [
        ["Allergies and shampoo", "Grooming", null, "Hi {{first_name}},\n\nThanks for letting us know. We'll use the oatmeal shampoo for {{pet_name}} and put a note on the file, so you don't have to mention it again.", "Kelsey", "2025-08-14T16:20:00Z", 37],
        ["Booking confirmation", "Booking", "You're booked!", "Hi {{first_name}},\n\n{{pet_name}} is booked for {{date}} at {{time}}. If you need to change anything, call us at 612-555-0182 or just reply to this email.\n\nSee you soon,\nThe Muddy Paws team", "Renee", "2025-11-03T15:02:00Z", 1284],
        ["Cancellation policy", "Booking", null, "Hi {{first_name}},\n\nYou can cancel free of charge until 24 hours before the appointment. After that we charge half the price, because we can't fill the spot any more.", "Renee", "2025-02-19T20:44:00Z", 212],
        ["Daycare full", "Daycare", null, "Hi {{first_name}},\n\nI'm sorry, daycare is full on {{date}}. I've put {{pet_name}} on the waiting list and will write to you as soon as a spot opens up.", "Marcus", "2026-01-22T17:31:00Z", 166],
        ["Emergency vet", "Daycare", "{{pet_name}} is at the vet", "Hi {{first_name}},\n\nWe've taken {{pet_name}} to Lakeside Animal Hospital, 612-555-0119. One of us is staying there. Please call them directly for news.", "Renee", "2024-10-08T14:05:00Z", 4],
        ["First visit", "Booking", "Welcome to Muddy Paws", "Hi {{first_name}},\n\nWe're looking forward to meeting {{pet_name}}! Please bring the vaccination record and a leash. Parking is behind the building. If you can't find us, call (612) 555-0182.\n\nThe Muddy Paws team", "Kelsey", "2025-04-30T13:48:00Z", 391],
        ["Gift cards", "General", null, "Hi {{first_name}},\n\nYes, we have gift cards from $25. You can buy them at the front desk or on our website, and they never expire.", "Marcus", "2025-12-01T18:12:00Z", 58],
        ["Late pick-up", "Daycare", null, "Hi {{first_name}},\n\nWe close at 6:30 pm and {{pet_name}} is still here. Please give us a ring at 612.555.0182 so we know when you're coming. After 7 pm there is a late fee of $20.", "Marcus", "2025-09-17T23:41:00Z", 49],
        ["Lost item", "General", null, "Hi {{first_name}},\n\nWe've had a look around and found something that could be yours. Text a photo of the missing item to 6125550182 and we'll compare.", "Kelsey", "2025-06-25T19:27:00Z", 23],
        ["Matted coat", "Grooming", null, "Hi {{first_name}},\n\n{{pet_name}}'s coat was matted down to the skin in a few places, so we had to go shorter there. It will grow back in six to eight weeks. Brushing twice a week helps.", "Kelsey", "2025-10-11T21:09:00Z", 91],
        ["Memorial Day hours", "General", "We're closed on Memorial Day", "Hi {{first_name}},\n\nWe're closed on Monday, May 25, and back on Tuesday at 7 am. For boarding guests somebody is here all weekend: +1 612 555 0182.\n\nEnjoy the long weekend!", "Renee", "2026-04-27T15:55:00Z", 0],
        ["Payment by phone", "Billing", null, "Hi {{first_name}},\n\nYou can pay the open invoice by card over the phone. Call us at 612-555-0147 between 9 am and 5 pm and have the invoice number ready.", "Renee", "2026-05-05T13:22:00Z", 74],
        ["Price list", "Grooming", "Our prices", "Hi {{first_name}},\n\nBath and brush: from $45\nFull groom: from $75\nNail trim: $18\n\nThe price depends on size and coat. For a quote call 612 555 0182 or send us a photo.", "Kelsey", "2026-01-05T16:36:00Z", 508],
        ["Receipt again", "Billing", "Your receipt", "Hi {{first_name}},\n\nHere is the receipt for {{date}} once more. The total was {{amount}}.", "Marcus", "2025-07-21T18:50:00Z", 133],
        ["Refund on its way", "Billing", null, "Hi {{first_name}},\n\nWe've refunded {{amount}} to your card. It can take five to ten days until the bank shows it.", "Renee", "2025-03-12T14:33:00Z", 87],
        ["Review request", "General", "How did we do?", "Hi {{first_name}},\n\nWe hope {{pet_name}} liked it here. If you have a minute, we'd love a review. It helps a small business like ours a lot.", "Marcus", "2025-05-28T17:17:00Z", 642],
        ["Running late with your groom", "Grooming", null, "Hi {{first_name}},\n\nWe're running about 30 minutes late today, sorry! You can wait here or call 612-555-0147 before you leave home.", "Kelsey", "2026-05-04T14:58:00Z", 119],
        ["Vaccination record missing", "Daycare", null, "Hi {{first_name}},\n\nThe rabies vaccination we have on file for {{pet_name}} has run out. Could you send us the new record before {{date}}? Without it we can't take {{pet_name}} into the group.", "Marcus", "2025-09-02T15:11:00Z", 245],
    ];
    const savedReplies = rows.map(([name, folder, subject, body, createdBy, updatedAt, timesUsed], i) => ({ id: "sr_" + (4006 + i * 11), name, folder, subject, body, createdBy, updatedAt, timesUsed }));

    return {
        listSavedReplies({ folder }) {
            return { savedReplies: savedReplies.filter(r => !folder || r.folder === folder) };
        },
    };
}
