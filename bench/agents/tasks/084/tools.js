(now) => {
    const at = local => local + "@dalhurst.example";
    const people = [
        ["Andrew MacIsaac", "andrew.macisaac", [], "Faculty of Arts", "Faculty Administrator", "+1 902 555 0112", null],
        ["Priya Raman", "priya.raman", [], "Faculty of Science", "Manager, Operations", "+1 902 555 0127", "+1 902 555 0871"],
        ["Stéphane Gaudet", "stephane.gaudet", ["s.gaudet"], "Faculty of Engineering", "Faculty Administrator", "+1 902 555 0133", null],
        ["Linda Oakes", "linda.oakes", [], "Faculty of Medicine", "Director of Administration", "+1 902 555 0140", "+1 902 555 0802"],
        ["Tamara Boyd", "tamara.boyd", [], "School of Nursing", "Office Coordinator", null, "+1 902 555 0846"],
        ["Hugh Fenwick", "hugh.fenwick", [], "School of Law", "Assistant Dean", "+1 902 555 0158", null],
        ["Megan Doucette", "megan.doucette", ["megan.leblanc"], "Faculty of Education", "Faculty Administrator", "+1 902 555 0161", null],
        ["Omar Haddad", "omar.haddad", [], "Faculty of Management", "Manager, Staff Affairs", "+1 902 555 0174", "+1 902 555 0819"],
        ["Joanna Pike", "joanna.pike", [], "School of Music", "Office Coordinator", "+1 902 555 0180", null],
        ["Keith Lundrigan", "keith.lundrigan", [], "School of Social Work", "Administrative Officer", "+1 902 555 0195", "+1 902 555 0833"],
        ["Yuki Nakashima", "yuki.nakashima", ["y.nakashima"], "Faculty of Agriculture", "Campus Administrator", "+1 902 555 0203", null],
        ["Rebecca Slaunwhite", "rebecca.slaunwhite", [], "Faculty of Dentistry", "Faculty Administrator", "+1 902 555 0216", null],
        ["Daniel Okafor", "daniel.okafor", [], "Faculty of Graduate Studies", "Associate Registrar", "+1 902 555 0229", null],
        ["Claire Thibodeau", "claire.thibodeau", ["c.thibodeau"], "Faculty of Architecture and Planning", "Office Coordinator", "+1 902 555 0231", "+1 902 555 0855"],
        ["Victor Hensley", "victor.hensley", [], "Faculty of Computer Science", "Manager, Operations", "+1 902 555 0248", null],
        ["Gwen Paterson", "gwen.paterson", [], "College of Pharmacy", "Administrative Officer", "+1 902 555 0254", null],
        ["Carol Whitfield", "carol.whitfield", [], null, "Privacy Adviser", "+1 902 555 0301", null],
        ["Elaine Corkum", "elaine.corkum", [], null, "Chief Privacy Officer", "+1 902 555 0300", null],
        ["Neil Aucoin", "neil.aucoin", [], null, "Learning Systems Specialist", "+1 902 555 0317", null],
    ].map(([displayName, local, aliases, faculty, jobTitle, officePhone, mobilePhone], i) => ({
        id: "P" + (60120 + i * 7), displayName, jobTitle, faculty, officePhone, mobilePhone, primaryAddress: at(local), aliases: aliases.map(at),
    }));
    const box = i => ({ name: people[i].displayName, address: people[i].primaryAddress });
    const contacts = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(box);
    const me = box(16);

    const mails = [];
    const add = (conversationId, from, to, cc, subject, sentAt, bodyText, isAutoReply = false) => mails.push({
        id: "AAMk" + (3001 + mails.length * 17), conversationId, from, to, cc, subject, preview: bodyText.slice(0, 80), sentAt, bodyText, isAutoReply,
    });

    // Older and other mails
    add("conv-1187", me, contacts.filter((c, i) => i !== 9), [], "Data protection training: dates for 2026", "2025-11-24T15:05:00Z",
        "Dear colleagues, the online training on data protection will be renewed in spring. I will write again in February about the participants. Best, Carol");
    add("conv-1187", box(5), [me], [], "RE: Data protection training: dates for 2026", "2025-11-25T13:12:00Z", "Thanks Carol, noted. Hugh");
    add("conv-1240", box(18), [me], [], "Course page is ready", "2026-01-29T18:30:00Z", "Hi Carol, the course page for the training is ready for a last look. Neil");
    add("conv-1240", me, [box(18)], [], "RE: Course page is ready", "2026-02-02T13:05:00Z", "Looks great, thank you! I am writing to the faculties today. Carol");
    add("conv-1251", me, [{ name: "J. Morrow", address: "jmorrow@harbourmail.example" }], [], "Your access request 2026-014", "2026-02-02T18:47:00Z",
        "Dear J. Morrow, we have received your request and will reply within 30 days. Carol Whitfield, Privacy Office");

    // The mail in question and what came back
    const subject = "Data protection training 2026: who takes part from your faculty?";
    const re = "RE: " + subject;
    const auto = "Automatic reply: " + subject;
    add("conv-1252", me, contacts, [box(17)], subject, "2026-02-02T14:12:00Z",
        "Dear colleagues, the new data protection training starts on 2 March. Please send me the names of the people from your faculty who should take part. Many thanks, Carol");
    add("conv-1252", box(2), [me], [], auto, "2026-02-02T14:13:00Z", "I am on parental leave until 16 March. In urgent cases please write to the Dean's office.", true);
    add("conv-1252", box(7), [me], [], auto, "2026-02-02T14:13:00Z", "I am travelling and back on Monday, 9 February.", true);
    add("conv-1252", box(17), [me], [], re, "2026-02-02T15:20:00Z", "Good, thank you for getting this going. Elaine");
    add("conv-1252", box(1), [me], [box(17)], re, "2026-02-02T17:44:00Z", "Hi Carol, from Science: Tom Baird, Aisha Khan and Lucy Trask. Priya");
    add("conv-1252", me, [box(1)], [], re, "2026-02-02T18:02:00Z", "That was quick, thanks Priya!");
    add("conv-1252", box(12), [me], [], re, "2026-02-03T12:31:00Z", "Two from us: Helen Marsh and myself. Daniel");
    add("conv-1252", box(0), [me], [], re, "2026-02-03T16:09:00Z", "Hello Carol, please put down Fiona Gillis and Mark Rudderham for Arts. Andrew");
    add("conv-1252", { name: "Yuki Nakashima", address: at("y.nakashima") }, [me], [], re, "2026-02-04T13:55:00Z", "Agriculture sends Brent Cole. Regards, Yuki");
    add("conv-1252", box(9), [me], [], auto, "2026-02-04T14:00:00Z", "I am away from the office with limited access to mail.", true);
    add("conv-1252", box(14), [me], [], re, "2026-02-04T19:18:00Z", "Sorry for the delay: Wei Zhang, Paula Hennigar, Scott Umlah. V.");
    add("conv-1252", box(3), [me], [], re, "2026-02-05T11:47:00Z", "Medicine: list of eight people below. Anna Burke, Colin Dray, Sue Ettinger, Raj Gill, Moira Hart, Ben Kehoe, Lea Roy, Ian Swim. Linda");
    add("conv-1252", box(6), [me], [], re, "2026-02-06T14:26:00Z", "Hi, for Education it will be Nora Zinck. Megan");
    add("conv-1252", box(8), [me], [], re, "2026-02-06T15:50:00Z", "Only me this year. Joanna");
    add("conv-1252", box(7), [me], [], re, "2026-02-09T13:37:00Z", "Back at my desk. Management: Karen Ernst and Ali Rahimi. Omar");

    // Later mails
    add("conv-1266", box(15), [me], [], "Consent form for the flu clinic", "2026-02-05T14:08:00Z", "Hi Carol, can you check the attached consent form for our flu clinic? Gwen");
    add("conv-1266", me, [box(15)], [], "RE: Consent form for the flu clinic", "2026-02-05T19:11:00Z", "Hi Gwen, looks fine to me. Carol");
    add("conv-1271", box(18), [me], [], "Upload of the participants", "2026-02-10T12:20:00Z", "Carol, I need the final list for the training by 20 February. Neil");

    const summary = ({ bodyText, isAutoReply, ...rest }) => rest;
    return {
        searchMail({ folder, query = "", sentFrom, sentTo, page = 1 }) {
            const words = query.toLowerCase().split(/\s+/).filter(w => w);
            const found = mails.filter(m => (m.from.address === me.address) === (folder === "sent")
                && (!sentFrom || m.sentAt >= sentFrom) && (!sentTo || m.sentAt <= sentTo)
                && words.every(w => (m.subject + " " + m.bodyText).toLowerCase().indexOf(w) >= 0));
            found.sort((a, b) => a.sentAt < b.sentAt ? 1 : a.sentAt > b.sentAt ? -1 : 0);
            return { mails: found.slice((page - 1) * 20, page * 20).map(summary), nextPage: page * 20 < found.length ? page + 1 : null };
        },
        getConversation({ conversationId }) {
            const found = mails.filter(m => m.conversationId === conversationId);
            if (!found.length) throw new Error("Conversation not found: " + conversationId);
            return found.sort((a, b) => a.sentAt < b.sentAt ? -1 : a.sentAt > b.sentAt ? 1 : 0);
        },
        lookUpPeople({ addresses }) {
            if (addresses.length > 10) throw new Error("Too many addresses: at most 10 per call");
            const wanted = addresses.map(a => a.toLowerCase());
            return people.filter(p => [p.primaryAddress, ...p.aliases].some(a => wanted.indexOf(a) >= 0));
        },
    };
}
