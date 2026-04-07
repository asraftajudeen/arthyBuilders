import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';

import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import { apiFetch } from '../api.js';
import './Home.css';

export default function Home() {
  const [content, setContent] = useState({});
  const [featured, setFeatured] = useState([]);

  // Video + Parallax
  const videoRef = useRef(null);
  const heroRef = useRef(null);

  // Typewriter
  const phrases = [
    "Build Your Dream Villa",
    "Timeless Architecture",
    "Your Private Sanctuary"
  ];
  const [text, setText] = useState('');
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);

  // Stats trigger
  const { ref: statsRef, inView } = useInView({ triggerOnce: true });

  // Fade-up sections
  const fadeRefs = useRef([]);

  useEffect(() => {
    apiFetch('/content').then(setContent).catch(() => { });
    apiFetch('/projects/featured').then(setFeatured).catch(() => { });
  }, []);

  // Typewriter effect
  useEffect(() => {
    if (subIndex < phrases[index].length) {
      const timeout = setTimeout(() => {
        setText(prev => prev + phrases[index][subIndex]);
        setSubIndex(prev => prev + 1);
      }, 80);
      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(() => {
        setSubIndex(0);
        setText('');
        setIndex((index + 1) % phrases.length);
      }, 2000);
      return () => clearTimeout(timeout);
    }
  }, [subIndex, index]);

  // Mouse parallax
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!heroRef.current) return;
      const { clientX, clientY } = e;
      const moveX = (clientX / window.innerWidth - 0.5) * -20;
      const moveY = (clientY / window.innerHeight - 0.5) * -20;
      heroRef.current.style.transform = `translate(${moveX}px, ${moveY}px) scale(1.05)`;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Fade-up observer
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.15 });

    fadeRefs.current.forEach(el => el && observer.observe(el));
  }, []);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>

      {/* preload video */}
      <link rel="preload" as="video" href="/villa-drone.mp4" />

      <Navbar />

      {/* ── Hero ── */}
      <section className="hero fade-up" ref={el => fadeRefs.current[0] = el}>
        <div className="hero__bg" ref={heroRef}>
          <video
            ref={videoRef}
            src="/villa-drone.mp4"
            autoPlay
            muted
            loop
            playsInline
          />
          {/* fallback */}
          <img
            src="https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1600&q=80"
            alt="Luxury Villa"
            loading="lazy"
          />
          <div className="hero__overlay" />
        </div>

        <div className="container hero__content page-enter">
          <span className="tag">Premium Luxury Villas</span>
          <h1>{text}</h1>
          <p className="hero__sub">
            {content.hero_subtitle || 'Timeless design, uncompromising quality.'}
          </p>

          <div className="hero__actions">
            <Link to="/projects" className="btn btn-gold gold-gradient">
              {content.hero_cta || 'Explore Our Villas'}
            </Link>
            <Link to="/calculator" className="btn btn-outline hero__btn-outline">
              Estimate Cost
            </Link>
          </div>

          <div className="hero__stats" ref={statsRef}>
            <div>
              <strong>
                {inView && <CountUp end={15} duration={2} />}+
              </strong>
              <span>Years Experience</span>
            </div>
            <div>
              <strong>
                {inView && <CountUp end={200} duration={2} />}+
              </strong>
              <span>Villas Built</span>
            </div>
            <div>
              <strong>
                {inView && <CountUp end={100} duration={2} />}%
              </strong>
              <span>Client Satisfaction</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── About Strip ── */}
      <section className="about-strip section-sm fade-up" ref={el => fadeRefs.current[1] = el}>
        <div className="container about-strip__inner">

          <div className="about-strip__text">
            <span className="tag">Who We Are</span>

            <h2>
              Crafting <em>Luxury Villas</em><br />
              Across South India
            </h2>

            <div className="about-strip__line" />

            <p>
              {content.about_text ||
                'With over 15 years of crafting bespoke villas, we blend timeless architecture with modern elegance — delivering homes that are as enduring as they are beautiful.'}
            </p>

            <Link to="/contact" className="btn btn-gold gold-gradient mt-3">
              Start Your Project
            </Link>
          </div>

          <div className="about-strip__visual">
            <div className="about-strip__img-wrap">
              <img
                src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80"
                alt="Luxury villa interior"
                loading="lazy"
              />
            </div>

            <div className="about-strip__badge glass-card">
              <span>15+</span>
              <small>Years Experience</small>
            </div>
          </div>

        </div>
      </section>

      {/* ── Featured ── */}
      <section className="section featured fade-up" ref={el => fadeRefs.current[2] = el}>
        <div className="container">
          <div className="section-header text-center">
            <span className="tag">Portfolio</span>
            <h2>Featured <em>Projects</em></h2>
            <div className="divider" style={{ margin: '16px auto 40px' }} />
          </div>

          {featured.length > 0 ? (
            <div className="grid-3">
              {featured.map(p => <ProjectCard key={p.id} project={p} />)}
            </div>
          ) : (
            <p className="text-center">Loading projects…</p>
          )}

          <div className="text-center mt-4">
            <Link to="/projects" className="btn btn-outline">View All Projects</Link>
          </div>
        </div>
      </section>

      {/* ── Why ── */}
      <section className="why section fade-up" ref={el => fadeRefs.current[3] = el}>
        <div className="container">
          <div className="section-header text-center mb-4">
            <span className="tag">Why VillaCraft</span>
            <h2>Built on <em>Trust & Excellence</em></h2>
          </div>

          <div className="grid-3">
            {[
              { icon: '🏗️', title: 'Expert Craftsmanship', desc: 'Every detail is handled by skilled artisans and certified engineers.' },
              { icon: '💎', title: 'Premium Materials', desc: 'We source only the finest materials.' },
              { icon: '📐', title: 'Custom Designs', desc: 'Your villa, your vision.' },
            ].map(f => (
              <div className="why__card glass-card" key={f.title}>
                <div className="why__icon">{f.icon}</div>
                <h4>{f.title}</h4>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="cta-banner fade-up" ref={el => fadeRefs.current[4] = el}>
        <div className="container cta-banner__inner">
          <div>
            <h2>Ready to Build Your Dream Home?</h2>
            <p>Get a personalised quote from our experts — completely free.</p>
          </div>
          <Link to="/contact" className="btn btn-gold gold-gradient">
            Get a Free Quote ✦
          </Link>
        </div>
      </section>

      {/* ── Footer Newsletter Enhancement ── */}
      <Footer>
        <div className="newsletter">
          <h4>Luxury Newsletter</h4>
          <div className="newsletter__input">
            <input type="email" placeholder="Enter your email" />
            <button className="gold-gradient">Subscribe</button>
          </div>
        </div>
      </Footer>

    </motion.div>
  );
}