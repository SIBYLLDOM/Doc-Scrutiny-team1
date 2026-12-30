require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Dev server only. In the live portal there is no server.js from this repo:
// the router below is mounted in the portal's backend as  app.use('/api/doc-scrutiny', router)
// behind the portal's login (protect) middleware. See docs/INTEGRATION.md.
const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Stand-in for the portal's login middleware: every request is the same demo user.
app.use((req, _res, next) => { req.user = { id: 0, name: 'Demo user' }; next(); });

app.use('/api/doc-scrutiny', require('./routes/docScrutinyRoutes'));
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ message: err.message || 'Server error' }); });

const PORT = process.env.PORT || 5050;
app.listen(PORT, () => console.log(`Doc Scrutiny dev backend on http://localhost:${PORT}/api/doc-scrutiny`));
