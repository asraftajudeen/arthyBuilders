import { useState } from 'react';
import { apiFetch } from '../api.js';
import './QuoteForm.css';

export default function QuoteForm({ compact = false }) {
  const [form, setForm]       = useState({ name: '', phone: '', email: '', message: '' });
  const [status, setStatus]   = useState(null); // 'loading' | 'success' | 'error'
  const [errMsg, setErrMsg]   = useState('');

  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async e => {
    e.preventDefault();
    setStatus('loading');
    setErrMsg('');
    try {
      await apiFetch('/leads', { method: 'POST', body: JSON.stringify(form) });
      setStatus('success');
      setForm({ name: '', phone: '', email: '', message: '' });
    } catch (err) {
      setErrMsg(err.message || 'Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="quote-form__success">
        <div className="quote-form__success-icon">✦</div>
        <h3>Thank you!</h3>
        <p>We've received your enquiry and will reach out within 24 hours.</p>
        <button className="btn btn-outline btn-sm mt-3" onClick={() => setStatus(null)}>
          Send Another
        </button>
      </div>
    );
  }

  return (
    <form className={`quote-form ${compact ? 'quote-form--compact' : ''}`} onSubmit={onSubmit}>
      <div className={compact ? 'grid-2' : ''}>
        <div className="form-group">
          <label>Full Name *</label>
          <input
            name="name" type="text" required
            placeholder="Your full name"
            value={form.name} onChange={onChange}
          />
        </div>
        <div className="form-group">
          <label>Phone *</label>
          <input
            name="phone" type="tel" required
            placeholder="+91 XXXXX XXXXX"
            value={form.phone} onChange={onChange}
          />
        </div>
      </div>
      <div className="form-group">
        <label>Email Address *</label>
        <input
          name="email" type="email" required
          placeholder="you@example.com"
          value={form.email} onChange={onChange}
        />
      </div>
      <div className="form-group">
        <label>Message</label>
        <textarea
          name="message"
          placeholder="Tell us about your dream villa — location, size, budget…"
          value={form.message} onChange={onChange}
        />
      </div>
      {errMsg && <p className="quote-form__error">{errMsg}</p>}
      <button type="submit" className="btn btn-gold" disabled={status === 'loading'}>
        {status === 'loading' ? 'Sending…' : '✦ Submit Enquiry'}
      </button>
    </form>
  );
}
