(now) => {
    const cameras = [
        { id: "cam-71d2", name: "Driveway", model: "TrailEye 300", batteryPercent: 38, freeMegabytes: 11904 },
        { id: "cam-90b8", name: "Back garden", model: "TrailEye 500 Night", batteryPercent: 61, freeMegabytes: 20418 },
    ];

    const two = n => (n < 10 ? "0" : "") + n;
    const days = [];
    for (let d = 25; d <= 31; d++) days.push("2026-10-" + two(d));
    for (let d = 1; d <= 30; d++) days.push("2026-11-" + two(d));
    days.push("2026-12-01");

    // A visitor comes on `on` of every `of` days, `clips` times, at one of the `hours`. `until` is its last day.
    const visitors = {
        "cam-90b8": [
            { subject: "hedgehog", on: 5, of: 7, clips: 2, hours: [21, 22, 20, 22, 23, 22, 1], until: "2026-11-19" },
            { subject: "fox", on: 4, of: 9, clips: 2, hours: [4, 5, 23, 5, 3], until: "2026-12-01" },
            { subject: "badger", on: 1, of: 6, clips: 1, hours: [2, 3, 2], until: "2026-12-01" },
            { subject: "squirrel", on: 7, of: 10, clips: 3, hours: [8, 10, 9, 14, 9, 11, 9, 15], until: "2026-12-01" },
            { subject: "mouse", on: 3, of: 8, clips: 1, hours: [19, 20, 19, 3], until: "2026-12-01" },
            { subject: "blackbird", on: 6, of: 7, clips: 2, hours: [7, 8, 7, 16, 12], until: "2026-12-01" },
            { subject: "robin", on: 3, of: 5, clips: 1, hours: [8, 13, 8, 15], until: "2026-12-01" },
            { subject: "cat", on: 8, of: 9, clips: 2, hours: [6, 18, 22, 7, 17], until: "2026-12-01" },
            { subject: "person", on: 2, of: 7, clips: 2, hours: [10, 11, 15], until: "2026-12-01" },
            { subject: null, on: 2, of: 5, clips: 1, hours: [0, 5, 13, 17], until: "2026-12-01" },
        ],
        "cam-71d2": [
            { subject: "person", on: 9, of: 10, clips: 4, hours: [8, 9, 13, 17, 18], until: "2026-12-01" },
            { subject: "cat", on: 1, of: 2, clips: 1, hours: [6, 21], until: "2026-12-01" },
            { subject: "fox", on: 1, of: 4, clips: 1, hours: [1, 2, 23], until: "2026-12-01" },
            { subject: "dog", on: 2, of: 7, clips: 1, hours: [8, 17], until: "2026-12-01" },
        ],
    };

    const clipsOf = {};
    let number = 48210;
    for (const camera of cameras) {
        const clips = [];
        visitors[camera.id].forEach((visitor, v) => {
            days.forEach((day, d) => {
                if (day > visitor.until || (d * 5 + v * 2) % visitor.of >= visitor.on) return;
                for (let n = 0; n < visitor.clips; n++) {
                    const hour = visitor.hours[(d * 3 + n * 2 + v) % visitor.hours.length];
                    const mix = d * 37 + n * 61 + v * 17;
                    clips.push({
                        id: "",
                        cameraId: camera.id,
                        recordedAt: day + "T" + two(hour) + ":" + two((mix + n * 7) % 60) + ":" + two((mix * 7 + 11) % 60),
                        durationSeconds: 6 + mix % 25,
                        subject: visitor.subject,
                        confidence: visitor.subject === null ? null : (99 - mix % 44) / 100,
                        temperatureCelsius: 11 - Math.floor(d / 6) - (hour < 7 || hour > 20 ? 4 : 0),
                        starred: mix % 41 === 0,
                    });
                }
            });
        });
        clips.sort((a, b) => a.recordedAt < b.recordedAt ? -1 : a.recordedAt > b.recordedAt ? 1 : 0);
        clips.forEach(clip => { clip.id = "clip-" + number++; });
        clipsOf[camera.id] = clips;
    }

    return {
        listCameras() {
            return { cameras: cameras };
        },
        listClips({ cameraId, from, to, page = 1 }) {
            if (!Object.prototype.hasOwnProperty.call(clipsOf, cameraId)) throw new Error("Unknown camera: " + cameraId);
            const found = clipsOf[cameraId].filter(c => c.recordedAt.slice(0, 10) >= from && c.recordedAt.slice(0, 10) <= to);
            return { clips: found.slice((page - 1) * 100, page * 100), nextPage: page * 100 < found.length ? page + 1 : null, totalClips: found.length };
        },
    };
}
