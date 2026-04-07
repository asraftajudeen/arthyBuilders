import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';

const EMPTY = {
  title: '', location: '', price: '', description: '',
  image_url: '', villa_type: 'Classic', sqft: '', bedrooms: '', featured: false,
};

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div className={`admin-toast ${type}`}>{type === 'success' ? '✓' : '✕'} {msg}</div>;
}

export default function AdminProjects() {
  const { token }  = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState(false);   // 'add' | 'edit' | false
  const [form,     setForm]     = useState(EMPTY);
  const [saving,   setSaving]   = useState(false);
  const [toast,    setToast]    = useState(null);
  const [delId,    setDelId]    = useState(null);

  const showToast = (msg, type = 'success') => setToast({ msg, type });

  const load = useCallback(() => {
    apiFetch('/projects', {}, token)
      .then(d => { setProjects(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const openAdd  = () => { setForm(EMPTY); setModal('add'); };
  const openEdit = p  => { setForm({ ...p, featured: !!p.featured, sqft: p.sqft || '', bedrooms: p.bedrooms || '' }); setModal('edit'); };
  const closeModal   = () => { setModal(false); setForm(EMPTY); };

  const onChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const onSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal === 'add') {
        await apiFetch('/projects', { method: 'POST', body: JSON.stringify(form) }, token);
        showToast('Project added successfully!');
      } else {
        await apiFetch(`/projects/${form.id}`, { method: 'PUT', body: JSON.stringify(form) }, token);
        showToast('Project updated!');
      }
      closeModal();
      load();
    } catch (err) {
      showToast(err.message || 'Error saving project', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await apiFetch(`/projects/${delId}`, { method: 'DELETE' }, token);
      showToast('Project deleted.');
      setDelId(null);
      load();
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    }
  };

  return (
    <div className="page-enter">
      <div className="admin-panel">
        <div className="admin-panel__header">
          <h3>All Projects ({projects.length})</h3>
          <button className="btn btn-gold btn-sm" onClick={openAdd}>+ Add Project</button>
        </div>
        <div className="admin-table-wrap">
          {loading ? (
            <p style={{ padding:'24px', color:'var(--brown-lt)' }}>Loading…</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Location</th>
                  <th>Price</th>
                  <th>Type</th>
                  <th>Featured</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign:'center', padding:'32px', color:'var(--brown-lt)' }}>No projects yet. Add one!</td></tr>
                ) : projects.map(p => (
                  <tr key={p.id}>
                    <td>
                      {p.image_url ? (
                        <img
                          src={p.image_url}
                          alt={p.title}
                          style={{ width:64, height:48, objectFit:'cover', borderRadius:4 }}
                        />
                      ) : <div style={{ width:64, height:48, background:'var(--beige)', borderRadius:4 }} />}
                    </td>
                    <td style={{ fontWeight:500, maxWidth:180 }}>
                      <div>{p.title}</div>
                      {p.sqft > 0 && <div style={{ fontSize:'0.75rem', color:'var(--brown-lt)' }}>{p.sqft.toLocaleString()} sqft · {p.bedrooms} BHK</div>}
                    </td>
                    <td style={{ fontSize:'0.85rem' }}>{p.location}</td>
                    <td style={{ fontWeight:500, color:'var(--gold-dk)' }}>{p.price}</td>
                    <td>{p.villa_type}</td>
                    <td>{p.featured ? <span className="badge badge-featured">Yes</span> : <span style={{ color:'var(--brown-lt)', fontSize:'0.82rem' }}>No</span>}</td>
                    <td>
                      <div style={{ display:'flex', gap:8 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)}>Edit</button>
                        <button className="btn btn-danger btn-sm"  onClick={() => setDelId(p.id)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── Add / Edit Modal ── */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal">
            <div className="modal__header">
              <h3>{modal === 'add' ? 'Add New Project' : 'Edit Project'}</h3>
              <button className="modal__close" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={onSubmit}>
              <div className="modal__body">
                <div className="grid-2">
                  <div className="form-group">
                    <label>Title *</label>
                    <input name="title" required value={form.title} onChange={onChange} placeholder="Villa name" />
                  </div>
                  <div className="form-group">
                    <label>Location *</label>
                    <input name="location" required value={form.location} onChange={onChange} placeholder="City, State" />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label>Price *</label>
                    <input name="price" required value={form.price} onChange={onChange} placeholder="₹2.4 Cr" />
                  </div>
                  <div className="form-group">
                    <label>Villa Type</label>
                    <select name="villa_type" value={form.villa_type} onChange={onChange}>
                      <option>Classic</option>
                      <option>Premium</option>
                      <option>Luxury</option>
                    </select>
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label>Area (sqft)</label>
                    <input name="sqft" type="number" value={form.sqft} onChange={onChange} placeholder="3500" />
                  </div>
                  <div className="form-group">
                    <label>Bedrooms</label>
                    <input name="bedrooms" type="number" value={form.bedrooms} onChange={onChange} placeholder="4" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Image URL</label>
                  <input name="image_url" value={form.image_url} onChange={onChange} placeholder="https://…" />
                </div>
                {form.image_url && (
                  <img
                    src={form.image_url}
                    alt="preview"
                    style={{ width:'100%', height:160, objectFit:'cover', borderRadius:6, marginBottom:16 }}
                    onError={e => e.target.style.display='none'}
                  />
                )}
                <div className="form-group">
                  <label>Description</label>
                  <textarea name="description" value={form.description} onChange={onChange} rows={3} placeholder="Describe this villa…" />
                </div>
                <label style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer', fontFamily:'var(--font-sans)', fontSize:'0.88rem', color:'var(--brown)' }}>
                  <input
                    type="checkbox"
                    name="featured"
                    checked={!!form.featured}
                    onChange={onChange}
                    style={{ width:16, height:16, accentColor:'var(--gold)' }}
                  />
                  Show as Featured on Homepage
                </label>
              </div>
              <div className="modal__footer">
                <button type="button" className="btn btn-outline btn-sm" onClick={closeModal}>Cancel</button>
                <button type="submit"  className="btn btn-gold btn-sm"   disabled={saving}>
                  {saving ? 'Saving…' : (modal === 'add' ? 'Add Project' : 'Save Changes')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirm ── */}
      {delId && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDelId(null)}>
          <div className="modal" style={{ maxWidth:400 }}>
            <div className="modal__header">
              <h3>Confirm Delete</h3>
              <button className="modal__close" onClick={() => setDelId(null)}>✕</button>
            </div>
            <div className="modal__body">
              <p>Are you sure you want to delete this project? This action cannot be undone.</p>
            </div>
            <div className="modal__footer">
              <button className="btn btn-outline btn-sm" onClick={() => setDelId(null)}>Cancel</button>
              <button className="btn btn-danger btn-sm"  onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
