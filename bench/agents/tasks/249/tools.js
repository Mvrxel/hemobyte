(now) => {
    const promo = [
        ["Fernweh Travel", "deals@fernweh-travel.com", ["Last minute: Crete from 299", "Your summer starts here", "48 hours only: city breaks"]],
        ["Snugly Home", "hello@snuglyhome.com", ["New in: linen bedding", "20% off all cushions", "We miss you!"]],
        ["RunLab", "news@runlab-shop.com", ["The new trail shoes are here", "Members get early access"]],
        ["Pixel & Print", "offers@pixelandprint.co", ["Photo books at half price", "Your free prints expire soon"]],
        ["Green Basket", "newsletter@greenbasket.co", ["What's in season", "Free delivery this weekend"]],
        ["Tooltown", "info@tooltown.com", ["Cordless week at Tooltown", "Garden tools up to 40% off"]],
        ["Bookish Weekly", "weekly@bookish.club", ["Ten novels for the garden", "Signed copies are back"]],
        ["Casa Ceramica", "ciao@casaceramica.shop", ["Seconds sale", "Meet the maker"]],
    ];
    // which shop writes next
    const turn = [0, 1, 0, 2, 1, 4, 0, 3, 1, 2, 0, 5, 4, 1, 0, 2, 6, 3, 0, 1, 2, 4, 7];
    const other = [
        ["updates", "Parcel Service", "noreply@parcel-tracking.net", "Your parcel arrives today"],
        ["personal", "Miriam Vogel", "miriam.vogel@talkpost.co.uk", "Re: Saturday"],
        ["updates", "City Energy", "billing@cityenergy-online.com", "Your monthly bill"],
        ["social", "Neighbourhood Board", "notify@neighbourhoodboard.app", "3 new posts near you"],
        ["personal", "Tim Aldous", "tim@aldousandco.co.uk", "Photos from the weekend"],
    ];
    const two = n => (n < 10 ? "0" + n : "" + n);
    const lengths = [31, 28, 31, 30, 31, 30];
    const messages = [];
    let month = 6, day = 17, p = 0, o = 0;
    for (let n = 0; n < 135; n++) {
        const date = "2026-" + two(month) + "-" + two(day);
        const push = (time, category, name, email, subject, starred, attachmentCount) => messages.push({
            id: "18f" + (904411 - messages.length * 37).toString(16),
            folder: "inbox",
            category,
            from: { name, email },
            subject,
            receivedAt: date + "T" + time + "Z",
            read: messages.length % 3 !== 0,
            starred,
            attachmentCount,
            sizeBytes: 18000 + (messages.length * 7919) % 60000 + attachmentCount * 240000,
        });
        if (n % 2 === 0) {
            const x = other[o % 5];
            push("19:42:10", x[0], x[1], x[2], x[3], o % 8 === 3, x[2].indexOf("billing") === 0 || o % 10 === 4 ? 1 : 0);
            o++;
        }
        const adverts = n === 29 ? 0 : 1 + (n % 3 === 1 ? 1 : 0) + (n % 7 === 5 ? 1 : 0);
        for (let i = 0; i < adverts; i++, p++) {
            const s = promo[turn[p % turn.length]];
            const receipt = p % 27 === 16;
            push(["06:30:00", "05:15:20", "04:05:45"][i], "promotions", s[0], s[1], receipt ? "Thank you for your order" : s[2][p % s[2].length], p % 31 === 9, receipt ? 1 : 0);
        }
        day--;
        if (day === 0) {
            month--;
            day = lengths[month - 1];
        }
    }
    let calls = 0;
    return {
        listMessages({ folder, category, pageToken }) {
            let start = 0;
            if (pageToken) {
                start = messages.map(m => "after_" + m.id).indexOf(pageToken) + 1;
                if (!start) throw new Error("Invalid page token");
            }
            const found = messages.slice(start).filter(m => m.folder === folder && (!category || m.category === category));
            return {
                messages: found.slice(0, 50).map(m => Object.assign({}, m)),
                nextPageToken: found.length > 50 ? "after_" + found[49].id : null,
            };
        },
        moveMessages({ ids, to }) {
            if (ids.length > 50) throw new Error("Too many ids: at most 50 per call");
            const chosen = ids.map(id => {
                const m = messages.filter(x => x.id === id)[0];
                if (!m) throw new Error("Message not found: " + id);
                return m;
            });
            calls++;
            if (calls % 4 === 2) throw new Error("Service busy, please try again");
            chosen.forEach(m => { m.folder = to; });
            return { movedCount: chosen.length };
        },
    };
}
