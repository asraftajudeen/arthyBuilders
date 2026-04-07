import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div className={`admin-toast ${type}`}>{type === 'success' ? '✓' : '✕'} {msg}</div>;
}

// Group keys into logical sections for the UI
const SECTIONS = [
  {
    title: 'Homepage',
    icon: '🏠',
    keys: ['hero_title', 'hero_subtitle', 'hero_cta', 'about_text'],
  },
  {
    title: 'Pricing',
    icon: '💰',
    keys: ['pricing_intro', 'pricing_classic', 'pricing_premium', 'pricing_luxury'],
  },
  {
    title: 'Contact Details',
    icon: '📞',
    keys: ['contact_phone', 'contact_email', 'contact_address'],
  },
  {
    title: 'Footer',
    icon: '🔻',
    keys: ['footer_tagline'],
  },
];

const MULTILINE_KEYS = ['hero_subtitle', 'about_text', 'pricing_intro', 'contact_address'];

export default function AdminContent() {
  const { token }   = useAuth();
  const [items,     setItems]    = useState([]);   // full list with labels
  const [edits,     setEdits]    = useState({});   // key → current value
  const [dirty,     setDirty]    = useState({});   // key → bool
  const [saving,    setSaving]   = useState({});
  const [loading,   setLoading]  = useState(true);
  const [toast,     setToast]    = useState(null);

  const showToast = (msg, type = 'success') => setToast({ msg, type });

  const load = useCallback(() => {
    apiFetch('/content/all', {}, token)
      .then(data => {
        setItems(data);
        const map = {};
        data.forEach(i => { map[i.content_key] = i.content_val; });
        setEdits(map);
        setDirty({});
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const onChange = (key, val) => {
    setEdits(e => ({ ...e, [key]: val }));
    setDirty(d => ({ ...d, [key]: true }));
  };

  const saveSingle = async key => {
    setSaving(s => ({ ...s, [key]: true }));
    try {
      await apiFetch(`/content/${key}`, {
        method: 'PUT',
        body: JSON.stringify({ content_val: edits[key] }),
      }, token);
      setDirty(d => ({ ...d, [key]: false }));
      showToast('Saved!');
    } catch (err) {
      showToast(err.message || 'Save failed', 'error');
    } finally {
      setSaving(s => ({ ...s, [key]: false }));
    }
  };

  const saveAll = async () => {
    const dirtyKeys = Object.keys(dirty).filter(k => dirty[k]);
    if (dirtyKeys.length === 0) { showToast('No unsaved changes.', 'error'); return; }
    setSaving(s => { const n = {...s}; dirtyKeys.forEach(k => n[k] = true); return n; });
    try {
      const payload = {};
      dirtyKeys.forEach(k => { payload[k] = edits[k]; });
      await apiFetch('/content', { method: 'PUT', body: JSON.stringify(payload) }, token);
      setDirty({});
      showToast(`${dirtyKeys.length} field(s) saved!`);
    } catch (err) {
      showToast(err.message || 'Save failed', 'error');
    } finally {
      setSaving({});
    }
  };

  const labelFor = key => {
    const item = items.find(i => i.content_key === key);
    return item?.label || key.replace(/_/g, ' ');
  };

  const dirtyCount = Object.values(dirty).filter(Boolean).length;

  return (
    <div className="page-enter">
      {/* Save all bar */}
      <div style={{
        display:'flex', alignItems:'center', justifyContent:'space-between',
        background:'var(--white)', padding:'14px 24px', borderRadius:10,
        boxShadow:'0 2px 12px rgba(62,47,35,0.06)', marginBottom:24,
      }}>
        <div style={{ fontSize:'0.88rem', color:'var(--brown-lt)' }}>
          {dirtyCount > 0
            ? <><span style={{ color:'var(--gold)', fontWeight:600 }}>{dirtyCount} unsaved change{dirtyCount > 1 ? 's' : ''}</span> — remember to save!</>
            : 'All content is up to date.'}
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button className="btn btn-outline btn-sm" onClick={load}>↻ Reset</button>
          <button className="btn btn-gold btn-sm"    onClick={saveAll} disabled={dirtyCount === 0}>
            Save All Changes{dirtyCount > 0 ? ` (${dirtyCount})` : ''}
          </button>
        </div>
      </div>

      {loading ? (
        <p style={{ color:'var(--brown-lt)' }}>Loading content…</p>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
          {SECTIONS.map(section => (
            <div className="admin-panel" key={section.title}>
              <div className="admin-panel__header">
                <h3>{section.icon} {section.title}</h3>
              </div>
              <div className="admin-panel__body">
                {section.keys.map(key => {
                  const isMulti = MULTILINE_KEYS.includes(key);
                  const isDirty = dirty[key];

                  return (
                    <div
                      key={key}
                      style={{
                        marginBottom:20,
                        padding:'16px 20px',
                        border:`1.5px solid ${isDirty ? 'var(--gold)' : 'var(--beige)'}`,
                        borderRadius:'var(--radius)',
                        background: isDirty ? 'rgba(201,161,74,0.03)' : 'var(--bg)',
                        transition:'border-color 0.2s',
                      }}
                    >
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8 }}>
                        <div>
                          <label style={{
                            display:'block',
                            fontSize:'0.75rem',
                            letterSpacing:'0.1em',
                            textTransform:'uppercase',
                            color: isDirty ? 'var(--gold)' : 'var(--brown-lt)',
                            fontWeight:500,
                            fontFamily:'var(--font-sans)',
                          }}>
                            {labelFor(key)}
                          </label>
                          <div style={{ fontSize:'0.68rem', color:'var(--brown-lt)', opacity:0.5, marginTop:1, fontFamily:'monospace' }}>
                            key: {key}
                          </div>
                        </div>
                        {isDirty && (
                          <button
                            className="btn btn-gold btn-sm"
                            style={{ padding:'6px 14px', fontSize:'0.75rem' }}
                            onClick={() => saveSingle(key)}
                            disabled={saving[key]}
                          >
                            {saving[key] ? 'Saving…' : 'Save'}
                          </button>
                        )}
                      </div>

                      {isMulti ? (
                        <textarea
                          value={edits[key] || ''}
                          onChange={e => onChange(key, e.target.value)}
                          rows={3}
                          style={{
                            width:'100%', padding:'10px 12px',
                            border:'none', outline:'none',
                            background:'transparent',
                            fontFamily:'var(--font-sans)', fontSize:'0.92rem',
                            color:'var(--brown)', lineHeight:1.7, resize:'vertical',
                          }}
                        />
                      ) : (
                        <input
                          type="text"
                          value={edits[key] || ''}
                          onChange={e => onChange(key, e.target.value)}
                          style={{
                            width:'100%', padding:'8px 0',
                            border:'none', outline:'none',
                            background:'transparent',
                            fontFamily:'var(--font-sans)', fontSize:'0.95rem',
                            color:'var(--brown)',
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
