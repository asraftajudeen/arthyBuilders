import { useEffect, useState } from 'react';
import Navbar    from '../components/Navbar.jsx';
import Footer    from '../components/Footer.jsx';
import QuoteForm from '../components/QuoteForm.jsx';
import { apiFetch } from '../api.js';
import './Contact.css';
import './Projects.css';

export default function Contact() {
  const [content, setContent] = useState({});

  useEffect(() => {
    apiFetch('/content').then(setContent).catch(() => {});
  }, []);

  return (
    <>
      <Navbar />
      <div className="page-banner">
        <div className="container">
          <span className="tag">Reach Us</span>
          <h1>Get a <em>Quote</em></h1>
          <p>Tell us about your dream villa and we'll get back to you within 24 hours.</p>
        </div>
      </div>

      <section className="section page-enter">
        <div className="container contact-wrap">
          {/* Info column */}
          <div className="contact-info">
            <h2>Let's Build Something <em>Extraordinary</em></h2>
            <div className="divider" />
            <p>Whether you're just exploring or ready to break ground — our team is here to guide you through every step.</p>

            <div className="contact-details">
              <div className="contact-detail">
                <div className="contact-detail__icon">📞</div>
                <div>
                  <div className="contact-detail__label">Phone</div>
                  <div className="contact-detail__val">{content.contact_phone || '+91 98765 43210'}</div>
                </div>
              </div>
              <div className="contact-detail">
                <div className="contact-detail__icon">✉️</div>
                <div>
                  <div className="contact-detail__label">Email</div>
                  <div className="contact-detail__val">{content.contact_email || 'hello@villacraft.in'}</div>
                </div>
              </div>
              <div className="contact-detail">
                <div className="contact-detail__icon">📍</div>
                <div>
                  <div className="contact-detail__label">Office</div>
                  <div className="contact-detail__val">{content.contact_address || 'Coimbatore, Tamil Nadu'}</div>
                </div>
              </div>
            </div>

            <div className="contact-hours">
              <strong>Office Hours</strong>
              <p>Mon – Sat: 9:00 AM – 6:00 PM<br />Sunday: By appointment</p>
            </div>
          </div>

          {/* Form column */}
          <div className="contact-form-wrap">
            <div className="contact-form-card">
              <h3>Send Us a Message</h3>
              <div className="divider" />
              <QuoteForm />
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
