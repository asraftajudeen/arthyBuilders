import { useEffect, useState } from 'react';
import Navbar      from '../components/Navbar.jsx';
import Footer      from '../components/Footer.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import { apiFetch } from '../api.js';
import './Projects.css';

const TYPES = ['All', 'Luxury', 'Premium', 'Classic'];

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [filter,   setFilter]   = useState('All');
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    apiFetch('/projects')
      .then(data => { setProjects(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const visible = filter === 'All'
    ? projects
    : projects.filter(p => p.villa_type === filter);

  return (
    <>
      <Navbar />
      <div className="page-banner">
        <div className="container">
          <span className="tag">Our Portfolio</span>
          <h1>All <em>Projects</em></h1>
          <p>Explore our collection of handcrafted luxury villas across South India.</p>
        </div>
      </div>

      <section className="section page-enter">
        <div className="container">
          {/* Filter bar */}
          <div className="filter-bar">
            {TYPES.map(t => (
              <button
                key={t}
                className={`filter-btn ${filter === t ? 'active' : ''}`}
                onClick={() => setFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="text-center">Loading projects…</p>
          ) : visible.length === 0 ? (
            <p className="text-center">No projects found.</p>
          ) : (
            <div className="grid-3">
              {visible.map(p => <ProjectCard key={p.id} project={p} />)}
            </div>
          )}
        </div>
      </section>
      <Footer />
    </>
  );
}
