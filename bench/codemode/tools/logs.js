const messages = [n => `upstream timed out after ${n % 900}ms for request ${(n * 2654435761 >>> 0).toString(16).padStart(8, "0")}`, n => `user ${n % 5000} not found`, n => `connection to db-${n % 4} refused`, n => `payload of ${n * 13 % 70000} bytes rejected`];
function line(n) {
    const level = n % 9 === 0 ? "error" : n % 4 === 0 ? "warn" : "info";
    return JSON.stringify({ time: `2026-12-24T${String(n / 60 % 24 | 0).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}:00Z`, level, host: "web-" + n % 6, durationMs: n * 7919 % 1200,
        message: level === "error" ? messages[(n / 9 | 0) % 4](n) : `GET /api/items/${n * 31 % 1000} 200` });
}
({ input: { service: "checkout", hours: 24 }, tools: {
    queryLogs: ({ cursor }) => { const page = Number(cursor ?? 0); return { text: Array.from({ length: 160 }, (_, i) => line(page * 160 + i)).join("\n") + "\n", nextCursor: page < 4 ? String(page + 1) : null }; },
} })
