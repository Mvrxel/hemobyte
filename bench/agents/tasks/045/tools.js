(now) => {
    const two = n => (n < 10 ? "0" : "") + n;
    const danishPlaces = ["Ribe, Denmark", "Blåvand, Denmark", "Blåvand, Denmark", "Billund, Denmark", "Blåvand, Denmark", "Esbjerg, Denmark", "Blåvand, Denmark", "Henne Strand, Denmark", "Ribe, Denmark"];

    // 1 July to 2 August 2026, with many more pictures from 18 to 26 July
    const library = [];
    for (let d = 0; d < 33; d++) {
        const date = d < 31 ? "2026-07-" + two(d + 1) : "2026-08-" + two(d - 30);
        const away = d >= 17 && d <= 25;
        const count = away ? 14 + (d * 5) % 9 : 2 + (d * 7) % 5;
        for (let j = 0; j < count; j++) {
            const k = library.length;
            const minutes = 8 * 60 + Math.floor(j * 780 / count) + k % 7;
            const kind = k % 11 === 4 ? "video" : k % 13 === 6 ? "screenshot" : "photo";
            library.push({
                id: "med_" + (70310 + k * 3),
                filename: kind === "video" ? "IMG_" + (4100 + k) + ".MOV" : kind === "screenshot" ? "Screenshot_" + (4100 + k) + ".png" : "IMG_" + (4100 + k) + ".HEIC",
                kind: kind,
                takenAt: date + "T" + two(Math.floor(minutes / 60)) + ":" + two(minutes % 60) + ":00",
                place: kind === "screenshot" || k % 6 === 2 ? null : away ? danishPlaces[d - 17] : "Hanover, Germany",
                width: kind === "screenshot" ? 1179 : 4032,
                height: kind === "screenshot" ? 2556 : 3024,
                favorite: k % 17 === 3
            });
        }
    }
    library.reverse();

    const albums = [
        { id: "alb_a1", title: "Family favourites", shared: true, sharedWith: ["Oma Gisela", "Opa Werner", "Tim"] },
        { id: "alb_b7", title: "Denmark 2023", shared: true, sharedWith: ["Oma Gisela", "Opa Werner"] },
        { id: "alb_c2", title: "Garden", shared: false, sharedWith: [] },
        { id: "alb_d9", title: "Denmark 2026", shared: true, sharedWith: ["Oma Gisela", "Opa Werner", "Tim"] },
        { id: "alb_e4", title: "Paul's first school day", shared: true, sharedWith: ["Tim"] }
    ];

    const contents = { alb_a1: [], alb_b7: [], alb_c2: [], alb_d9: [], alb_e4: [] };
    for (let i = 0; i < 130; i++) contents.alb_b7.push({ mediaId: "med_" + (20100 + i * 2), addedBy: "Katrin" });
    for (let i = 0; i < 24; i++) contents.alb_a1.push({ mediaId: "med_" + (31000 + i * 5), addedBy: "Katrin" });
    for (let i = 0; i < 9; i++) contents.alb_c2.push({ mediaId: "med_" + (41200 + i * 4), addedBy: "Katrin" });
    for (let i = 0; i < 17; i++) contents.alb_e4.push({ mediaId: "med_" + (52050 + i), addedBy: "Katrin" });
    // Tim's pictures come from his own library
    for (let i = 0; i < 8; i++) contents.alb_d9.push({ mediaId: "med_t" + (610 + i), addedBy: "Tim" });
    // Katrin has already added some from the first two days
    library.filter(m => m.kind === "photo" && m.takenAt >= "2026-07-18" && m.takenAt < "2026-07-20").forEach((m, i) => {
        if (i % 2 === 0) contents.alb_d9.push({ mediaId: m.id, addedBy: "Katrin" });
    });

    let addCalls = 0;
    const needAlbum = id => {
        if (!albums.some(a => a.id === id)) throw new Error("Album not found: " + id);
    };
    const pageOf = (list, size, pageToken) => {
        const start = pageToken ? Number(pageToken.slice(2)) : 0;
        return { items: list.slice(start, start + size), nextPageToken: start + size < list.length ? "p_" + (start + size) : null };
    };

    return {
        listAlbums() {
            return { albums: albums.map(a => ({ id: a.id, title: a.title, itemCount: contents[a.id].length, shared: a.shared, sharedWith: a.sharedWith })) };
        },
        listAlbumItems({ albumId, pageToken }) {
            needAlbum(albumId);
            return pageOf(contents[albumId], 100, pageToken);
        },
        searchLibrary({ takenFrom, takenTo, pageToken } = {}) {
            const found = library.filter(m => (!takenFrom || m.takenAt.slice(0, 10) >= takenFrom) && (!takenTo || m.takenAt.slice(0, 10) <= takenTo));
            return pageOf(found, 50, pageToken);
        },
        addToAlbum({ albumId, mediaIds }) {
            needAlbum(albumId);
            if (mediaIds.length > 25) throw new Error("Too many items: at most 25 per call");
            mediaIds.forEach(id => {
                if (!library.some(m => m.id === id)) throw new Error("Item not in your library: " + id);
            });
            addCalls++;
            if (addCalls === 2 || addCalls === 5) throw new Error("Service temporarily unavailable");
            let added = 0;
            mediaIds.forEach(id => {
                if (!contents[albumId].some(c => c.mediaId === id)) {
                    contents[albumId].push({ mediaId: id, addedBy: "Katrin" });
                    added++;
                }
            });
            return { added: added, alreadyInAlbum: mediaIds.length - added };
        }
    };
}
