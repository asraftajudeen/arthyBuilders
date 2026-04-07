const router = require('express').Router();
const db     = require('../config/db');
const auth   = require('../middleware/auth');

// ─────────────────────────────────────────────────────────────
// GET /api/content  (public — all keys as key→value map)
// Used by ThemeLoader, Footer, Pricing, Calculator, Contact
// ─────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT content_key, content_val FROM site_content');
    const map = {};
    rows.forEach(r => { map[r.content_key] = r.content_val; });
    res.json(map);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/content/theme  (public — only theme_* keys)
// Lighter payload used by ThemeLoader on every page load
// ─────────────────────────────────────────────────────────────
router.get('/theme', async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT content_key, content_val FROM site_content WHERE content_key LIKE 'theme_%'"
    );
    const map = {};
    rows.forEach(r => { map[r.content_key] = r.content_val; });
    res.json(map);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/content/all  (admin — full rows with labels & ids)
// ─────────────────────────────────────────────────────────────
router.get('/all', auth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM site_content ORDER BY id');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// PUT /api/content/:key  (admin — update a single key)
// ─────────────────────────────────────────────────────────────
router.put('/:key', auth, async (req, res) => {
  const { content_val } = req.body;
  if (content_val === undefined)
    return res.status(400).json({ error: 'content_val is required' });

  try {
    const [result] = await db.query(
      'UPDATE site_content SET content_val = ? WHERE content_key = ?',
      [content_val, req.params.key]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ error: 'Content key not found' });
    res.json({ message: 'Updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// PUT /api/content  (admin — bulk update, body: {key: value})
// Used by AdminContent (site text) and AdminTheme (palette)
// ─────────────────────────────────────────────────────────────
router.put('/', auth, async (req, res) => {
  const updates = req.body;
  if (!updates || typeof updates !== 'object' || Array.isArray(updates))
    return res.status(400).json({ error: 'Body must be a {key: value} object' });

  try {
    // Use a single transaction for atomicity
    const conn = await db.getConnection();
    await conn.beginTransaction();
    try {
      for (const [key, val] of Object.entries(updates)) {
        await conn.query(
          'UPDATE site_content SET content_val = ? WHERE content_key = ?',
          [String(val), key]
        );
      }
      await conn.commit();
      conn.release();
    } catch (innerErr) {
      await conn.rollback();
      conn.release();
      throw innerErr;
    }
    res.json({ message: `${Object.keys(updates).length} key(s) updated successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
