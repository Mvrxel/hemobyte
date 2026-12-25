async ({ services }) => {
  const getStatus = async (name) => {
    try {
      const [metrics, deploys] = await Promise.all([
        getMetrics({ service: name, window: "1h", series: ["latency", "errors"] }),
        listDeploys({ service: name, limit: 3 }),
      ]);
      const avg = (values) => values.reduce((a, b) => a + b, 0) / values.length;
      const latency = metrics.latency.map((p) => p.value);
      const errors = metrics.errors.map((p) => p.value);
      const sorted = [...latency].sort((a, b) => a - b);
      return {
        name,
        healthy: avg(errors) < 1,
        latency: { avg: +avg(latency).toFixed(1), p99: sorted[Math.floor(sorted.length * 0.99)], max: Math.max(...latency) },
        errorRate: +avg(errors).toFixed(3),
        lastDeploy: deploys[0]?.version ?? "none",
      };
    } catch (err) {
      return { name, healthy: false, error: err.message };
    }
  };

  const statuses = [];
  for (const service of services) {
    statuses.push(await getStatus(service));
  }

  const unhealthy = statuses.filter((s) => !s.healthy);
  if (unhealthy.length > 0) {
    await sendAlert({
      channel: "#ops",
      text: unhealthy.map((s) => `• *${s.name}*: ${s.error ?? `${s.errorRate}% errors, p99 ${s.latency.p99}ms`}`).join("\n"),
    });
  }
  return { ok: unhealthy.length === 0, statuses };
}
