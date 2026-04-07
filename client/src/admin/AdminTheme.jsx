import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div className={`admin-toast ${type}`}>{type === 'success' ? '✓' : '✕'} {msg}</div>;
}

// All theme tokens with UI metadata
const THEME_FIELDS = [
  {
    section: '🎨 Colours',
    fields: [
      { key: 'theme_bg',        label: 'Page Background',        type: 'color', tip: 'Main page background (e.g. #FFFFFF)' },
      { key: 'theme_surface',   label: 'Surface / Input BG',     type: 'color', tip: 'Cards, inputs, subtle surfaces' },
      { key: 'theme_text',      label: 'Primary Text',           type: 'color', tip: 'Headings & body text' },
      { key: 'theme_text_lt',   label: 'Secondary Text',         type: 'color', tip: 'Muted / supporting text' },
      { key: 'theme_accent',    label: 'Accent Colour',          type: 'color', tip: 'Buttons, links, highlights (Burgundy #6A1E3A)' },
      { key: 'theme_accent_hv', label: 'Accent Hover',           type: 'color', tip: 'Darkened accent for hover states' },
      { key: 'theme_accent_lt', label: 'Accent Light',           type: 'color', tip: 'Lighter tint for icon / badge use' },
      { key: 'theme_border',    label: 'Border / Divider',       type: 'color', tip: 'Card borders and divider lines' },
      { key: 'theme_dark',      label: 'Dark Surface (Footer)',  type: 'color', tip: 'Footer, dark backgrounds' },
      { key: 'theme_slate',     label: 'Midnight Slate (Hero)',  type: 'color', tip: 'Hero / banner backgrounds' },
    ],
  },
  {
    section: '🔠 Typography',
    fields: [
      { key: 'theme_font_serif', label: 'Serif / Heading Font',  type: 'font-serif',
        options: ['Playfair Display', 'Cormorant Garamond', 'Lora', 'Merriweather', 'EB Garamond', 'Libre Baskerville'] },
      { key: 'theme_font_sans',  label: 'Sans / Body Font',      type: 'font-sans',
        options: ['Inter', 'Jost', 'DM Sans', 'Nunito', 'Outfit', 'Work Sans', 'Rubik'] },
    ],
  },
  {
    section: '📐 Shape',
    fields: [
      { key: 'theme_radius', label: 'Border Radius', type: 'radius',
        options: ['0px', '2px', '4px', '6px', '8px', '12px', '16px'] },
    ],
  },
];

// Preset palettes
const PRESETS = [
  {
    name: 'Burgundy & Midnight',
    preview: '#6A1E3A',
    values: {
      theme_bg:'#FFFFFF', theme_surface:'#F7F5F5', theme_text:'#1A1A1A',
      theme_text_lt:'#6B6B6B', theme_accent:'#6A1E3A', theme_accent_hv:'#4A1428',
      theme_accent_lt:'#9B4B6A', theme_border:'#D1C7C7', theme_dark:'#121212',
      theme_slate:'#2C3E4E', theme_font_serif:'Playfair Display', theme_font_sans:'Inter', theme_radius:'4px',
    },
  },
  {
    name: 'Gold & Brown (Classic)',
    preview: '#C9A14A',
    values: {
      theme_bg:'#FAF9F6', theme_surface:'#F0EBE2', theme_text:'#3E2F23',
      theme_text_lt:'#6B5344', theme_accent:'#C9A14A', theme_accent_hv:'#A07C2E',
      theme_accent_lt:'#E2BF72', theme_border:'#D5C4AC', theme_dark:'#3E2F23',
      theme_slate:'#5a3d28', theme_font_serif:'Cormorant Garamond', theme_font_sans:'Jost', theme_radius:'6px',
    },
  },
  {
    name: 'Midnight Blue',
    preview: '#1B3A6B',
    values: {
      theme_bg:'#FFFFFF', theme_surface:'#F0F4F8', theme_text:'#0F1E36',
      theme_text_lt:'#4A6080', theme_accent:'#1B3A6B', theme_accent_hv:'#122747',
      theme_accent_lt:'#4A72B0', theme_border:'#C8D6E5', theme_dark:'#0A1628',
      theme_slate:'#1B3A6B', theme_font_serif:'Playfair Display', theme_font_sans:'Inter', theme_radius:'4px',
    },
  },
  {
    name: 'Forest Green',
    preview: '#1A4731',
    values: {
      theme_bg:'#FAFAF8', theme_surface:'#F0F4F1', theme_text:'#1A1F1A',
      theme_text_lt:'#4A6550', theme_accent:'#1A4731', theme_accent_hv:'#102D1F',
      theme_accent_lt:'#3D7A58', theme_border:'#C4D4C8', theme_dark:'#0F2B1D',
      theme_slate:'#1A4731', theme_font_serif:'Lora', theme_font_sans:'DM Sans', theme_radius:'6px',
    },
  },
  {
    name: 'Dark Mode',
    preview: '#1E1E1E',
    values: {
      theme_bg:'#121212', theme_surface:'#1E1E1E', theme_text:'#E0E0E0',
      theme_text_lt:'#9E9E9E', theme_accent:'#6A1E3A', theme_accent_hv:'#8B2950',
      theme_accent_lt:'#C9628A', theme_border:'#2E2E2E', theme_dark:'#0A0A0A',
      theme_slate:'#2C3E4E', theme_font_serif:'Playfair Display', theme_font_sans:'Inter', theme_radius:'4px',
    },
  },
];

