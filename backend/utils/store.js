const path = require('path');
const fs = require('fs');

// In-memory data, started from the SAME made-up seed the frontend mock uses.
// Restarting the server resets it. In the portal this file is replaced by MySQL tables
// (db/schema.sql) - controllers must only use the functions exported here, never `data` directly,
// so only this file changes at integration.
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '../../frontend/src/modules/doc-scrutiny/mock/seed.json'), 'utf8'));
const data = JSON.parse(JSON.stringify(seed));
const uid = () => Math.random().toString(36).slice(2, 10);

const all = (table, where = {}) => data[table].filter((r) => Object.entries(where).every(([k, v]) => r[k] === v));
const one = (table, id) => data[table].find((r) => r.id === id) || null;
const insert = (table, row) => { const r = { id: uid(), ...row }; data[table].push(r); return r; };
const update = (table, id, patch) => { const r = one(table, id); if (r) Object.assign(r, patch); return r; };

module.exports = { all, one, insert, update };
