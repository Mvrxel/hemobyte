const PATH = "/etc/intranet/intranet.conf";

const [web02, web03] = await Promise.all([
  tools.readFile({ host: "web-02", path: PATH }),
  tools.readFile({ host: "web-03", path: PATH }),
]);

// Removes a comment after the value. A # inside quotes or in the middle of a word belongs to the value.
function withoutComment(text) {
  let quote = null;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quote) {
      if (char === quote) quote = null;
    } else if ((char === '"' || char === "'") && text.slice(0, i).trim() === "") {
      quote = char;
    } else if (char === "#" && (i === 0 || /\s/.test(text[i - 1]))) {
      return text.slice(0, i).trim();
    }
  }
  return text.trim();
}

function parse(content) {
  const settings = new Map(); // name -> all values, in the order of the file
  const commentedOut = new Map();
  const otherLines = [];
  for (const rawLine of content.split("\n")) {
    const line = rawLine.trim();
    if (line === "") continue;
    if (line.startsWith("#")) {
      const match = /^#+\s*([\w.-]+)\s*=\s*(.*)$/.exec(line);
      if (match) commentedOut.set(match[1], match[2].trim());
      continue;
    }
    const equals = line.indexOf("=");
    if (equals < 1) {
      otherLines.push(line);
      continue;
    }
    const name = line.slice(0, equals).trim();
    const values = settings.get(name) ?? [];
    values.push(withoutComment(line.slice(equals + 1)));
    settings.set(name, values);
  }
  return { settings, commentedOut, otherLines };
}

const a = parse(web02.content);
const b = parse(web03.content);

const isIp = (value) => /^\d{1,3}(\.\d{1,3}){3}(\/\d+)?$/.test(value) || /^[0-9a-f]*:[0-9a-f:]+(\/\d+)?$/i.test(value);

// The server's own host name and IP address, but not those of other machines such as db_host.
function isOwnIdentity(name, values) {
  const plain = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (/^(server|node|local|machine|own)?(hostname|host|fqdn)$|^(server|node|machine)name$/.test(plain)) return true;
  return (
    /^(server|node|local|machine|host|own|listen|bind)?(ip|ipaddr|ipaddress|ipv4|ipv6|ipv4address|ipv6address|addr|address)$/.test(plain) &&
    values.every(isIp)
  );
}

// A setting that is there several times is shown with all its values.
const show = (values) => (values === undefined ? null : values.length === 1 ? values[0] : values);

const different = [];
const onlyOnWeb02 = [];
const onlyOnWeb03 = [];
const skipped = [];
let sameCount = 0;

const names = [...new Set([...a.settings.keys(), ...b.settings.keys()])].sort();
for (const name of names) {
  const valuesA = a.settings.get(name);
  const valuesB = b.settings.get(name);
  if (valuesA && valuesB && JSON.stringify(valuesA) === JSON.stringify(valuesB)) {
    sameCount++;
  } else if (isOwnIdentity(name, [...(valuesA ?? []), ...(valuesB ?? [])])) {
    skipped.push({ name, web02: show(valuesA), web03: show(valuesB) });
  } else if (!valuesB) {
    onlyOnWeb02.push({
      name,
      web02: show(valuesA),
      ...(b.commentedOut.has(name) ? { commentedOutOnWeb03: b.commentedOut.get(name) } : {}),
    });
  } else if (!valuesA) {
    onlyOnWeb03.push({
      name,
      web03: show(valuesB),
      ...(a.commentedOut.has(name) ? { commentedOutOnWeb02: a.commentedOut.get(name) } : {}),
    });
  } else {
    different.push({ name, web02: show(valuesA), web03: show(valuesB) });
  }
}

return {
  different,
  onlyOnWeb02,
  onlyOnWeb03,
  skippedHostNameAndIp: skipped,
  sameOnBoth: sameCount,
  linesThatAreNotSettings: { web02: a.otherLines, web03: b.otherLines },
  lastChange: {
    web02: { at: web02.modifiedAt, by: web02.modifiedBy },
    web03: { at: web03.modifiedAt, by: web03.modifiedBy },
  },
};
