/**
 * ThemeLoader
 * -----------
 * Fetches site_content keys that start with "theme_" from /api/content
 * and injects them as CSS custom properties onto :root, enabling the
 * admin to change the entire colour palette without touching code.
 *
 * Also loads the correct Google Fonts for the chosen serif/sans pair.
 *
 * Usage: Mount once in main.jsx / App.jsx at the top level.
 */
import { useEffect } from 'react';
import { apiFetch } from '../api.js';

// Map content_key → CSS variable name
const KEY_MAP = {
  theme_bg:         '--bg',
  theme_surface:    '--surface',
  theme_text:       '--text',
  theme_text_lt:    '--text-lt',
  theme_accent:     '--accent',
  theme_accent_hv:  '--accent-hv',
  theme_accent_lt:  '--accent-lt',
  theme_border:     '--border',
  theme_dark:       '--dark',
  theme_slate:      '--slate',
  theme_radius:     '--radius',
};

// Accent-derived rgba helpers (recomputed when accent changes)
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  if (h.length !== 6) return null;
  return {
    r: parseInt(h.slice(0,2), 16),
    g: parseInt(h.slice(2,4), 16),
    b: parseInt(h.slice(4,6), 16),
  };
}

function buildFontUrl(serif, sans) {
  // Build a Google Fonts URL for up to 2 families
  const families = [];
  const serifName = (serif || 'Playfair Display').trim();
  const sansName  = (sans  || 'Inter').trim();

  // Playfair Display
  if (serifName.includes('Playfair')) {
    families.push('family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600');
  } else if (serifName.includes('Cormorant')) {
    families.push('family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400');
  } else if (serifName.includes('Lora')) {
    families.push('family=Lora:ital,wght@0,400;0,600;1,400');
  } else {
    const enc = encodeURIComponent(serifName);
    families.push(`family=${enc}:wght@400;600;700`);
  }

  // Inter
  if (sansName.includes('Inter')) {
    families.push('family=Inter:wght@300;400;500;600');
  } else if (sansName.includes('Jost')) {
    families.push('family=Jost:wght@300;400;500;600');
  } else {
    const enc = encodeURIComponent(sansName);
    families.push(`family=${enc}:wght@300;400;500;600`);
  }

  return `https://fonts.googleapis.com/css2?${families.join('&')}&display=swap`;
}

export default function ThemeLoader() {
  useEffect(() => {
    apiFetch('/content/theme')
      .then(content => {
        const root  = document.documentElement;
        let serif   = content.theme_font_serif || 'Playfair Display';
        let sans    = content.theme_font_sans  || 'Inter';
        let accent  = content.theme_accent     || '#6A1E3A';

        // Apply mapped variables
        Object.entries(KEY_MAP).forEach(([key, cssVar]) => {
          if (content[key] !== undefined) {
            root.style.setProperty(cssVar, content[key]);
          }
        });

        // Derive accent-bg rgba from accent hex
        const rgb = hexToRgb(accent);
        if (rgb) {
          root.style.setProperty('--accent-bg', `rgba(${rgb.r},${rgb.g},${rgb.b},0.07)`);
          root.style.setProperty('--shadow-accent', `0 6px 24px rgba(${rgb.r},${rgb.g},${rgb.b},0.28)`);
        }

        // Apply font family names
        root.style.setProperty('--font-serif', `'${serif}', Georgia, serif`);
        root.style.setProperty('--font-sans',  `'${sans}', system-ui, sans-serif`);

        // Inject / update Google Fonts link
        const LINK_ID = 'villa-theme-fonts';
        let link = document.getElementById(LINK_ID);
        if (!link) {
          link = document.createElement('link');
          link.id  = LINK_ID;
          link.rel = 'stylesheet';
          document.head.appendChild(link);
        }
        link.href = buildFontUrl(serif, sans);
      })
      .catch(() => {
        // Silently fall back to CSS defaults
      });
  }, []);

  return null;
}
