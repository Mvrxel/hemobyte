const base = { service: { name: "${APP}", port: 8080, hosts: ["${HOST}", "localhost"], tls: { enabled: true, cert: "/etc/${APP}/cert.pem", ciphers: ["A", "B", "C"] } }, database: { url: "postgres://${DB_USER}@${DB_HOST}/${APP}", pool: { min: 2, max: 10, idleSeconds: 30 } },
    logging: { level: "info", format: "json", fields: { service: "${APP}", region: "${REGION}" } }, features: Object.fromEntries(Array.from({ length: 24 }, (_, i) => ["feature" + i, { enabled: i % 2 === 0, rollout: i * 4, owner: "team-" + i % 5 }])) };
const overrides = { staging: { service: { port: 8081 }, logging: { level: "debug" }, features: { feature3: { enabled: true }, feature8: { rollout: 100 } } }, production: { database: { pool: { max: 80 } }, service: { tls: { ciphers: ["C"] } }, features: { feature1: { enabled: true, rollout: 50 } } }, development: { service: { tls: { enabled: false } }, database: { url: "sqlite:///tmp/${APP}.db" } } };
({ input: { app: "checkout", environments: ["development", "staging", "production"] }, tools: {
    readConfig: ({ name }) => name === "base" ? base : overrides[name],
    getVariables: ({ app, env }) => ({ APP: app, HOST: `${env}.example.test`, DB_USER: "svc_" + app, DB_HOST: "db-" + env, ...(env === "staging" ? {} : { REGION: "eu-1" }) }),
    writeConfig: ({ env }) => ({ env, version: env.length }),
} })
