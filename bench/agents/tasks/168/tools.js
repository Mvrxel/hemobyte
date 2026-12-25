(now) => {
    const users = [
        { id: "usr_204", name: "Martin Oyelaran", email: "martin.oyelaran@liffeyfleet.example", team: "Field Sales East", active: true },
        { id: "usr_219", name: "Ines Duarte", email: "ines.duarte@liffeyfleet.example", team: "Public Sector", active: true },
        { id: "usr_233", name: "Gareth Pugh", email: "gareth.pugh@liffeyfleet.example", team: "Field Sales East", active: true },
        { id: "usr_187", name: "Martina Keogh", email: "martina.keogh@liffeyfleet.example", team: "Field Sales West", active: true },
        { id: "usr_142", name: "Gareth Nolan", email: "gareth.nolan@liffeyfleet.example", team: "Field Sales East", active: false },
        { id: "usr_251", name: "Siobhán Tierney", email: "siobhan.tierney@liffeyfleet.example", team: "Sales Management", active: true },
    ];
    // name, city, sector, status, owner, open tasks, value per year
    const rows = [
        ["Ardmore Joinery", "Bray", "private", "active", "usr_204", 1, 18400],
        ["Balbriggan Harbour Office", "Balbriggan", "public", "active", "usr_204", 0, 9600],
        ["Beechwood Veterinary Group", "Dublin", "private", "active", "usr_204", 2, 27300],
        ["Boyne Valley Dairies", "Drogheda", "private", "active", "usr_204", 0, 61200],
        ["Carlow Education Board", "Carlow", "public", "active", "usr_204", 3, 44800],
        ["Castleknock Tennis Club", "Dublin", "nonprofit", "prospect", "usr_204", 1, null],
        ["Clontarf Catering", "Dublin", "private", "inactive", "usr_204", 0, null],
        ["Connemara Textiles", "Clifden", "private", "active", "usr_187", 1, 15100],
        ["Coolmine Sheet Metal", "Dublin", "private", "active", "usr_204", 0, 38900],
        ["Corrib Outpatient Services", "Galway", "public", "active", "usr_187", 0, 72500],
        ["Dargle Home Care", "Bray", "nonprofit", "active", "usr_204", 2, 22700],
        ["Drogheda Port Services", "Drogheda", "public", "active", "usr_204", 1, 53000],
        ["Dundalk Regional Hospital", "Dundalk", "public", "active", "usr_204", 4, 118500],
        ["Eastgate Couriers", "Dublin", "private", "active", "usr_204", 0, 96400],
        ["Fingal Parks Department", "Swords", "public", "active", "usr_204", 1, 67200],
        ["Glasnevin Print Works", "Dublin", "private", "active", "usr_204", 0, 12900],
        ["Greystones Sailing School", "Greystones", "private", "prospect", "usr_204", 0, null],
        ["Howth Seafoods", "Howth", "private", "active", "usr_204", 2, 41600],
        ["Kildare Fire and Rescue", "Naas", "public", "active", "usr_204", 0, 84300],
        ["Killiney Hotels", "Dublin", "private", "active", "usr_204", 1, 35750],
        ["Leixlip Water Laboratory", "Leixlip", "public", "active", "usr_204", 0, 20100],
        ["Liberties Housing Trust", "Dublin", "nonprofit", "active", "usr_204", 1, 31400],
        ["Limerick Tool Hire", "Limerick", "private", "active", "usr_187", 0, 26800],
        ["Lucan Building Supplies", "Lucan", "private", "active", "usr_204", 0, 49300],
        ["Malahide Library Service", "Malahide", "public", "inactive", "usr_204", 0, null],
        ["Meath Meals on Wheels", "Navan", "nonprofit", "active", "usr_204", 0, 14200],
        ["Midlands Bus Company", "Mullingar", "public", "active", "usr_233", 0, 133000],
        ["Naas Business Park", "Naas", "private", "active", "usr_204", 3, 24600],
        ["National Seed Office", "Leixlip", "public", "active", "usr_204", 0, 17800],
        ["Navan Engineering Works", "Navan", "private", "active", "usr_204", 0, 58100],
        ["Phoenix Security", "Dublin", "private", "prospect", "usr_204", 2, null],
        ["Rathmines Dental", "Dublin", "private", "active", "usr_233", 1, 11300],
        ["Ringsend Boatyard", "Dublin", "private", "inactive", "usr_204", 0, null],
        ["Sandyford Data Centre Services", "Dublin", "private", "active", "usr_204", 1, 77900],
        ["Skerries Garden Centre", "Skerries", "private", "active", "usr_204", 0, 13500],
        ["Swords Courthouse", "Swords", "public", "active", "usr_204", 0, 28600],
        ["Tallaght Community College", "Dublin", "public", "active", "usr_204", 2, 36900],
        ["Wicklow Forestry Office", "Wicklow", "public", "active", "usr_204", 1, 45700],
    ];
    const accounts = rows.map((r, i) => ({
        id: "ACC-" + (3104 + i * 7), name: r[0], city: r[1], sector: r[2], status: r[3], ownerId: r[4], openTaskCount: r[5], annualValue: r[6],
    }));
    const locked = "Coolmine Sheet Metal";
    let changes = 0;
    let messages = 0;
    return {
        findUsers({ name }) {
            const wanted = String(name).toLowerCase().trim();
            return { users: users.filter(u => u.name.toLowerCase().includes(wanted)).map(u => ({ ...u })) };
        },
        listAccounts({ ownerId, status, page = 1 } = {}) {
            const found = accounts.filter(a => (!ownerId || a.ownerId === ownerId) && (!status || a.status === status));
            return {
                accounts: found.slice((page - 1) * 15, page * 15).map(a => ({ ...a })),
                totalCount: found.length,
                nextPage: page * 15 < found.length ? page + 1 : null,
            };
        },
        changeAccountOwner({ accountId, newOwnerId, moveOpenTasks }) {
            const account = accounts.find(a => a.id === accountId);
            if (!account) throw new Error("Account not found: " + accountId);
            const user = users.find(u => u.id === newOwnerId);
            if (!user || !user.active) throw new Error("User not found or not active: " + newOwnerId);
            changes++;
            if (changes % 9 === 5) throw new Error("Service temporarily unavailable");
            if (account.name === locked) throw new Error("Account is locked: merge with a duplicate is in progress");
            const tasksMoved = moveOpenTasks ? account.openTaskCount : 0;
            account.ownerId = newOwnerId;
            account.openTaskCount = tasksMoved;
            return { accountId, ownerId: newOwnerId, tasksMoved };
        },
        sendMessage({ toUserId, subject, text }) {
            const user = users.find(u => u.id === toUserId);
            if (!user || !user.active) throw new Error("User not found or not active: " + toUserId);
            if (!subject || !text) throw new Error("subject and text must not be empty");
            messages++;
            return { messageId: "msg_" + (88120 + messages), status: "sent" };
        },
    };
}
