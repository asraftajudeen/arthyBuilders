const router = require('express').Router();
const db     = require('../config/db');
const auth   = require('../middleware/auth');

// GET /api/projects  (public)
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM projects ORDER BY featured DESC, created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/projects/featured  (public)
router.get('/featured', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM projects WHERE featured = 1 ORDER BY created_at DESC LIMIT 6'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/projects/:id  (public)
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Project not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/projects  (admin)
router.post('/', auth, async (req, res) => {
  const { title, location, price, description, image_url, villa_type, sqft, bedrooms, featured } = req.body;
  if (!title || !location || !price)
    return res.status(400).json({ error: 'title, location, and price are required' });

  try {
    const [result] = await db.query(
      `INSERT INTO projects (title, location, price, description, image_url, villa_type, sqft, bedrooms, featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, location, price, description || '', image_url || '', villa_type || 'Classic',
       sqft || 0, bedrooms || 0, featured ? 1 : 0]
    );
    const [rows] = await db.query('SELECT * FROM projects WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/projects/:id  (admin)
router.put('/:id', auth, async (req, res) => {
  const { title, location, price, description, image_url, villa_type, sqft, bedrooms, featured } = req.body;
  try {
    await db.query(
      `UPDATE projects
          SET title=?, location=?, price=?, description=?, image_url=?,
              villa_type=?, sqft=?, bedrooms=?, featured=?
        WHERE id=?`,
      [title, location, price, description, image_url, villa_type,
       sqft, bedrooms, featured ? 1 : 0, req.params.id]
    );
    const [rows] = await db.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Project not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/projects/:id  (admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM projects WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Project not found' });
    res.json({ message: 'Project deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
