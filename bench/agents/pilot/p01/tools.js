(now) => {
    const repoName = "storefront-web";

    const releases = [
        { tag: "v4.11.0", title: "4.11", author: "tanja-w", publishedAt: "2026-02-26T15:30:00Z" },
        { tag: "v4.10.2", title: "4.10.2 (invoice fix)", author: "tanja-w", publishedAt: "2026-02-17T14:05:00Z" },
        { tag: "v4.10.1", title: "4.10.1", author: "m.okafor", publishedAt: "2026-02-06T09:48:00Z" },
        { tag: "v4.10.0", title: "4.10", author: "tanja-w", publishedAt: "2026-02-03T15:12:00Z" },
        { tag: "v4.9.0", title: "4.9", author: "lars.h", publishedAt: "2026-01-13T14:40:00Z" }
    ];

    // number, title, author, base, state, additions, deletions, createdAt, mergedAt, ticketKey
    const pullRequests = [
        [1881, "Security update for the image upload", "deps-bot", "main", "open", 12, 12, "2026-03-12T06:02:00Z", null, null],
        [1880, "Show the delivery window on the order page", "m.okafor", "main", "open", 148, 22, "2026-03-11T13:02:00Z", null, "SHOP-2259"],
        [1879, "Fix rounding of split shipping costs", "tanja-w", "main", "merged", 37, 12, "2026-03-11T09:14:00Z", "2026-03-12T10:41:00Z", "SHOP-2266"],
        [1878, "Labels for screen readers in the size picker", "jpereira", "main", "merged", 64, 31, "2026-03-10T14:30:00Z", "2026-03-11T16:20:00Z", "SHOP-2263"],
        [1877, "Retry a failed address lookup once", "m.okafor", "main", "merged", 41, 6, "2026-03-10T09:05:00Z", "2026-03-11T08:52:00Z", "SHOP-2261"],
        [1876, "Gift card balance: message for expired cards", "tanja-w", "main", "merged", 58, 9, "2026-03-09T09:19:00Z", "2026-03-10T15:08:00Z", "SHOP-2251"],
        [1875, "Weekly dependency update", "deps-bot", "main", "merged", 187, 173, "2026-03-09T06:01:00Z", "2026-03-09T11:15:00Z", null],
        [1874, "Address form: house number additions", "jpereira", "main", "merged", 93, 27, "2026-03-06T08:28:00Z", "2026-03-09T14:55:00Z", "SHOP-2256"],
        [1873, "Remove unused icons", "jpereira", "main", "merged", 0, 412, "2026-03-05T12:44:00Z", "2026-03-05T13:20:00Z", null],
        [1872, "New filter sidebar", "lars.h", "main", "open", 903, 340, "2026-03-05T09:36:00Z", null, "SHOP-2240"],
        [1871, "Log out on all devices", "m.okafor", "main", "merged", 226, 48, "2026-03-04T14:17:00Z", "2026-03-10T09:50:00Z", "SHOP-2233"],
        [1870, "Fix crash when the cart cookie is empty", "s.ramos", "main", "merged", 19, 4, "2026-03-04T08:49:00Z", "2026-03-04T10:32:00Z", "SHOP-2254"],
        [1869, "Gift card balance in the cart", "tanja-w", "main", "merged", 311, 57, "2026-03-03T11:25:00Z", "2026-03-06T12:03:00Z", "SHOP-2251"],
        [1868, "Filter sidebar: price range", "lars.h", "feature/filter-sidebar", "merged", 274, 61, "2026-03-03T09:11:00Z", "2026-03-03T15:40:00Z", "SHOP-2240"],
        [1867, "Show delivery costs before login", "s.ramos", "main", "merged", 132, 45, "2026-03-02T13:58:00Z", "2026-03-04T16:26:00Z", "SHOP-2249"],
        [1866, "Move the newsletter form to the new API", "m.okafor", "main", "merged", 71, 88, "2026-03-02T10:30:00Z", "2026-03-05T08:17:00Z", "SHOP-2247"],
        [1865, "Weekly dependency update", "deps-bot", "main", "merged", 164, 159, "2026-03-02T06:02:00Z", "2026-03-02T09:45:00Z", null],
        [1864, "Cookie banner: remember a refusal", "tanja-w", "main", "merged", 46, 13, "2026-02-26T16:12:00Z", "2026-02-27T14:48:00Z", "SHOP-2243"],
        [1863, "Stop the home page from jumping while it loads", "jpereira", "main", "merged", 85, 70, "2026-02-25T09:52:00Z", "2026-02-26T11:08:00Z", "SHOP-2238"],
        [1862, "Show stock per store", "lars.h", "main", "merged", 398, 64, "2026-02-24T10:06:00Z", "2026-03-04T13:31:00Z", "SHOP-2211"],
        [1861, "Fix double click on Place order", "m.okafor", "main", "merged", 28, 7, "2026-02-23T08:41:00Z", "2026-02-23T15:19:00Z", "SHOP-2236"],
        [1860, "Remember the last used payment method", "s.ramos", "main", "merged", 177, 39, "2026-02-20T14:27:00Z", "2026-02-27T10:55:00Z", "SHOP-2230"],
        [1859, "Try out a new search results page", "lars.h", "main", "closed", 640, 122, "2026-02-19T09:00:00Z", null, "SHOP-2160"],
        [1858, "Checkout errors in Dutch", "jpereira", "main", "merged", 96, 3, "2026-02-18T13:15:00Z", "2026-02-24T09:26:00Z", "SHOP-2207"],
        [1857, "Fix missing VAT line on invoices (4.10)", "tanja-w", "release/4.10", "merged", 22, 5, "2026-02-17T08:33:00Z", "2026-02-17T12:10:00Z", "SHOP-2225"],
        [1856, "Load smaller images on category pages", "m.okafor", "main", "merged", 104, 51, "2026-02-16T11:48:00Z", "2026-02-20T10:02:00Z", "SHOP-2219"],
        [1855, "Weekly dependency update", "deps-bot", "main", "merged", 201, 190, "2026-02-16T06:01:00Z", "2026-02-18T08:20:00Z", null],
        [1854, "Share a wishlist by link", "s.ramos", "main", "merged", 452, 38, "2026-02-13T10:20:00Z", "2026-03-03T09:37:00Z", "SHOP-2198"],
        [1853, "Fix typo in the checkout footer", "jpereira", "main", "merged", 1, 1, "2026-02-12T15:31:00Z", "2026-02-12T16:05:00Z", null],
        [1852, "Use the new price endpoint on the product page", "lars.h", "main", "merged", 119, 143, "2026-02-12T09:10:00Z", "2026-02-17T13:44:00Z", "SHOP-2214"]
    ].map(([number, title, author, base, state, additions, deletions, createdAt, mergedAt, ticketKey]) => ({
        number, title, author,
        url: "https://git.example.com/" + repoName + "/pull/" + number,
        base, state, additions, deletions, createdAt, mergedAt, ticketKey
    }));

    // key, title, type, status, priority, assignee, QA status, tester, updatedAt
    const tickets = [
        ["SHOP-2160", "Search results page is slow", "bug", "backlog", "low", "Lars Hennig", "not_started", null, "2026-02-19T09:40:00Z"],
        ["SHOP-2198", "Share a wishlist by link", "story", "testing", "medium", "Sofia Ramos", "in_progress", "Noor Haddad", "2026-03-11T15:02:00Z"],
        ["SHOP-2207", "Checkout errors in Dutch", "story", "done", "medium", "Joana Pereira", "passed", "Piotr Zielinski", "2026-02-25T10:11:00Z"],
        ["SHOP-2211", "Show stock per store", "story", "testing", "high", "Lars Hennig", "failed", "Noor Haddad", "2026-03-10T11:27:00Z"],
        ["SHOP-2214", "Product page uses the new price endpoint", "task", "done", "medium", "Lars Hennig", "passed", "Noor Haddad", "2026-02-19T13:20:00Z"],
        ["SHOP-2219", "Category pages load images too slowly", "bug", "done", "medium", "Michael Okafor", "passed", "Piotr Zielinski", "2026-02-24T08:58:00Z"],
        ["SHOP-2225", "VAT line missing on some invoices", "bug", "done", "high", "Tanja Wouters", "passed", "Piotr Zielinski", "2026-02-17T13:31:00Z"],
        ["SHOP-2230", "Remember the last used payment method", "story", "done", "medium", "Sofia Ramos", "passed", "Noor Haddad", "2026-03-04T10:07:00Z"],
        ["SHOP-2233", "Log out on all devices", "story", "done", "high", "Michael Okafor", "passed", "Piotr Zielinski", "2026-03-11T12:44:00Z"],
        ["SHOP-2236", "Order placed twice after a double click", "bug", "done", "high", "Michael Okafor", "passed", "Noor Haddad", "2026-02-24T14:36:00Z"],
        ["SHOP-2238", "Home page jumps while it loads", "bug", "done", "low", "Joana Pereira", "passed", "Piotr Zielinski", "2026-02-26T14:10:00Z"],
        ["SHOP-2240", "New filter sidebar", "story", "in_progress", "medium", "Lars Hennig", "not_started", null, "2026-03-05T09:41:00Z"],
        ["SHOP-2243", "Cookie banner forgets a refusal", "bug", "done", "medium", "Tanja Wouters", "passed", "Noor Haddad", "2026-03-03T09:15:00Z"],
        ["SHOP-2247", "Newsletter form on the new API", "task", "done", "low", "Michael Okafor", "not_needed", null, "2026-03-05T08:30:00Z"],
        ["SHOP-2249", "Show delivery costs before login", "story", "testing", "high", "Sofia Ramos", "not_started", null, "2026-03-04T16:26:00Z"],
        ["SHOP-2251", "Gift card balance in the cart", "story", "testing", "high", "Tanja Wouters", "in_progress", "Piotr Zielinski", "2026-03-11T10:53:00Z"],
        ["SHOP-2254", "Crash with an empty cart cookie", "bug", "done", "high", "Sofia Ramos", "passed", "Noor Haddad", "2026-03-05T11:09:00Z"],
        ["SHOP-2256", "House number additions in the address form", "story", "done", "medium", "Joana Pereira", "passed", "Piotr Zielinski", "2026-03-10T13:38:00Z"],
        ["SHOP-2259", "Delivery window on the order page", "story", "in_review", "medium", "Michael Okafor", "not_started", null, "2026-03-11T13:05:00Z"],
        ["SHOP-2261", "Address lookup fails now and then", "bug", "done", "medium", "Michael Okafor", "passed", "Noor Haddad", "2026-03-11T14:33:00Z"],
        ["SHOP-2263", "Size picker does not work with a screen reader", "bug", "testing", "medium", "Joana Pereira", "in_progress", "Noor Haddad", "2026-03-12T09:18:00Z"],
        ["SHOP-2266", "Split shipping costs are off by a cent", "bug", "testing", "high", "Tanja Wouters", "not_started", "Piotr Zielinski", "2026-03-12T10:45:00Z"]
    ].map(([key, title, type, status, priority, assignee, qaStatus, tester, updatedAt]) => ({
        key, title, type, status, priority, assignee,
        qa: { status: qaStatus, tester: tester },
        updatedAt
    }));

    const checkRepo = (repo) => {
        if (repo !== repoName) throw new Error("Repository not found: " + repo);
    };

    return {
        listReleases({ repo }) {
            checkRepo(repo);
            return { releases: releases };
        },
        listPullRequests({ repo, state, base, page = 1 }) {
            checkRepo(repo);
            const found = pullRequests.filter(p => (!state || p.state === state) && (!base || p.base === base));
            return {
                pullRequests: found.slice((page - 1) * 20, page * 20),
                nextPage: page * 20 < found.length ? page + 1 : null
            };
        },
        getTickets({ keys }) {
            if (keys.length > 50) throw new Error("Too many keys: at most 50 per call");
            return { tickets: tickets.filter(t => keys.indexOf(t.key) >= 0) };
        }
    };
}
