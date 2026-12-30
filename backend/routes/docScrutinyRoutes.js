const express = require('express');
const multer = require('multer');
const c = require('../controllers/docScrutinyController');

// Every endpoint of the module. Keep this list and docs/API.md the same.
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

router.get('/tenders', c.listTenders);

router.get('/tenders/:tenderId/checklist', c.getChecklist);
router.post('/tenders/:tenderId/checklist', c.addChecklistItem);
router.post('/tenders/:tenderId/checklist/generate', c.generateChecklist);
router.put('/checklist/:id', c.updateChecklistItem);

router.get('/tenders/:tenderId/documents', c.listDocuments);
router.post('/tenders/:tenderId/documents', upload.single('file'), c.uploadDocument);
router.post('/documents/:id/validate', c.validateDocument);
router.get('/documents/:id/versions', c.getVersions);

router.get('/tenders/:tenderId/eligibility', c.getEligibility);

router.get('/tenders/:tenderId/red-flags', c.getRedFlags);
router.put('/red-flags/:id', c.updateRedFlag);

router.get('/tenders/:tenderId/sign-off', c.getSignOff);
router.post('/sign-off/:id/decide', c.decideSignOff);

router.get('/error-reports', c.listErrorReports);
router.get('/templates', c.listTemplates);

module.exports = router;
