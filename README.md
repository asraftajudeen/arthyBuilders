# ✦ VillaCraft — Premium Villa Real Estate Web App

A complete full-stack MVP for a luxury villa real estate company.
Built with **React + Vite** (frontend), **Node.js + Express** (backend), and **MySQL** (database).

---

## 📁 Project Structure

```
villa-app/
├── schema.sql               ← MySQL schema + seed data
├── README.md
│
├── server/                  ← Node.js + Express API
│   ├── index.js             ← Entry point (port 5000)
│   ├── seed.js              ← Creates hashed admin password
│   ├── .env                 ← Environment variables
│   ├── config/db.js         ← MySQL2 connection pool
│   ├── middleware/auth.js   ← JWT verification
│   └── routes/
│       ├── auth.js          ← POST /api/login
│       ├── projects.js      ← CRUD /api/projects
│       ├── leads.js         ← POST+GET /api/leads
│       └── content.js       ← GET+PUT /api/content
│
└── client/                  ← React + Vite frontend (port 3000)
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── api.js
        ├── index.css
        ├── context/
        │   └── AuthContext.jsx
        ├── components/
        │   ├── Navbar.jsx / .css
        │   ├── Footer.jsx / .css
        │   ├── ProjectCard.jsx / .css
        │   └── QuoteForm.jsx / .css
        ├── pages/
        │   ├── Home.jsx / .css
        │   ├── Projects.jsx / .css
        │   ├── Pricing.jsx / .css
        │   ├── Calculator.jsx / .css
        │   └── Contact.jsx / .css
        └── admin/
            ├── Admin.css
            ├── AdminLogin.jsx
            ├── AdminLayout.jsx
            ├── AdminDashboard.jsx
            ├── AdminProjects.jsx
            ├── AdminLeads.jsx
            └── AdminContent.jsx
```

---

## 🚀 Setup & Running

### Prerequisites
- Node.js 18+
- MySQL 8+

---

### Step 1 — Database Setup

```bash
# Login to MySQL and run the schema
mysql -u root -p < schema.sql
```

This creates:
- `villa_db` database
- `users`, `projects`, `leads`, `site_content` tables
- Sample projects and site content

---

### Step 2 — Backend (Server)

```bash
cd server
npm install
```

Edit `.env` with your MySQL credentials:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=villa_db
JWT_SECRET=villa_super_secret_key_change_in_production
JWT_EXPIRES_IN=7d
```

Seed the admin account (creates bcrypt-hashed password):
```bash
node seed.js
```

Start the server:
```bash
npm run dev     # development (with nodemon)
# or
npm start       # production
```

Server runs at: **http://localhost:5000**

---

### Step 3 — Frontend (Client)

```bash
cd client
npm install
npm run dev
```

Frontend runs at: **http://localhost:3000**
(Vite proxies `/api` requests to `http://localhost:5000`)

---

## 🔑 Admin Access

| URL | Credentials |
|-----|-------------|
| http://localhost:3000/admin/login | admin@villa.com / admin123 |

---

## 🌐 Public Pages

| Route | Page |
|-------|------|
| `/` | Home — Hero, featured villas, CTA |
| `/projects` | All villas with type filter |
| `/pricing` | 3-tier pricing cards |
| `/calculator` | Instant cost estimator |
| `/contact` | Get a quote form |

---

## 🛠 Admin Panel Pages

| Route | Feature |
|-------|---------|
| `/admin` | Dashboard — stats + recent leads |
| `/admin/projects` | Add / Edit / Delete villas |
| `/admin/leads` | View enquiries, update status |
| `/admin/content` | Edit homepage text, pricing, contact info |

---

## 📡 API Endpoints

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/login` | Admin login, returns JWT |
| GET | `/api/projects` | All projects |
| GET | `/api/projects/featured` | Featured projects |
| GET | `/api/projects/:id` | Single project |
| POST | `/api/leads` | Submit contact form |
| GET | `/api/content` | All site content as key→value map |

### Protected (requires `Authorization: Bearer <token>`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/projects` | Add project |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |
| GET | `/api/leads` | All leads |
| PUT | `/api/leads/:id/status` | Update lead status |
| DELETE | `/api/leads/:id` | Delete lead |
| GET | `/api/content/all` | All content with labels |
| PUT | `/api/content/:key` | Update single content key |
| PUT | `/api/content` | Bulk update content |

