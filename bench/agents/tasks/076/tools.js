(now) => {
    const teams = [
        { id: "team-acc", name: "Accounts", leadUserId: "u-1180", chatChannel: "#accounts-dev" },
        { id: "team-onb", name: "Onboarding", leadUserId: "u-1544", chatChannel: "#onboarding" },
        { id: "team-pay", name: "Payments", leadUserId: "u-2031", chatChannel: "#payments-dev" },
        { id: "team-plt", name: "Platform", leadUserId: "u-1009", chatChannel: null },
    ];
    const users = [
        ["u-1009", "Gareth Llewellyn", "team-plt"],
        ["u-1180", "Marijke de Wit", "team-acc"],
        ["u-1544", "Stefan Ilić", "team-onb"],
        ["u-2031", "Rosalind Achebe", "team-pay"],
        ["u-2207", "Pieter Vandamme", "team-pay"],
        ["u-2214", "Yasmin Haddad", "team-pay"],
        ["u-2260", "Callum Reid", "team-pay"],
        ["u-2288", "Ewa Lisowska", "team-pay"],
        ["u-1192", "Joris Bakker", "team-acc"],
        ["u-1571", "Noor Rahman", "team-onb"],
    ].map(u => ({
        id: u[0],
        name: u[1],
        email: u[1].toLowerCase().replace("ć", "c").split(" ").join(".") + "@noordbank.example",
        teamId: u[2],
    }));
    const services = [
        ["svc-011", "account-overview", "team-acc", 1, "active", "Balances and transactions for web and app"],
        ["svc-012", "account-statements", "team-acc", 2, "active", "Monthly statements as PDF"],
        ["svc-043", "card-authorisation", "team-pay", 1, "active", "Approves or declines card payments"],
        ["svc-047", "cheque-clearing", "team-pay", 3, "retired", null],
        ["svc-021", "customer-signup", "team-onb", 1, "active", "Opening an account online"],
        ["svc-048", "fx-rates", "team-pay", 2, "active", "Exchange rates, updated every minute"],
        ["svc-022", "identity-check", "team-onb", 1, "active", "Video identification and passport check"],
        ["svc-046", "instant-payments", "team-pay", 1, "active", "Transfers that arrive within ten seconds"],
        ["svc-041", "payment-gateway", "team-pay", 1, "active", "Entry point for all payments"],
        ["svc-045", "payment-notifications", "team-pay", 2, "active", null],
        ["svc-042", "sepa-transfer", "team-pay", 1, "active", "Batches for the clearing house"],
        ["svc-031", "service-catalogue", "team-plt", 3, "active", null],
        ["svc-044", "standing-orders", "team-pay", 2, "active", "Repeated transfers"],
    ].map(s => ({ id: s[0], name: s[1], teamId: s[2], tier: s[3], lifecycle: s[4], description: s[5] }));
    const S = "staging";
    const P = "production";
    const ok = "succeeded";
    // service, environment, version, status, deployed at, user, change ticket
    const deployments = [
        ["svc-041", S, "8.11.0", ok, "2026-05-19T14:32:10Z", "u-2207", null],
        ["svc-045", S, "4.3.1", ok, "2026-05-19T09:10:44Z", "u-2288", null],
        ["svc-012", S, "2.8.0", ok, "2026-05-19T08:27:31Z", "u-1192", null],
        ["svc-046", S, "1.12.1", "failed", "2026-05-18T16:20:05Z", "u-2031", null],
        ["svc-045", P, "4.3.0", "failed", "2026-05-18T12:05:19Z", "u-2288", "CHG-30988"],
        ["svc-045", S, "4.3.0", ok, "2026-05-15T13:48:52Z", "u-2214", null],
        ["svc-046", S, "1.12.0", ok, "2026-05-15T10:02:37Z", "u-2260", null],
        ["svc-021", S, "11.0.0", ok, "2026-05-14T15:15:00Z", "u-1571", null],
        ["svc-043", S, "3.18.0", "rolled_back", "2026-05-14T11:39:26Z", "u-2214", null],
        ["svc-042", P, "5.2.1", ok, "2026-05-13T19:47:03Z", "u-2031", "CHG-30951"],
        ["svc-048", S, "6.1.0", ok, "2026-05-13T09:55:41Z", "u-2214", null],
        ["svc-011", P, "7.4.2", ok, "2026-05-12T17:00:12Z", "u-1180", "CHG-30940"],
        ["svc-011", S, "7.4.2", ok, "2026-05-11T09:30:29Z", "u-1192", null],
        ["svc-041", S, "8.10.1", ok, "2026-05-08T13:21:17Z", "u-2260", null],
        ["svc-041", S, "8.10.0", "failed", "2026-05-07T15:44:50Z", "u-2260", null],
        ["svc-044", P, "2.6.0", ok, "2026-05-06T17:12:35Z", "u-2207", "CHG-30902"],
        ["svc-044", S, "2.6.0", ok, "2026-05-04T10:18:22Z", "u-2207", null],
        ["svc-042", P, "5.2.0", ok, "2026-04-29T17:05:48Z", "u-2288", "CHG-30866"],
        ["svc-022", P, "3.0.7", ok, "2026-04-28T17:31:09Z", "u-1544", "CHG-30851"],
        ["svc-042", S, "5.2.0", ok, "2026-04-27T11:26:14Z", "u-2288", null],
        ["svc-022", S, "3.0.7", ok, "2026-04-27T08:59:33Z", "u-1571", null],
        ["svc-041", P, "8.9.2", ok, "2026-04-22T17:08:56Z", "u-2031", "CHG-30810"],
        ["svc-046", P, "1.11.3", ok, "2026-04-21T17:15:20Z", "u-2260", "CHG-30797"],
        ["svc-041", S, "8.9.2", ok, "2026-04-20T14:50:41Z", "u-2207", null],
        ["svc-046", S, "1.11.3", ok, "2026-04-17T12:33:58Z", "u-2214", null],
        ["svc-045", P, "4.2.7", ok, "2026-04-15T17:20:02Z", "u-2214", "CHG-30755"],
        ["svc-045", S, "4.2.7", ok, "2026-04-14T09:42:16Z", "u-2214", null],
        ["svc-043", P, "3.17.4", ok, "2026-04-09T18:02:49Z", "u-2031", "CHG-30712"],
        ["svc-043", S, "3.17.4", ok, "2026-04-07T10:11:38Z", "u-2288", null],
        ["svc-012", P, "2.7.5", ok, "2026-04-02T17:36:27Z", "u-1180", "CHG-30690"],
        ["svc-012", S, "2.7.5", ok, "2026-03-31T09:05:11Z", "u-1192", null],
        ["svc-021", P, "10.6.1", ok, "2026-03-26T17:22:45Z", "u-1544", "CHG-30641"],
        ["svc-021", S, "10.6.1", ok, "2026-03-25T13:14:08Z", "u-1571", null],
        ["svc-048", P, "6.0.4", ok, "2026-03-18T17:40:30Z", "u-2260", "CHG-30588"],
        ["svc-048", S, "6.0.4", ok, "2026-03-17T10:29:54Z", "u-2260", null],
        ["svc-031", P, "0.9.0", ok, "2026-03-05T11:00:00Z", "u-1009", null],
        ["svc-031", S, "0.9.0", ok, "2026-03-05T09:45:13Z", "u-1009", null],
        ["svc-047", P, "1.4.9", ok, "2024-11-12T17:18:39Z", "u-2031", "CHG-24417"],
        ["svc-047", S, "1.4.9", ok, "2024-11-11T10:52:26Z", "u-2031", null],
    ].map((d, i) => ({
        id: "dep-" + (58340 - i * 7),
        serviceId: d[0],
        environment: d[1],
        version: d[2],
        status: d[3],
        deployedAt: d[4],
        deployedBy: d[5],
        changeTicket: d[6],
    }));
    return {
        listTeams() {
            return { teams };
        },
        listServices({ teamId }) {
            return { services: services.filter(s => !teamId || s.teamId === teamId) };
        },
        listDeployments({ serviceId, environment, limit = 10 }) {
            if (!services.some(s => s.id === serviceId)) throw new Error("Service not found: " + serviceId);
            if (limit < 1 || limit > 50) throw new Error("limit must be between 1 and 50");
            return {
                deployments: deployments
                    .filter(d => d.serviceId === serviceId && (!environment || d.environment === environment))
                    .slice(0, limit),
            };
        },
        getUser({ userId }) {
            const user = users.find(u => u.id === userId);
            if (!user) throw new Error("User not found: " + userId);
            return user;
        },
    };
}
