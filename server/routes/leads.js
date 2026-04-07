const router = require('express').Router();
const db     = require('../config/db');
const auth   = require('../middleware/auth');

// POST /api/leads  (public — contact form submission)
router.post('/', async (req, res) => {
  const { name, phone, email, message } = req.body;
  if (!name || !phone || !email)
    return res.status(400).json({ error: 'name, phone, and email are required' });

  try {
    const [result] = await db.query(
      'INSERT INTO leads (name, phone, email, message) VALUES (?, ?, ?, ?)',
      [name, phone, email, message || '']
    );
    res.status(201).json({ message: 'Thank you! We will get in touch soon.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/leads  (admin)
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM leads ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/leads/:id/status  (admin)
router.put('/:id/status', auth, async (req, res) => {
  const { status } = req.body;
  if (!['new', 'contacted', 'closed'].includes(status))
    return res.status(400).json({ error: 'Invalid status' });

  try {
    await db.query('UPDATE leads SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Status updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/leads/:id  (admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM leads WHERE id = ?', [req.params.id]);
    res.json({ message: 'Lead deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
