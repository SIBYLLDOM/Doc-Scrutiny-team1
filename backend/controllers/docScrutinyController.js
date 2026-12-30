const store = require('../utils/store');
const { basicChecks, verdict } = require('../utils/validator');

// Thin handlers: read input, call store/utils, return JSON in the shapes of frontend .../types.ts.
// Wrap async work in try/catch and answer { message } on errors - the portal does the same.
const ok = (fn) => async (req, res) => {
  try { await fn(req, res); } catch (e) { console.error(e); res.status(500).json({ message: e.message || 'Server error' }); }
};
const notFound = (res, what) => res.status(404).json({ message: `${what} not found` });

exports.listTenders = ok(async (_req, res) => res.json(store.all('tenders')));

exports.getChecklist = ok(async (req, res) => res.json(store.all('checklist', { tenderId: req.params.tenderId })));
exports.addChecklistItem = ok(async (req, res) => {
  const { title, mandatory = true } = req.body || {};
  if (!title) return res.status(400).json({ message: 'title is required' });
  res.status(201).json(store.insert('checklist', {
    tenderId: req.params.tenderId, title, clauseRef: 'Added by user', source: 'Manual', mandatory: !!mandatory, status: 'pending', documentId: null,
  }));
});
// TODO(team): read the tender's ATC / bid document and build the rows. For now it returns what exists.
exports.generateChecklist = ok(async (req, res) => res.json(store.all('checklist', { tenderId: req.params.tenderId })));
exports.updateChecklistItem = ok(async (req, res) => {
  const allowed = ['status', 'documentId', 'mandatory', 'title'];
  const patch = Object.fromEntries(Object.entries(req.body || {}).filter(([k]) => allowed.includes(k)));
  const row = store.update('checklist', req.params.id, patch);
  return row ? res.json(row) : notFound(res, 'Checklist item');
});

exports.listDocuments = ok(async (req, res) => res.json(store.all('documents', { tenderId: req.params.tenderId })));
exports.uploadDocument = ok(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'file is required' });
  // TODO(team): save req.file.buffer to disk/S3 - in the portal use its uploads folder helper.
  const doc = store.insert('documents', {
    tenderId: req.params.tenderId, name: req.file.originalname, docType: req.body.docType || 'Other',
    sizeKb: Math.round(req.file.size / 1024), uploadedBy: req.user.name, uploadedAt: new Date().toISOString(),
    version: 1, validation: 'not_checked', checks: [], expiresOn: null,
  });
  res.status(201).json(doc);
});
exports.validateDocument = ok(async (req, res) => {
  const doc = store.one('documents', req.params.id);
  if (!doc) return notFound(res, 'Document');
  const tender = store.one('tenders', doc.tenderId);
  const checks = basicChecks(doc, tender);
  res.json(store.update('documents', doc.id, { checks, validation: verdict(checks) }));
});
exports.getVersions = ok(async (req, res) =>
  res.json(store.all('versions', { documentId: req.params.id }).sort((a, b) => b.version - a.version)));

exports.getEligibility = ok(async (req, res) => res.json(store.all('eligibility', { tenderId: req.params.tenderId })));

exports.getRedFlags = ok(async (req, res) => res.json(store.all('redFlags', { tenderId: req.params.tenderId })));
exports.updateRedFlag = ok(async (req, res) => {
  const row = store.update('redFlags', req.params.id, { resolved: !!req.body?.resolved });
  return row ? res.json(row) : notFound(res, 'Red flag');
});

exports.getSignOff = ok(async (req, res) =>
  res.json(store.all('signOff', { tenderId: req.params.tenderId }).sort((a, b) => a.order - b.order)));
exports.decideSignOff = ok(async (req, res) => {
  const { state, remark = '' } = req.body || {};
  if (!['approved', 'rejected'].includes(state)) return res.status(400).json({ message: 'state must be approved or rejected' });
  const row = store.update('signOff', req.params.id, { state, remark, at: new Date().toISOString() });
  return row ? res.json(row) : notFound(res, 'Sign-off step');
});

exports.listErrorReports = ok(async (_req, res) => res.json(store.all('errorReports')));
exports.listTemplates = ok(async (_req, res) => res.json(store.all('templates')));
