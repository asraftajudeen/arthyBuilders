-- ============================================================
--  VILLA REAL ESTATE — Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS villa_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE villa_db;

-- ------------------------------------------------------------
-- USERS (admin accounts)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(150)  NOT NULL UNIQUE,
  password    VARCHAR(255)  NOT NULL,
  role        ENUM('admin') NOT NULL DEFAULT 'admin',
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Default admin: admin@villa.com / admin123
INSERT INTO users (name, email, password, role) VALUES
  ('Admin', 'admin@villa.com',
   '$2b$10$YourBcryptHashHere',   -- replaced at runtime by seed script
   'admin');

-- ------------------------------------------------------------
-- PROJECTS (villas / listings)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(200)  NOT NULL,
  location     VARCHAR(200)  NOT NULL,
  price        VARCHAR(100)  NOT NULL,
  description  TEXT,
  image_url    VARCHAR(500),
  villa_type   VARCHAR(100),
  sqft         INT,
  bedrooms     INT,
  featured     TINYINT(1)    NOT NULL DEFAULT 0,
  created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO projects (title, location, price, description, image_url, villa_type, sqft, bedrooms, featured) VALUES
  ('Azure Crest Villa',   'Coimbatore, Tamil Nadu', '₹2.4 Cr',
   'A serene luxury villa nestled in the foothills, featuring panoramic views, private pool, and premium Italian marble finishes.',
   'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800', 'Luxury', 4200, 4, 1),
  ('Golden Palms Estate', 'Ooty, Tamil Nadu',       '₹3.1 Cr',
   'Sprawling estate surrounded by lush greenery. Designed for those who demand the finest — from the wine cellar to the sky lounge.',
   'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800', 'Premium', 5800, 5, 1),
  ('The Ivory Retreat',   'Kodaikanal, Tamil Nadu', '₹1.85 Cr',
   'A hill-station sanctuary blending colonial charm with modern luxury. Perfect weekend escape or permanent residence.',
   'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800', 'Classic', 3400, 3, 1),
  ('Sapphire Gardens',    'Chennai, Tamil Nadu',    '₹4.2 Cr',
   'Urban luxury redefined. This contemporary villa sits within a gated eco-community, minutes from the IT corridor.',
   'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800', 'Luxury', 6200, 5, 0),
  ('The Amber House',     'Mysore, Karnataka',      '₹2.0 Cr',
   'Heritage-inspired architecture with all modern comforts. A collector\'s piece in the city of palaces.',
   'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800', 'Classic', 3800, 4, 0);

-- ------------------------------------------------------------
-- LEADS (contact / quote enquiries)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS leads (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(150) NOT NULL,
  phone      VARCHAR(20)  NOT NULL,
  email      VARCHAR(150) NOT NULL,
  message    TEXT,
  status     ENUM('new','contacted','closed') NOT NULL DEFAULT 'new',
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
-- SITE_CONTENT (key-value CMS)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS site_content (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  content_key VARCHAR(100) NOT NULL UNIQUE,
  content_val TEXT         NOT NULL,
  label       VARCHAR(200),
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO site_content (content_key, content_val, label) VALUES
  ('hero_title',        'Build Your Dream Villa',                          'Hero — Main Heading'),
  ('hero_subtitle',     'Premium villas crafted for the discerning few. Timeless design, uncompromising quality.', 'Hero — Sub-heading'),
  ('hero_cta',          'Explore Our Villas',                              'Hero — CTA Button Text'),
  ('about_text',        'With over 15 years of crafting luxury residences across South India, we bring your vision to life — combining world-class architecture with local artisanship.',
                                                                           'About — Body Text'),
  ('pricing_intro',     'Our pricing is transparent and tailored. Every villa is unique; costs depend on location, materials, and customisation level.',
                                                                           'Pricing — Intro Paragraph'),
  ('pricing_classic',   '₹1,800',                                          'Pricing — Classic Rate per sqft'),
  ('pricing_premium',   '₹2,400',                                          'Pricing — Premium Rate per sqft'),
  ('pricing_luxury',    '₹3,200',                                          'Pricing — Luxury Rate per sqft'),
  ('contact_phone',     '+91 98765 43210',                                 'Contact — Phone Number'),
  ('contact_email',     'hello@villacraft.in',                             'Contact — Email Address'),
  ('contact_address',   '42, Gold Leaf Tower, Avinashi Road, Coimbatore — 641014',
                                                                           'Contact — Office Address'),
  ('footer_tagline',    'Crafting luxury, one villa at a time.',           'Footer — Tagline');

-- ============================================================
-- THEME TOKENS (admin-editable CSS variables)
-- INSERT IGNORE makes this safe to re-run
-- ============================================================
INSERT IGNORE INTO site_content (content_key, content_val, label) VALUES
  ('theme_bg',           '#FFFFFF',                            'Theme — Page Background'),
  ('theme_surface',      '#F7F5F5',                            'Theme — Surface / Input Background'),
  ('theme_text',         '#1A1A1A',                            'Theme — Primary Text'),
  ('theme_text_lt',      '#6B6B6B',                            'Theme — Secondary Text'),
  ('theme_accent',       '#6A1E3A',                            'Theme — Accent (Burgundy)'),
  ('theme_accent_hv',    '#4A1428',                            'Theme — Accent Hover'),
  ('theme_accent_lt',    '#9B4B6A',                            'Theme — Accent Light Tint'),
  ('theme_border',       '#D1C7C7',                            'Theme — Border / Divider Color'),
  ('theme_dark',         '#121212',                            'Theme — Dark Surface (Footer)'),
  ('theme_slate',        '#2C3E4E',                            'Theme — Midnight Slate (Hero)'),
  ('theme_radius',       '4px',                                'Theme — Border Radius'),
  ('theme_font_serif',   'Playfair Display',                   'Theme — Serif Font Name'),
  ('theme_font_sans',    'Inter',                              'Theme — Sans Font Name');