---

## 🎨 Design Theme

| Token | Value | Use |
|-------|-------|-----|
| `--bg` | `#FAF9F6` | Page background |
| `--beige` | `#E8DCCB` | Cards, borders |
| `--brown` | `#3E2F23` | Text, dark surfaces |
| `--gold` | `#C9A14A` | Buttons, accents, CTAs |

Fonts: **Cormorant Garamond** (headings) + **Jost** (body)

---

## ✅ Features Checklist

- [x] Hero with dynamic CMS content
- [x] Featured projects grid
- [x] All projects with villa-type filter
- [x] Dynamic 3-tier pricing cards
- [x] Live cost calculator (sqft × rate from DB)
- [x] Contact / Get a Quote form → stored in DB
- [x] JWT admin login
- [x] Admin dashboard with stats
- [x] Add / Edit / Delete projects with image preview
- [x] Lead management with status tracking
- [x] Full site content CMS (per-field or bulk save)
- [x] Responsive design (mobile-friendly)
- [x] Sticky navbar, animated hero, smooth transitions

---

## 🎨 Theme System — Admin-Controlled Palette

The entire colour palette, typography, and border radius can be changed **live from the admin panel** without touching any code.

### How it works

1. **`/admin/theme`** — The Theme Editor page in the admin panel  
2. Admin picks colours with a colour picker, chooses fonts & radius  
3. On Save, values are written to `site_content` in MySQL (keys prefixed `theme_`)  
4. On every page load, `ThemeLoader.jsx` fetches `/api/content/theme` and injects CSS variables into `:root`  
5. All CSS files reference `var(--accent)`, `var(--bg)` etc. — so the entire site updates instantly for all visitors

### Theme tokens stored in the database

| DB Key | CSS Variable | Default |
|--------|-------------|---------|
| `theme_bg` | `--bg` | `#FFFFFF` |
| `theme_surface` | `--surface` | `#F7F5F5` |
| `theme_text` | `--text` | `#1A1A1A` |
| `theme_text_lt` | `--text-lt` | `#6B6B6B` |
| `theme_accent` | `--accent` | `#6A1E3A` (Burgundy) |
| `theme_accent_hv` | `--accent-hv` | `#4A1428` |
| `theme_accent_lt` | `--accent-lt` | `#9B4B6A` |
| `theme_border` | `--border` | `#D1C7C7` |
| `theme_dark` | `--dark` | `#121212` |
| `theme_slate` | `--slate` | `#2C3E4E` |
| `theme_radius` | `--radius` | `4px` |
| `theme_font_serif` | `--font-serif` | `Playfair Display` |
| `theme_font_sans` | `--font-sans` | `Inter` |

### Built-in Presets (one-click in Theme Editor)

| Preset | Accent | Mood |
|--------|--------|------|
| Burgundy & Midnight | `#6A1E3A` | Luxury wine, velvet |
| Gold & Brown (Classic) | `#C9A14A` | Warm heritage |
| Midnight Blue | `#1B3A6B` | Corporate, trust |
| Forest Green | `#1A4731` | Natural, organic |
| Dark Mode | `#121212` + Burgundy | Night / drama |

### To change the theme manually (without admin UI)

Edit the CSS variables in `client/src/index.css` `:root { }` block.  
All 8 CSS files consume these variables — no other files need changing.

### Files involved in the theme system

| File | Role |
|------|------|
| `client/src/index.css` | Defines all CSS variable defaults |
| `client/src/components/ThemeLoader.jsx` | Fetches DB tokens, injects them at runtime |
| `client/src/admin/AdminTheme.jsx` | Theme Editor UI — colour pickers, presets, preview |
| `server/routes/content.js` | `GET /api/content/theme` + bulk `PUT /api/content` |
| `schema.sql` | 13 `theme_*` rows in `site_content` table |
