const series = (seed, scale) => Array.from({ length: 60 }, (_, i) => ({ t: 1766560000 + i * 60, value: ((seed * 31 + i * i * 7) % 997) / 997 * scale }));
({ input: { services: ["api", "web", "worker", "billing", "search", "auth"] }, tools: {
    getMetrics: ({ service }) => { if (service === "search") throw new Error("metrics for search are not available"); const n = service.length * 7 + service.charCodeAt(0); return { service, latency: series(n, 400), errors: series(n + 3, service === "billing" ? 6 : 1.5) }; },
    listDeploys: ({ service, limit }) => Array.from({ length: limit }, (_, i) => ({ version: `${service}-1.${40 - i}.0`, at: `2026-12-2${3 - i}T10:00:00Z`, by: "ci" })),
    sendAlert: ({ text }) => ({ ok: true, length: text.length }),
} })
