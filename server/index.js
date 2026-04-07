require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const app     = express();

// ── Middleware ──────────────────────────────────────────────
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ──────────────────────────────────────────────────
app.use('/api/login',    require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/leads',    require('./routes/leads'));
app.use('/api/content',  require('./routes/content'));

// ── Health check ────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ status: 'ok', ts: new Date() }));

// ── 404 catch-all ───────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));

// ── Start ───────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🏡  Villa API running on port ${PORT}`));
