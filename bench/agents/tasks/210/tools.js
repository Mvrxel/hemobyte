(now) => {
    // Sold at, title, category, buyer, status, price, shipping charged, fee, label
    const rows = [
        ["2026-06-28T23:41:10Z", "Miles Davis - Kind of Blue, 1962 pressing VG+", "vinyl", "Carl Jensen", "completed", 85, 6.5, 12.14, 5.22],
        ["2026-06-27T15:02:33Z", "Oak record cabinet, holds about 300 LPs", "furniture", "Denise Alvarado", "completed", 140, 0, 18.55, null],
        ["2026-06-25T18:20:47Z", "Joni Mitchell - Blue, first press", "vinyl", "Hannah Whitlock", "completed", 62, 6.5, 9.08, 5.22],
        ["2026-06-21T01:15:09Z", "Fleetwood Mac - Rumours", "vinyl", "Omar Haddad", "completed", 24, 5, 3.84, 4.63],
        ["2026-06-19T20:33:51Z", "Box of 40 classical LPs, pickup only", "vinyl", "Ruth Ferrante", "completed", 60, 0, 7.95, null],
        ["2026-06-17T12:48:26Z", "John Coltrane - Blue Train, Blue Note mono", "vinyl", "T. Nakamura", "refunded", 210, 9, 29.02, 8.75],
        ["2026-06-14T16:09:30Z", "Men's wool overcoat, 42R", "clothing", "Philip Grady", "completed", 55, 12, 8.88, 11.4],
        ["2026-06-12T22:57:18Z", "Steely Dan - Aja, half speed master", "vinyl", "Lori Beckstrom", "completed", 48, 5, 7.02, 4.63],
        ["2026-06-08T14:30:02Z", "The Beatles - Abbey Road, 1969", "vinyl", "Kevin O'Dell", "completed", 72.5, 6.5, 10.47, 5.22],
        ["2026-06-05T19:44:55Z", "Technics SL-1200 MK2 turntable", "audio_equipment", "Marcus Bell", "completed", 425, 38, 61.35, 41.9],
        ["2026-06-03T03:12:40Z", "Carole King - Tapestry", "vinyl", "Jean Pruitt", "completed", 15, 5, 2.65, 4.63],
        ["2026-05-30T17:26:14Z", "Pink Floyd - The Dark Side of the Moon, with posters", "vinyl", "Andre Silva", "completed", 95, 6.5, 13.45, 5.22],
        ["2026-05-27T21:03:39Z", "Led Zeppelin - IV", "vinyl", "Gina Marsh", "cancelled", 38, 5, 0, null],
        ["2026-05-26T13:55:07Z", "Led Zeppelin - IV", "vinyl", "Walt Drummond", "completed", 36, 5, 5.43, 4.63],
        ["2026-05-22T16:40:21Z", "Lot of 25 jazz CDs", "cds", "Ingrid Moe", "completed", 45, 7.5, 6.96, 7.1],
        ["2026-05-19T23:18:58Z", "Bill Evans Trio - Waltz for Debby", "vinyl", "Sofia Lindqvist", "completed", 130, 6.5, 18.09, 5.22],
        ["2026-05-15T15:27:33Z", "Marvin Gaye - What's Going On", "vinyl", "Terrence Cole", "completed", 44, 5, 6.49, 4.63],
        ["2026-05-11T20:01:46Z", "Dave Brubeck - Time Out, six-eye label", "vinyl", "Peggy Lund", "completed", 32, 5, 4.9, 4.63],
        ["2026-05-08T18:50:12Z", "Simon & Garfunkel - Bookends", "vinyl", "Nate Kowalski", "completed", 14, 5, 2.52, 4.63],
        ["2026-05-02T14:14:14Z", "Woodworking magazines 1984-1991", "books", "Harold Finch", "completed", 30, 14, 5.83, 13.65],
        ["2026-04-28T22:36:05Z", "Van Morrison - Astral Weeks, green label", "vinyl", "Claire Dupont", "completed", 58, 6.5, 8.55, 5.22],
        ["2026-04-24T19:08:29Z", "Nina Simone - Pastel Blues", "vinyl", "Yusuf Demir", "completed", 41, 5, 6.1, 4.63],
        ["2026-04-19T12:22:50Z", "Bob Dylan - Blonde on Blonde, 2 LP", "vinyl", "Becky Tran", "completed", 66, 7.5, 9.74, 6.07],
        ["2026-04-16T17:59:37Z", "Creedence Clearwater Revival - Cosmo's Factory", "vinyl", "Luis Ortega", "completed", 18, 5, 3.05, 4.63],
        ["2026-04-11T21:45:03Z", "Stevie Wonder - Innervisions", "vinyl", "Pam Hollis", "completed", 27.5, 5, 4.31, 4.63],
        ["2026-04-07T16:31:44Z", "Box of 60 rock and pop singles, 45 rpm", "vinyl", "Ray Castellano", "completed", 75, 11, 11.4, 10.2],
        ["2026-03-29T13:07:19Z", "Thelonious Monk - Brilliant Corners", "vinyl", "Agnes Vogel", "completed", 88, 6.5, 12.52, 5.22],
        ["2026-03-26T00:52:08Z", "Neil Young - Harvest", "vinyl", "Curtis Yang", "completed", 22, 5, 3.58, 4.63],
        ["2026-02-15T18:11:27Z", "Kids' bike 20 inch, blue", "other", "Monica Reyes", "completed", 65, 0, 8.61, null],
        ["2025-11-09T20:24:56Z", "Dinner table, seats six", "furniture", "Jim Novak", "completed", 180, 0, 23.85, null],
    ];
    const sales = rows.map((r, i) => ({
        id: "sale_" + (90440 - i * 37), listingTitle: r[1], category: r[2], soldAt: r[0], buyerName: r[3], status: r[4],
        itemPrice: r[5], shippingCharged: r[6], marketplaceFee: r[7], labelCost: r[8],
    }));

    return {
        listSales({ from, to }) {
            return { sales: sales.filter(s => s.soldAt.slice(0, 10) >= from && s.soldAt.slice(0, 10) <= to).slice(0, 200) };
        },
    };
}
