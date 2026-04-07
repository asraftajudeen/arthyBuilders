import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div className={`admin-toast ${type}`}>{type === 'success' ? '✓' : '✕'} {msg}</div>;
}

const STATUS_OPTS = ['new', 'contacted', 'closed'];

export default function AdminLeads() {
  const { token }   = useAuth();
  const [leads,     setLeads]    = useState([]);
  const [loading,   setLoading]  = useState(true);
  const [filter,    setFilter]   = useState('all');
  const [selected,  setSelected] = useState(null);
  const [toast,     setToast]    = useState(null);
  const [delId,     setDelId]    = useState(null);

  const showToast = (msg, type = 'success') => setToast({ msg, type });

  const load = useCallback(() => {
    apiFetch('/leads', {}, token)
      .then(d => { setLeads(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const visible = filter === 'all' ? leads : leads.filter(l => l.status === filter);

  const updateStatus = async (id, status) => {
    try {
      await apiFetch(`/leads/${id}/status`, { method:'PUT', body: JSON.stringify({ status }) }, token);
      showToast(`Status updated to "${status}"`);
      setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l));
      if (selected?.id === id) setSelected(s => ({ ...s, status }));
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  const confirmDelete = async () => {
    try {
      await apiFetch(`/leads/${delId}`, { method:'DELETE' }, token);
      showToast('Lead deleted.');
      setDelId(null);
      if (selected?.id === delId) setSelected(null);
      load();
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    }
  };

  const fmtDate = d => new Date(d).toLocaleDateString('en-IN', {
    day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit',
  });

  const counts = {
    all:       leads.length,
    new:       leads.filter(l => l.status === 'new').length,
    contacted: leads.filter(l => l.status === 'contacted').length,
    closed:    leads.filter(l => l.status === 'closed').length,
  };

  return (
    <div className="page-enter">
      {/* Filter tabs */}
      <div style={{ display:'flex', gap:10, marginBottom:20, flexWrap:'wrap' }}>
        {['all', ...STATUS_OPTS].map(s => (
          <button
            key={s}
            className={`filter-btn ${filter === s ? 'active' : ''}`}
            onClick={() => setFilter(s)}
            style={{ textTransform:'capitalize' }}
          >
            {s} <span style={{ marginLeft:4, opacity:0.7 }}>({counts[s]})</span>
          </button>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns: selected ? '1.2fr 1fr' : '1fr', gap:20 }}>
        {/* Leads table */}
        <div className="admin-panel">
          <div className="admin-panel__header">
            <h3>Enquiries ({visible.length})</h3>
            <button className="btn btn-outline btn-sm" onClick={load}>↻ Refresh</button>
          </div>
          <div className="admin-table-wrap">
            {loading ? (
              <p style={{ padding:'24px', color:'var(--brown-lt)' }}>Loading…</p>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign:'center', padding:'32px', color:'var(--brown-lt)' }}>No leads found.</td></tr>
                  ) : visible.map(l => (
                    <tr
                      key={l.id}
                      style={{ cursor:'pointer', background: selected?.id === l.id ? 'rgba(201,161,74,0.06)' : '' }}
                      onClick={() => setSelected(l)}
                    >
                      <td>
                        <div style={{ fontWeight:500 }}>{l.name}</div>
                        <div style={{ fontSize:'0.75rem', color:'var(--brown-lt)' }}>{l.email}</div>
                      </td>
                      <td style={{ fontSize:'0.85rem' }}>{l.phone}</td>
                      <td style={{ fontSize:'0.78rem', color:'var(--brown-lt)' }}>{fmtDate(l.created_at)}</td>
                      <td><span className={`badge badge-${l.status}`}>{l.status}</span></td>
                      <td onClick={e => e.stopPropagation()}>
                        <div style={{ display:'flex', gap:6 }}>
                          <select
                            value={l.status}
                            onChange={e => updateStatus(l.id, e.target.value)}
                            style={{
                              padding:'5px 8px', fontSize:'0.75rem', border:'1.5px solid var(--beige)',
                              borderRadius:'var(--radius)', background:'var(--bg)', fontFamily:'var(--font-sans)',
                              cursor:'pointer', color:'var(--brown)',
                            }}
                          >
                            {STATUS_OPTS.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => setDelId(l.id)}
                            style={{ padding:'5px 10px' }}
                          >🗑</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="admin-panel">
            <div className="admin-panel__header">
              <h3>Lead Details</h3>
              <button className="modal__close" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="admin-panel__body">
              <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
                <div>
                  <div style={{ fontSize:'0.7rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--gold)', marginBottom:4 }}>Name</div>
                  <div style={{ fontWeight:500, fontSize:'1.05rem' }}>{selected.name}</div>
                </div>
                <div>
                  <div style={{ fontSize:'0.7rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--gold)', marginBottom:4 }}>Phone</div>
                  <div>{selected.phone}</div>
                </div>
                <div>
                  <div style={{ fontSize:'0.7rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--gold)', marginBottom:4 }}>Email</div>
                  <div>{selected.email}</div>
                </div>
                {selected.message && (
                  <div>
                    <div style={{ fontSize:'0.7rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--gold)', marginBottom:4 }}>Message</div>
                    <div style={{ background:'var(--bg)', padding:'14px 16px', borderRadius:'var(--radius)', fontSize:'0.9rem', lineHeight:1.7, color:'var(--brown-lt)' }}>
                      {selected.message}
                    </div>
                  </div>
                )}
                <div>
                  <div style={{ fontSize:'0.7rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--gold)', marginBottom:4 }}>Received</div>
                  <div style={{ fontSize:'0.88rem' }}>{fmtDate(selected.created_at)}</div>
                </div>
                <div>
                  <div style={{ fontSize:'0.7rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--gold)', marginBottom:8 }}>Update Status</div>
                  <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                    {STATUS_OPTS.map(s => (
                      <button
                        key={s}
                        className={`btn btn-sm ${selected.status === s ? 'btn-gold' : 'btn-outline'}`}
                        style={{ textTransform:'capitalize' }}
                        onClick={() => updateStatus(selected.id, s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  className="btn btn-danger btn-sm"
                  style={{ alignSelf:'flex-start' }}
                  onClick={() => setDelId(selected.id)}
                >
                  🗑 Delete Lead
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {delId && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDelId(null)}>
          <div className="modal" style={{ maxWidth:400 }}>
            <div className="modal__header">
              <h3>Delete Lead?</h3>
              <button className="modal__close" onClick={() => setDelId(null)}>✕</button>
            </div>
            <div className="modal__body">
              <p>This enquiry will be permanently removed. Are you sure?</p>
            </div>
            <div className="modal__footer">
              <button className="btn btn-outline btn-sm" onClick={() => setDelId(null)}>Cancel</button>
              <button className="btn btn-danger btn-sm"  onClick={confirmDelete}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Import Projects.css filter-btn styles */}
      <style>{`
        .filter-btn { padding:8px 18px; border:1.5px solid var(--beige); border-radius:100px;
          background:var(--white); font-family:var(--font-sans); font-size:0.8rem;
          letter-spacing:0.06em; text-transform:uppercase; color:var(--brown-lt);
          cursor:pointer; transition:all .2s; }
        .filter-btn:hover { border-color:var(--gold); color:var(--gold); }
        .filter-btn.active { background:var(--gold); border-color:var(--gold); color:#fff; }
      `}</style>
    </div>
  );
}
