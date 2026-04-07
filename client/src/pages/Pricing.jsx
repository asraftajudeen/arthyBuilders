import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar  from '../components/Navbar.jsx';
import Footer  from '../components/Footer.jsx';
import { apiFetch } from '../api.js';
import './Pricing.css';
import './Projects.css';

export default function Pricing() {
  const [content, setContent] = useState({});

  useEffect(() => {
    apiFetch('/content').then(setContent).catch(() => {});
  }, []);

  const tiers = [
    {
      key:   'classic',
      label: 'Classic',
      rate:  content.pricing_classic  || '₹1,800',
      color: '#8a7560',
      features: [
        'Standard architecture design',
        'Quality construction materials',
        '2–3 BHK configurations',
        'Basic interior package',
        '1 year structural warranty',
      ],
    },
    {
      key:   'premium',
      label: 'Premium',
      rate:  content.pricing_premium  || '₹2,400',
      color: 'var(--gold)',
      highlight: true,
      features: [
        'Custom architect consultation',
        'Premium Italian tiles & fittings',
        '3–4 BHK configurations',
        'Enhanced interior package',
        'Smart home wiring pre-done',
        '3 year structural warranty',
      ],
    },
    {
      key:   'luxury',
      label: 'Luxury',
      rate:  content.pricing_luxury   || '₹3,200',
      color: 'var(--brown)',
      features: [
        'Bespoke design & 3D walkthroughs',
        'Imported marble & premium wood',
        '4–6 BHK + staff quarters',
        'Full interior design included',
        'Smart home automation',
        'Private pool & landscaping',
        '5 year comprehensive warranty',
      ],
    },
  ];

  return (
    <>
      <Navbar />
      <div className="page-banner">
        <div className="container">
          <span className="tag">Transparent Pricing</span>
          <h1>Our <em>Pricing</em></h1>
          <p>Honest, clear pricing — no hidden charges, ever.</p>
        </div>
      </div>

      <section className="section page-enter">
        <div className="container">
          {content.pricing_intro && (
            <p className="pricing__intro text-center">{content.pricing_intro}</p>
          )}

          <div className="pricing__grid">
            {tiers.map(t => (
              <div key={t.key} className={`pricing-card ${t.highlight ? 'pricing-card--highlight' : ''}`}>
                {t.highlight && <div className="pricing-card__badge">Most Popular</div>}
                <div className="pricing-card__label">{t.label}</div>
                <div className="pricing-card__rate">
                  {t.rate}
                  <span> / sqft</span>
                </div>
                <div className="pricing-card__divider" style={{ background: t.color }} />
                <ul className="pricing-card__features">
                  {t.features.map(f => (
                    <li key={f}><span className="check">✓</span>{f}</li>
                  ))}
                </ul>
                <Link to="/contact" className="btn btn-gold" style={{ width: '100%', justifyContent: 'center', marginTop: 'auto' }}>
                  Get a Quote
                </Link>
              </div>
            ))}
          </div>

          {/* Note */}
          <div className="pricing__note">
            <strong>Note:</strong> Rates are per square foot of built-up area (BUA) and exclude land cost.
            Final pricing depends on location, soil condition, and finishing choices.
            Use our <Link to="/calculator">Cost Calculator</Link> for a quick estimate.
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
