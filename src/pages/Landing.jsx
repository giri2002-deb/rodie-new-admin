import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ShieldCheck, TrendingUp, Search, MapPin, Send, HelpCircle, Star } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();
  const { currentUser } = useApp();
  const [activeFaq, setActiveFaq] = useState(null);

  // If already logged in, redirect to dashboard
  React.useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'ADMIN') navigate('/admin');
      else navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  const faqs = [
    {
      q: 'How does ROADIE calculate package delivery prices?',
      a: 'Pricing is based on distance between locations, package size (Small, Medium, Large), and weight. Senders pay transparently online, and travelers receive earnings upon confirming successful OTP delivery.'
    },
    {
      q: 'Is my package safe with verified travelers?',
      a: 'Safety is our top priority. All travelers go through a comprehensive trust and verification process, including government photo ID matching, mobile number checks, and bank validations.'
    },
    {
      q: 'How do I track my active package delivery?',
      a: 'ROADIE offers real-time GPS tracking. Once a traveler picks up your package, you can monitor their progress on an interactive map and follow status checkpoints on your dashboard.'
    },
    {
      q: 'What if I need to cancel my delivery request?',
      a: 'Senders can cancel orders as long as a traveler has not yet been matched. Once matched, please coordinate directly with the traveler via built-in messaging.'
    }
  ];

  return (
    <div className="landing-page">
      {/* Top Navbar */}
      <header className="landing-header">
        <div className="logo" onClick={() => navigate('/')}>ROADIE</div>
        <div className="landing-nav-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/login')}>Login</button>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/signup')}>Sign Up</button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Send Packages.<br />
            <span className="accent-text">Travel Smart.</span><br />
            Deliver Together.
          </h1>
          <p className="hero-subtitle">
            Connect senders with verified travelers heading in the same direction. Affordable same-day deliveries and extra earnings on your routes.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/signup?role=SENDER')}>
              Send a Package
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => navigate('/signup?role=TRAVELER')}>
              Become a Traveler
            </button>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-illustration">
            <div className="illust-bg-circle"></div>
            {/* Styled vector-style delivery layout in CSS */}
            <div className="illust-card sender-card animate-float">
              <span className="illust-emoji">📦</span>
              <div>
                <div className="illust-label">Package Post</div>
                <div className="illust-val">Textbooks • Medium</div>
              </div>
            </div>
            <div className="illust-card route-card animate-float-delay">
              <span className="illust-emoji">📍</span>
              <div>
                <div className="illust-label">Active Route</div>
                <div className="illust-val">Salem ➔ Chennai</div>
              </div>
            </div>
            <div className="illust-card traveler-card animate-float">
              <span className="illust-emoji">🚚</span>
              <div>
                <div className="illust-label">Traveler Dinesh</div>
                <div className="illust-val">4.8 ★ Verified</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How ROADIE Works */}
      <section className="works-section">
        <h2 className="section-title text-center">How ROADIE Works</h2>
        <p className="text-muted text-center" style={{ margin: '8px 0 40px' }}>Three simple steps to coordinate package handovers</p>
        
        <div className="grid-3">
          <div className="card text-center card-hover">
            <div className="icon-circle primary-light"><Send size={24} /></div>
            <h3 className="card-title" style={{ margin: '16px 0 8px' }}>1. Post Your Package</h3>
            <p className="text-muted">Describe your package size, destination routes, and list offered rates to get matched quickly.</p>
          </div>
          <div className="card text-center card-hover">
            <div className="icon-circle primary-light"><Search size={24} /></div>
            <h3 className="card-title" style={{ margin: '16px 0 8px' }}>2. Find a Traveler</h3>
            <p className="text-muted">Review verified traveler routes, browse active applications, and select your preferred driver.</p>
          </div>
          <div className="card text-center card-hover">
            <div className="icon-circle primary-light"><MapPin size={24} /></div>
            <h3 className="card-title" style={{ margin: '16px 0 8px' }}>3. Track & Deliver</h3>
            <p className="text-muted">Follow real-time GPS coordinates, verify handover via secure OTP, and complete delivery payments.</p>
          </div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="benefits-section">
        <div className="grid-2">
          {/* For Senders */}
          <div className="card card-premium">
            <h3 className="section-title" style={{ color: 'var(--color-primary)', marginBottom: '16px' }}>For Senders</h3>
            <ul className="benefit-list">
              <li><span>✓</span> <strong>Affordable Delivery:</strong> Bypasses standard logistic centers, leveraging empty trunk capacity.</li>
              <li><span>✓</span> <strong>Verified Senders:</strong> Travelers carry items only from users with vetted phone numbers.</li>
              <li><span>✓</span> <strong>Real-time Tracking:</strong> Live status and custom interactive map locations during delivery.</li>
              <li><span>✓</span> <strong>Secure Release:</strong> Senders provide a final code only upon package arrivals.</li>
            </ul>
          </div>

          {/* For Travelers */}
          <div className="card card-premium" style={{ borderLeftColor: 'var(--color-success)' }}>
            <h3 className="section-title" style={{ color: 'var(--color-success)', marginBottom: '16px' }}>For Travelers</h3>
            <ul className="benefit-list">
              <li><span>✓</span> <strong>Earn on the Go:</strong> Offset toll fares and fuel charges by carrying packages on existing routes.</li>
              <li><span>✓</span> <strong>Flexible Scheduling:</strong> Define starting nodes, times, capacity limits, and weight limits.</li>
              <li><span>✓</span> <strong>Direct Verification:</strong> Safe deposits processed directly to your linked bank ledger.</li>
              <li><span>✓</span> <strong>Full Autonomy:</strong> Apply only for items that fit your vehicle and personal checklist.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Trust & Safety */}
      <section className="safety-section card text-center">
        <div className="icon-circle success-light" style={{ margin: '0 auto 16px' }}><ShieldCheck size={32} /></div>
        <h2 className="section-title">Safety & Verification First</h2>
        <p className="text-muted" style={{ maxWidth: '600px', margin: '12px auto 24px' }}>
          We employ multi-layer security measures to keep the community trusted, reliable, and completely secure.
        </p>
        <div className="grid-4" style={{ textAlign: 'left' }}>
          <div className="safety-card">
            <h4>Verified Identities</h4>
            <p className="text-muted">A government ID verification matches traveler records with real-time registrations.</p>
          </div>
          <div className="safety-card">
            <h4>Mobile Validation</h4>
            <p className="text-muted">All active numbers verify via OTP checks before listing route proposals.</p>
          </div>
          <div className="safety-card">
            <h4>Secure Payments</h4>
            <p className="text-muted">Escrow funds authorize immediately and disburse upon recipient signatures.</p>
          </div>
          <div className="safety-card">
            <h4>Delivery Signatures</h4>
            <p className="text-muted">Deliveries require a 4-digit code to conclude, preventing false drop-offs.</p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials-section">
        <h2 className="section-title text-center">What Our Users Say</h2>
        <p className="text-muted text-center" style={{ margin: '8px 0 40px' }}>Join thousands of senders and travelers across the nation</p>

        <div className="grid-2">
          <div className="card">
            <div className="stars"><Star size={16} fill="var(--color-warning)" stroke="none" /> <Star size={16} fill="var(--color-warning)" stroke="none" /> <Star size={16} fill="var(--color-warning)" stroke="none" /> <Star size={16} fill="var(--color-warning)" stroke="none" /> <Star size={16} fill="var(--color-warning)" stroke="none" /></div>
            <p className="testimonial-text">"Sending a business prototype from Salem to Chennai used to take 2 days via traditional couriers. With ROADIE, a traveler picked it up within 2 hours and delivered it same-day!"</p>
            <div className="testimonial-author">
              <strong>Ramachandran S.</strong>
              <span className="text-muted">Sender • Chennai</span>
            </div>
          </div>
          <div className="card">
            <div className="stars"><Star size={16} fill="var(--color-warning)" stroke="none" /> <Star size={16} fill="var(--color-warning)" stroke="none" /> <Star size={16} fill="var(--color-warning)" stroke="none" /> <Star size={16} fill="var(--color-warning)" stroke="none" /> <Star size={16} fill="var(--color-warning)" stroke="none" /></div>
            <p className="testimonial-text">"I regularly commute between Coimbatore and Bangalore for sales trips. Carrying packages on ROADIE covers my petrol bills and toll charges. Extremely easy to use."</p>
            <div className="testimonial-author">
              <strong>Dinesh Kumar</strong>
              <span className="text-muted">Traveler • Salem</span>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="faq-section">
        <h2 className="section-title text-center" style={{ marginBottom: '32px' }}>Frequently Asked Questions</h2>
        <div className="faq-list" style={{ maxWidth: '700px', margin: '0 auto' }}>
          {faqs.map((faq, idx) => (
            <div key={idx} className="faq-item" onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}>
              <div className="faq-question">
                <span>{faq.q}</span>
                <HelpCircle size={18} color="var(--color-primary)" />
              </div>
              {activeFaq === idx && <div className="faq-answer">{faq.a}</div>}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-logo">ROADIE</div>
          <div className="footer-links">
            <span>About</span>
            <span>How It Works</span>
            <span>Safety Guidelines</span>
            <span>Help Center</span>
            <span>Terms of Service</span>
            <span>Privacy Policy</span>
          </div>
          <div className="footer-copyright">
            © {new Date().getFullYear()} ROADIE Delivery Marketplace. All rights reserved.
          </div>
        </div>
      </footer>

      <style>{`
        .landing-page {
          background-color: var(--color-bg);
        }

        .landing-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          height: var(--header-height);
          padding: 0 40px;
          background-color: var(--color-white);
          border-bottom: 1px solid var(--color-border);
        }

        .landing-header .logo {
          font-size: 24px;
          font-weight: 800;
          color: var(--color-primary);
          letter-spacing: 1.5px;
          cursor: pointer;
        }

        .landing-nav-actions {
          display: flex;
          gap: 16px;
        }

        .hero-section {
          display: flex;
          align-items: center;
          padding: 80px 40px;
          max-width: 1200px;
          margin: 0 auto;
          gap: 60px;
        }

        .hero-content {
          flex: 1;
          text-align: left;
        }

        .hero-title {
          font-size: 48px;
          font-weight: 800;
          line-height: 1.15;
          margin-bottom: 24px;
        }

        .accent-text {
          color: var(--color-primary);
        }

        .hero-subtitle {
          font-size: 18px;
          color: var(--color-text-secondary);
          margin-bottom: 32px;
          line-height: 1.6;
        }

        .hero-actions {
          display: flex;
          gap: 16px;
        }

        .hero-visual {
          flex: 1;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .hero-illustration {
          position: relative;
          width: 320px;
          height: 320px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .illust-bg-circle {
          position: absolute;
          width: 260px;
          height: 260px;
          border-radius: 50%;
          background-color: var(--color-primary-light);
          z-index: 1;
        }

        .illust-card {
          position: absolute;
          background-color: var(--color-white);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 12px 16px;
          box-shadow: var(--shadow-lg);
          display: flex;
          align-items: center;
          gap: 12px;
          z-index: 2;
        }

        .illust-emoji {
          font-size: 24px;
        }

        .illust-label {
          font-size: 10px;
          font-weight: 700;
          color: var(--color-text-secondary);
          text-transform: uppercase;
        }

        .illust-val {
          font-size: 13px;
          font-weight: 600;
          color: var(--color-text);
        }

        .sender-card {
          top: 20px;
          left: -40px;
        }

        .route-card {
          bottom: 20px;
          left: 10px;
        }

        .traveler-card {
          top: 100px;
          right: -40px;
        }

        .animate-float {
          animation: float 4s ease-in-out infinite;
        }

        .animate-float-delay {
          animation: float 4s ease-in-out infinite;
          animation-delay: 2s;
        }

        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }

        .works-section, .benefits-section, .testimonials-section, .faq-section {
          padding: 80px 40px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .text-center { text-align: center; }

        .icon-circle {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 20px;
        }

        .icon-circle.primary-light {
          background-color: var(--color-primary-light);
          color: var(--color-primary);
        }

        .icon-circle.success-light {
          background-color: var(--color-success-light);
          color: var(--color-success);
        }

        .benefit-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 12px;
          text-align: left;
        }

        .benefit-list li span {
          color: inherit;
          font-weight: 800;
          margin-right: 8px;
        }

        .safety-section {
          padding: 60px 40px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .safety-card h4 {
          font-size: 15px;
          font-weight: 600;
          margin-bottom: 6px;
        }

        .stars {
          display: flex;
          gap: 4px;
          margin-bottom: 12px;
        }

        .testimonial-text {
          font-style: italic;
          font-size: 15px;
          color: var(--color-text);
          margin-bottom: 16px;
          line-height: 1.5;
        }

        .testimonial-author {
          display: flex;
          flex-direction: column;
          font-size: 13px;
        }

        .faq-item {
          background-color: var(--color-white);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          margin-bottom: 12px;
          cursor: pointer;
          transition: var(--transition);
        }

        .faq-question {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          font-weight: 600;
          font-size: 15px;
        }

        .faq-answer {
          padding: 0 20px 20px;
          font-size: 14px;
          color: var(--color-text-secondary);
          line-height: 1.5;
          text-align: left;
          border-top: 1px solid var(--color-border);
          padding-top: 12px;
        }

        .landing-footer {
          background-color: var(--color-white);
          border-top: 1px solid var(--color-border);
          padding: 48px 40px;
        }

        .footer-content {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
        }

        .footer-logo {
          font-size: 28px;
          font-weight: 800;
          color: var(--color-primary);
          letter-spacing: 1px;
        }

        .footer-links {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 24px;
          color: var(--color-text-secondary);
          font-size: 14px;
          font-weight: 500;
        }

        .footer-links span {
          cursor: pointer;
          transition: var(--transition);
        }

        .footer-links span:hover {
          color: var(--color-primary);
        }

        .footer-copyright {
          font-size: 12px;
          color: var(--color-text-secondary);
        }

        @media (max-width: 768px) {
          .hero-section {
            flex-direction: column-reverse;
            padding: 40px 16px;
            gap: 40px;
          }
          .hero-title {
            font-size: 32px;
          }
          .hero-visual {
            transform: scale(0.85);
          }
          .works-section, .benefits-section, .testimonials-section, .faq-section, .safety-section {
            padding: 40px 16px;
          }
          .landing-header {
            padding: 0 16px;
          }
        }
      `}</style>
    </div>
  );
}
