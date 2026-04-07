import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { apiFetch } from '../api.js';
import './Footer.css';

export default function Footer() {
  const [content, setContent] = useState({});

  useEffect(() => {
    apiFetch('/content').then(setContent).catch(() => {});
  }, []);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <div className="footer__logo">
              <span className="logo-mark">✦</span> VillaCraft
            </div>
            <p>{content.footer_tagline || 'Crafting luxury, one villa at a time.'}</p>
          </div>

          <div className="footer__col">
            <h5>Navigation</h5>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/projects">Projects</Link></li>
              <li><Link to="/pricing">Pricing</Link></li>
              <li><Link to="/calculator">Calculator</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          <div className="footer__col">
            <h5>Contact</h5>
            <ul>
              <li>📞 {content.contact_phone || '+91 98765 43210'}</li>
              <li>✉️ {content.contact_email || 'hello@villacraft.in'}</li>
              <li>📍 {content.contact_address || 'Coimbatore, Tamil Nadu'}</li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>© {new Date().getFullYear()} VillaCraft. All rights reserved.</p>
          <Link to="/admin/login" className="footer__admin-link">Admin</Link>
        </div>
      </div>
    </footer>
  );
}
