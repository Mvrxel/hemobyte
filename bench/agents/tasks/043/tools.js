(now) => {
    const services = [
        { id: "svc-adguard", name: "Ad blocker", status: "running", address: "192.168.1.10:3000", memoryMb: 96, startedAt: "2026-09-30T05:00:12Z" },
        { id: "svc-homeassistant", name: "Home Assistant", status: "running", address: "home.hollis.lan", memoryMb: 612, startedAt: "2026-10-18T07:41:55Z" },
        { id: "svc-jellyfin", name: "Jellyfin films", status: "running", address: "films.hollis.lan", memoryMb: 480, startedAt: "2026-09-30T05:00:31Z" },
        { id: "svc-minecraft", name: "Minecraft", status: "not_responding", address: "play.hollis.lan:25565", memoryMb: 3985, startedAt: "2026-10-21T16:20:03Z" },
        { id: "svc-paperless", name: "Paperless documents", status: "running", address: "papers.hollis.lan", memoryMb: 355, startedAt: "2026-09-30T05:00:44Z" },
        { id: "svc-photos", name: "Photo library", status: "running", address: "photos.hollis.lan", memoryMb: 1240, startedAt: "2026-10-11T19:02:17Z" },
        { id: "svc-printer", name: "Print server", status: "stopped", address: null, memoryMb: 0, startedAt: null },
        { id: "svc-backup", name: "Nightly backup", status: "running", address: null, memoryMb: 58, startedAt: "2026-09-30T05:01:02Z" }
    ];
    const chats = ["Family", "Parents", "Grandparents"];
    let sent = 0;
    return {
        listServices() {
            return { host: "hollis-box", services: services.map((s) => ({ ...s })) };
        },
        restartService({ serviceId }) {
            const service = services.find((s) => s.id === serviceId);
            if (!service) throw new Error("Unknown service: " + serviceId);
            service.status = "running";
            service.memoryMb = service.id === "svc-minecraft" ? 1820 : 120;
            service.startedAt = "2026-10-24T14:06:10Z";
            return { ...service };
        },
        postToChat({ chat, text }) {
            if (chats.indexOf(chat) === -1) throw new Error("Unknown chat: " + chat);
            if (!text) throw new Error("The message is empty");
            sent += 1;
            return { messageId: "msg-" + (8840 + sent), chat: chat, text: text };
        }
    };
}
