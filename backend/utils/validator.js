// Document checks. Pure functions: (document metadata + file buffer) -> list of checks.
// This is where the team's real validation logic goes (PDF text, expiry dates, name matching...).

const MAX_KB = { GeM: 5 * 1024, default: 10 * 1024 };

function basicChecks(doc, tender) {
  const limit = MAX_KB[tender?.portal] || MAX_KB.default;
  const checks = [
    { rule: 'File is PDF', ok: /\.pdf$/i.test(doc.name) },
    { rule: `Size under ${Math.round(limit / 1024)} MB`, ok: doc.sizeKb <= limit, message: doc.sizeKb > limit ? `${(doc.sizeKb / 1024).toFixed(1)} MB` : undefined },
  ];
  if (doc.expiresOn && tender) {
    const ok = new Date(doc.expiresOn) >= new Date(tender.endDate);
    checks.push({ rule: 'Valid on bid end date', ok, message: ok ? undefined : `Expires ${doc.expiresOn}` });
  }
  return checks;
}

const verdict = (checks) => (checks.every((c) => c.ok) ? 'passed' : checks.some((c) => !c.ok && /valid|expire/i.test(c.rule)) ? 'failed' : 'warnings');

module.exports = { basicChecks, verdict };