// Apply theme immediately to the page (live preview)
function applyThemeToPage(values) {
  const root = document.documentElement;
  const MAP = {
    theme_bg:'--bg', theme_surface:'--surface', theme_text:'--text',
    theme_text_lt:'--text-lt', theme_accent:'--accent', theme_accent_hv:'--accent-hv',
    theme_accent_lt:'--accent-lt', theme_border:'--border', theme_dark:'--dark',
    theme_slate:'--slate', theme_radius:'--radius',
  };
  Object.entries(MAP).forEach(([key, cssVar]) => {
    if (values[key]) root.style.setProperty(cssVar, values[key]);
  });
  if (values.theme_accent) {
    const h = values.theme_accent.replace('#','');
    if (h.length === 6) {
      const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
      root.style.setProperty('--accent-bg', `rgba(${r},${g},${b},0.07)`);
      root.style.setProperty('--shadow-accent', `0 6px 24px rgba(${r},${g},${b},0.28)`);
    }
  }
  if (values.theme_font_serif) root.style.setProperty('--font-serif', `'${values.theme_font_serif}', Georgia, serif`);
  if (values.theme_font_sans)  root.style.setProperty('--font-sans',  `'${values.theme_font_sans}', system-ui, sans-serif`);
}

export default function AdminTheme() {
  const { token }  = useAuth();
  const [values,   setValues]  = useState({});
  const [original, setOriginal] = useState({});
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [toast,    setToast]    = useState(null);

  const showToast = (msg, type = 'success') => setToast({ msg, type });

  const load = useCallback(() => {
    apiFetch('/content').then(c => {
      const themeVals = {};
      Object.keys(c).filter(k => k.startsWith('theme_')).forEach(k => { themeVals[k] = c[k]; });
      setValues(themeVals);
      setOriginal(themeVals);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const onChange = (key, val) => {
    const next = { ...values, [key]: val };
    setValues(next);
    applyThemeToPage(next);
  };

  const applyPreset = preset => {
    setValues(preset.values);
    applyThemeToPage(preset.values);
  };

  const save = async () => {
    setSaving(true);
    try {
      await apiFetch('/content', { method: 'PUT', body: JSON.stringify(values) }, token);
      setOriginal(values);
      showToast('Theme saved! All visitors will now see the new palette.');
    } catch (err) {
      showToast(err.message || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setValues(original);
    applyThemeToPage(original);
    showToast('Reset to last saved theme.');
  };

  const dirtyCount = Object.keys(values).filter(k => values[k] !== original[k]).length;

  return (
    <div className="page-enter">
      {/* Top action bar */}
      <div style={{
        display:'flex', alignItems:'center', justifyContent:'space-between',
        background:'var(--white)', padding:'14px 24px', borderRadius:8,
        border:'1px solid var(--border)',
        boxShadow:'0 2px 8px rgba(0,0,0,0.04)', marginBottom:24,
      }}>
        <div style={{ fontFamily:'var(--font-sans)', fontSize:'0.88rem', color:'var(--text-lt)' }}>
          {dirtyCount > 0
            ? <><span style={{ color:'var(--accent)', fontWeight:600 }}>{dirtyCount} unsaved change{dirtyCount > 1 ? 's' : ''}</span> — changes are previewed live on this page</>
            : 'Theme is up to date. Changes preview live instantly.'}
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button className="btn btn-outline btn-sm" onClick={reset} disabled={dirtyCount === 0}>↺ Reset</button>
          <button className="btn btn-gold btn-sm"    onClick={save}  disabled={saving || dirtyCount === 0}>
            {saving ? 'Saving…' : `Save Theme${dirtyCount > 0 ? ` (${dirtyCount})` : ''}`}
          </button>
        </div>
      </div>

      {/* Preset palettes */}
      <div className="admin-panel" style={{ marginBottom:24 }}>
        <div className="admin-panel__header"><h3>Quick Presets</h3></div>
        <div className="admin-panel__body">
          <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
            {PRESETS.map(p => (
              <button
                key={p.name}
                onClick={() => applyPreset(p)}
                style={{
                  display:'flex', alignItems:'center', gap:10,
                  padding:'10px 18px', borderRadius:6,
                  border:`1.5px solid var(--border)`,
                  background:'var(--white)', cursor:'pointer',
                  fontFamily:'var(--font-sans)', fontSize:'0.82rem',
                  fontWeight:500, color:'var(--text)',
                  transition:'all 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text)'; }}
              >
                <span style={{
                  width:18, height:18, borderRadius:'50%',
                  background: p.preview, display:'inline-block',
                  border:'2px solid rgba(0,0,0,0.1)', flexShrink:0,
                }} />
                {p.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Field sections */}
      {loading ? (
        <p style={{ color:'var(--text-lt)' }}>Loading theme settings…</p>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
          {THEME_FIELDS.map(section => (
            <div className="admin-panel" key={section.section}>
              <div className="admin-panel__header"><h3>{section.section}</h3></div>
              <div className="admin-panel__body">
                <div style={{
                  display:'grid',
                  gridTemplateColumns: section.section.includes('Colour') ? 'repeat(auto-fill, minmax(260px, 1fr))' : '1fr 1fr',
                  gap:16,
                }}>
                  {section.fields.map(field => {
                    const val = values[field.key] || '';
                    const isDirty = val !== original[field.key];

                    return (
                      <div
                        key={field.key}
                        style={{
                          padding:'14px 16px',
                          border:`1.5px solid ${isDirty ? 'var(--accent)' : 'var(--border)'}`,
                          borderRadius:6,
                          background: isDirty ? 'var(--accent-bg)' : 'var(--surface)',
                          transition:'border-color 0.2s',
                        }}
                      >
                        <div style={{ marginBottom:8 }}>
                          <div style={{
                            fontSize:'0.72rem', letterSpacing:'0.1em',
                            textTransform:'uppercase', fontWeight:600,
                            color: isDirty ? 'var(--accent)' : 'var(--text-lt)',
                            fontFamily:'var(--font-sans)',
                          }}>
                            {field.label}
                          </div>
                          {field.tip && (
                            <div style={{ fontSize:'0.7rem', color:'var(--text-lt)', opacity:0.65, marginTop:2, fontFamily:'var(--font-sans)' }}>
                              {field.tip}
                            </div>
                          )}
                        </div>

                        {field.type === 'color' ? (
                          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                            <input
                              type="color"
                              value={val.startsWith('#') && val.length === 7 ? val : '#888888'}
                              onChange={e => onChange(field.key, e.target.value)}
                              style={{
                                width:40, height:36, padding:2, border:'1px solid var(--border)',
                                borderRadius:4, cursor:'pointer', background:'transparent',
                              }}
                            />
                            <input
                              type="text"
                              value={val}
                              onChange={e => onChange(field.key, e.target.value)}
                              placeholder="#RRGGBB"
                              style={{
                                flex:1, padding:'8px 10px',
                                border:'none', outline:'none',
                                fontFamily:'monospace', fontSize:'0.9rem',
                                color:'var(--text)', background:'transparent',
                                letterSpacing:'0.05em',
                              }}
                            />
                            <div style={{
                              width:28, height:28, borderRadius:4,
                              background: val, border:'1px solid var(--border)',
                              flexShrink:0,
                            }} />
                          </div>
                        ) : field.type === 'radius' ? (
                          <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginTop:4 }}>
                            {field.options.map(opt => (
                              <button
                                key={opt}
                                onClick={() => onChange(field.key, opt)}
                                style={{
                                  padding:'6px 14px',
                                  border:`1.5px solid ${val === opt ? 'var(--accent)' : 'var(--border)'}`,
                                  borderRadius: opt,
                                  background: val === opt ? 'var(--accent)' : 'var(--white)',
                                  color: val === opt ? '#fff' : 'var(--text)',
                                  fontFamily:'var(--font-sans)', fontSize:'0.8rem',
                                  cursor:'pointer', transition:'all 0.15s',
                                }}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        ) : (
                          // font selector
                          <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:4 }}>
                            {field.options.map(opt => (
                              <button
                                key={opt}
                                onClick={() => onChange(field.key, opt)}
                                style={{
                                  padding:'7px 14px',
                                  border:`1.5px solid ${val === opt ? 'var(--accent)' : 'var(--border)'}`,
                                  borderRadius:'var(--radius)',
                                  background: val === opt ? 'var(--accent)' : 'var(--white)',
                                  color: val === opt ? '#fff' : 'var(--text)',
                                  fontFamily: `'${opt}', serif`,
                                  fontSize:'0.88rem',
                                  cursor:'pointer', transition:'all 0.15s',
                                }}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Live preview strip */}
      <div className="admin-panel" style={{ marginTop:24 }}>
        <div className="admin-panel__header"><h3>👁 Live Preview Strip</h3></div>
        <div className="admin-panel__body">
          <div style={{ display:'flex', flexWrap:'wrap', gap:16, alignItems:'center' }}>
            <button className="btn btn-gold btn-sm">Primary Button</button>
            <button className="btn btn-outline btn-sm">Secondary Button</button>
            <button className="btn btn-dark btn-sm">Dark Button</button>
            <span className="badge badge-new">New</span>
            <span className="badge badge-featured">Featured</span>
            <span className="tag">Label Tag</span>
            <div className="divider" style={{ margin:0 }} />
            <span style={{ fontFamily:'var(--font-serif)', fontSize:'1.4rem', color:'var(--text)' }}>Heading Text</span>
            <span style={{ fontFamily:'var(--font-sans)',  fontSize:'0.9rem',  color:'var(--text-lt)' }}>Body text sample</span>
            <span style={{ fontFamily:'var(--font-sans)',  fontSize:'0.9rem',  color:'var(--accent)', fontWeight:600 }}>Accent link</span>
          </div>
        </div>
      </div>

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
