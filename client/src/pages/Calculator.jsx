import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar  from '../components/Navbar.jsx';
import Footer  from '../components/Footer.jsx';
import { apiFetch } from '../api.js';
import './Calculator.css';
import './Projects.css';

const RATES_FALLBACK = { Classic: 1800, Premium: 2400, Luxury: 3200 };

export default function Calculator() {
  const [sqft,    setSqft]    = useState('');
  const [type,    setType]    = useState('Premium');
  const [result,  setResult]  = useState(null);
  const [rates,   setRates]   = useState(RATES_FALLBACK);

  useEffect(() => {
    apiFetch('/content').then(c => {
      setRates({
        Classic: parseInt((c.pricing_classic  || '1800').replace(/[^\d]/g, '')) || 1800,
        Premium: parseInt((c.pricing_premium  || '2400').replace(/[^\d]/g, '')) || 2400,
        Luxury:  parseInt((c.pricing_luxury   || '3200').replace(/[^\d]/g, '')) || 3200,
      });
    }).catch(() => {});
  }, []);

  const calculate = () => {
    const s = parseInt(sqft);
    if (!s || s <= 0) return;
    const rate  = rates[type] || 2400;
    const base  = s * rate;
    const low   = Math.round(base * 0.95);
    const high  = Math.round(base * 1.15);
    setResult({ sqft: s, type, rate, base, low, high });
  };

  const fmt = n => '₹' + n.toLocaleString('en-IN');

  return (
    <>
      <Navbar />
      <div className="page-banner">
        <div className="container">
          <span className="tag">Free Tool</span>
          <h1>Cost <em>Calculator</em></h1>
          <p>Get an instant estimate for your dream villa.</p>
        </div>
      </div>

      <section className="section page-enter">
        <div className="container calc-wrap">
          <div className="calc-card">
            <h3 className="calc-card__title">Enter Your Requirements</h3>
            <div className="divider" />

            <div className="form-group">
              <label>Villa Type</label>
              <div className="type-selector">
                {Object.keys(rates).map(t => (
                  <button
                    key={t}
                    className={`type-btn ${type === t ? 'active' : ''}`}
                    onClick={() => { setType(t); setResult(null); }}
                  >
                    <span className="type-btn__name">{t}</span>
                    <span className="type-btn__rate">₹{rates[t].toLocaleString()}/sqft</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Built-up Area (square feet)</label>
              <input
                type="number"
                placeholder="e.g. 3500"
                value={sqft}
                min="500"
                max="50000"
                onChange={e => { setSqft(e.target.value); setResult(null); }}
              />
            </div>

            <button
              className="btn btn-gold"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={calculate}
              disabled={!sqft}
            >
              ✦ Calculate Estimate
            </button>
          </div>

          {/* Result panel */}
          {result && (
            <div className="calc-result">
              <div className="calc-result__header">
                <span className="tag">Your Estimate</span>
                <h2>{result.type} Villa · {result.sqft.toLocaleString()} sqft</h2>
              </div>

              <div className="calc-result__main">
                <div className="calc-result__label">Estimated Cost Range</div>
                <div className="calc-result__range">
                  {fmt(result.low)} — {fmt(result.high)}
                </div>
              </div>

              <div className="calc-result__breakdown">
                <div>
                  <span>Rate per sqft</span>
                  <strong>₹{result.rate.toLocaleString()}</strong>
                </div>
                <div>
                  <span>Built-up area</span>
                  <strong>{result.sqft.toLocaleString()} sqft</strong>
                </div>
                <div>
                  <span>Base estimate</span>
                  <strong>{fmt(result.base)}</strong>
                </div>
              </div>

              <p className="calc-result__note">
                * Estimate excludes land cost, approvals, and external development.
                Final quote may vary based on site conditions and material choices.
              </p>

              <Link to="/contact" className="btn btn-gold" style={{ width: '100%', justifyContent: 'center' }}>
                Get a Detailed Quote ✦
              </Link>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </>
  );
}
