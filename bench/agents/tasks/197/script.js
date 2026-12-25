const TICKET_ID = 88213;
const THREE_WEEKS_FROM_TODAY = "2026-08-11"; // today is 21 July 2026

const notSent = (problem, details) => ({ sent: false, problem, ...details });

const [ticket, delayedSearch, certificateSearch] = await Promise.all([
  tools.getTicket({ ticketId: TICKET_ID }),
  tools.searchMacros({ name: "Licence delayed" }),
  tools.searchMacros({ name: "Temporary certificate" }),
]);

// The search also finds macros with longer names, so prefer the exact name
const pickMacro = (macros, name) => {
  const exact = macros
    .filter((m) => m.name.trim().toLowerCase() === name.toLowerCase())
    .sort((a, b) => b.updatedOn.localeCompare(a.updatedOn));
  return exact[0] ?? (macros.length === 1 ? macros[0] : null);
};

const delayedMacro = pickMacro(delayedSearch.macros, "Licence delayed");
if (!delayedMacro) {
  return notSent('The macro "Licence delayed" was not found.', { macrosFound: delayedSearch.macros.map((m) => m.name) });
}
if (!ticket.applicationNumber) {
  return notSent("The ticket has no application number.", { ticket });
}

const application = await tools.getApplication({ applicationNumber: ticket.applicationNumber });
if (application.applicant.lastName.trim().toLowerCase() !== "okafor") {
  return notSent("The application on the ticket does not belong to Mr Okafor.", { requester: ticket.requester, application });
}
if (!application.delay) {
  return notSent("No delay is recorded for the application, so there is no reason and no new date.", { application });
}
if (application.stage === "posted" || application.stage === "rejected") {
  return notSent(`The application is already ${application.stage}, so the delay message would be wrong.`, { application });
}

const formatDate = (value) =>
  new Date(`${value.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
const toParagraphs = (body) => body.replace(/\r\n/g, "\n").trim().split(/\n(?:[ \t]*\n)+/);
const isClosing = (paragraph) => /^\s*kind regards/i.test(paragraph);

const paragraphs = toParagraphs(delayedMacro.body);
const needsCertificate = application.delay.newExpectedOn.slice(0, 10) > THREE_WEEKS_FROM_TODAY;
if (needsCertificate) {
  const certificateMacro = pickMacro(certificateSearch.macros, "Temporary certificate");
  if (!certificateMacro) {
    return notSent('The macro "Temporary certificate" is needed but was not found.', {
      macrosFound: certificateSearch.macros.map((m) => m.name),
    });
  }
  const closingIndex = paragraphs.map(isClosing).lastIndexOf(true);
  if (closingIndex === -1) {
    return notSent('The macro "Licence delayed" has no paragraph that starts with "Kind regards".', { macro: delayedMacro });
  }
  // Only the text itself, in case the macro has a greeting and a closing of its own
  const certificateText = toParagraphs(certificateMacro.body).filter((p) => !isClosing(p) && !/^\s*dear\b/i.test(p));
  paragraphs.splice(closingIndex, 0, ...certificateText);
}

const values = {
  title: application.applicant.title,
  last_name: application.applicant.lastName,
  application_number: application.number,
  received_on: formatDate(application.receivedOn),
  delay_reason: application.delay.reason,
  expected_on: formatDate(application.delay.newExpectedOn),
  agent_name: ticket.assignee && ticket.assignee.name,
};
const missing = new Set();
const body = paragraphs.join("\n\n").replace(/\{\{\s*(\w+)\s*\}\}/g, (placeholder, key) => {
  const value = values[key];
  if (!value) {
    missing.add(placeholder);
    return placeholder;
  }
  return value.trim();
});
if (missing.size > 0 || /\{\{|\}\}/.test(body)) {
  return notSent("Some placeholders could not be filled in.", { missing: [...missing], draft: body });
}

const result = await tools.sendReply({ ticketId: TICKET_ID, body, newStatus: "pending" });

return {
  sent: true,
  messageId: result.messageId,
  ticketStatus: result.status,
  sentTo: ticket.requester,
  newDate: values.expected_on,
  temporaryCertificateAdded: needsCertificate,
  body,
};
