/**
 * seed.js — Run once to set up the database with initial data.
 *
 * Usage:  node seed.js
 *
 * What it does:
 *   1. Creates / resets the admin account with a bcrypt-hashed password
 *   2. Inserts default theme tokens into site_content (if not already present)
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db     = require('./config/db');

const THEME_DEFAULTS = [
  ['theme_bg',          '#FFFFFF',           'Theme — Page Background'],
  ['theme_surface',     '#F7F5F5',           'Theme — Surface / Input Background'],
  ['theme_text',        '#1A1A1A',           'Theme — Primary Text'],
  ['theme_text_lt',     '#6B6B6B',           'Theme — Secondary Text'],
  ['theme_accent',      '#6A1E3A',           'Theme — Accent (Burgundy)'],
  ['theme_accent_hv',   '#4A1428',           'Theme — Accent Hover'],
  ['theme_accent_lt',   '#9B4B6A',           'Theme — Accent Light Tint'],
  ['theme_border',      '#D1C7C7',           'Theme — Border / Divider Color'],
  ['theme_dark',        '#121212',           'Theme — Dark Surface (Footer)'],
  ['theme_slate',       '#2C3E4E',           'Theme — Midnight Slate (Hero)'],
  ['theme_radius',      '4px',               'Theme — Border Radius'],
  ['theme_font_serif',  'Playfair Display',  'Theme — Serif Font Name'],
  ['theme_font_sans',   'Inter',             'Theme — Sans Font Name'],
];

(async () => {
  try {
    // ── 1. Admin account ──────────────────────────────────────────
    const email    = 'admin@villa.com';
    const password = 'admin123';
    const name     = 'Admin';
    const hash     = await bcrypt.hash(password, 10);

    await db.query(
      `INSERT INTO users (name, email, password, role)
       VALUES (?, ?, ?, 'admin')
       ON DUPLICATE KEY UPDATE password = VALUES(password), name = VALUES(name)`,
      [name, email, hash]
    );

    console.log('✅  Admin account ready:');
    console.log(`    email:    ${email}`);
    console.log(`    password: ${password}`);

    // ── 2. Theme tokens ───────────────────────────────────────────
    let inserted = 0;
    for (const [key, val, label] of THEME_DEFAULTS) {
      const [rows] = await db.query(
        'SELECT id FROM site_content WHERE content_key = ?', [key]
      );
      if (rows.length === 0) {
        await db.query(
          'INSERT INTO site_content (content_key, content_val, label) VALUES (?, ?, ?)',
          [key, val, label]
        );
        inserted++;
      }
    }

    if (inserted > 0) {
      console.log(`✅  Inserted ${inserted} theme token(s) into site_content`);
    } else {
      console.log('✅  Theme tokens already present — skipped');
    }

    console.log('\n🏁  Seed complete. You can now run: npm run dev');
    process.exit(0);
  } catch (err) {
    console.error('❌  Seed failed:', err.message);
    process.exit(1);
  }
})();
