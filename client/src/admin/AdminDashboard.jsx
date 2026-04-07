import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';

export default function AdminDashboard() {
  const { token }  = useAuth();
  const [projects, setProjects] = useState([]);
  const [leads,    setLeads]    = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch('/projects', {}, token),
      apiFetch('/leads',    {}, token),
    ]).then(([p, l]) => {
      setProjects(p);
      setLeads(l);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [token]);

  const newLeads      = leads.filter(l => l.status === 'new').length;
  const featuredCount = projects.filter(p => p.featured).length;
  const recentLeads   = leads.slice(0, 8);

  const stats = [
    { icon: '🏡', label: 'Total Projects',   val: projects.length, color: '#C9A14A' },
    { icon: '📬', label: 'Total Enquiries',  val: leads.length,    color: '#3498db' },
    { icon: '🔔', label: 'New Leads',        val: newLeads,        color: '#e67e22' },
    { icon: '⭐', label: 'Featured Villas',  val: featuredCount,   color: '#27ae60' },
  ];

  const fmtDate = d => new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <div className="page-enter">
      {loading ? (
        <p style={{ color: 'var(--brown-lt)' }}>Loading dashboard…</p>
      ) : (
        <>
          {/* Stats */}
          <div className="stats-grid">
            {stats.map(s => (
              <div className="stat-card" key={s.label} style={{ borderLeftColor: s.color }}>
                <div className="stat-card__icon">{s.icon}</div>
                <div>
                  <div className="stat-card__val">{s.val}</div>
                  <div className="stat-card__label">{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Two-column */}
          <div style={{ display:'grid', gridTemplateColumns:'1.6fr 1fr', gap:20 }}>
            {/* Recent Leads */}
            <div className="admin-panel">
              <div className="admin-panel__header">
                <h3>Recent Enquiries</h3>
                <Link to="/admin/leads" className="btn btn-outline btn-sm">View All</Link>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentLeads.length === 0 ? (
                      <tr><td colSpan={4} style={{ textAlign:'center', color:'var(--brown-lt)' }}>No leads yet</td></tr>
                    ) : recentLeads.map(l => (
                      <tr key={l.id}>
                        <td>
                          <div style={{ fontWeight:500 }}>{l.name}</div>
                          <div style={{ fontSize:'0.78rem', color:'var(--brown-lt)' }}>{l.email}</div>
                        </td>
                        <td>{l.phone}</td>
                        <td style={{ fontSize:'0.82rem', color:'var(--brown-lt)' }}>{fmtDate(l.created_at)}</td>
                        <td>
                          <span className={`badge badge-${l.status}`}>{l.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick links */}
            <div className="admin-panel">
              <div className="admin-panel__header">
                <h3>Quick Actions</h3>
              </div>
              <div className="admin-panel__body" style={{ display:'flex', flexDirection:'column', gap:12 }}>
                <Link to="/admin/projects" className="btn btn-gold" style={{ justifyContent:'center' }}>
                  + Add New Project
                </Link>
                <Link to="/admin/leads" className="btn btn-outline" style={{ justifyContent:'center' }}>
                  View All Leads
                </Link>
                <Link to="/admin/content" className="btn btn-outline" style={{ justifyContent:'center' }}>
                  Edit Site Content
                </Link>
                <Link to="/" target="_blank" className="btn btn-outline" style={{ justifyContent:'center' }}>
                  ↗ View Live Site
                </Link>
              </div>

              {/* Top projects */}
              <div className="admin-panel__header" style={{ borderTop:'1px solid var(--beige)' }}>
                <h3>Projects Overview</h3>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Title</th><th>Type</th><th>Featured</th></tr></thead>
                  <tbody>
                    {projects.slice(0,5).map(p => (
                      <tr key={p.id}>
                        <td style={{ fontWeight:500, fontSize:'0.85rem' }}>{p.title}</td>
                        <td>{p.villa_type}</td>
                        <td>{p.featured ? <span className="badge badge-featured">Yes</span> : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
