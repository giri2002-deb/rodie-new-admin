import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, Moon, Sun, Bell, Globe, Shield, HelpCircle, Mail, Phone, LifeBuoy, FileText } from 'lucide-react';

export default function Settings() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { darkMode, setDarkMode, currentUser } = useApp();

  const initialTab = searchParams.get('tab') === 'help' ? 'HELP' : 'SETTINGS';
  const [activeTab, setActiveTab] = useState(initialTab);

  // Settings states
  const [pushNotif, setPushNotif] = useState(true);
  const [emailNotif, setEmailNotif] = useState(true);
  const [smsNotif, setSmsNotif] = useState(true);
  const [language, setLanguage] = useState('English');

  // FAQs inside help section
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    if (!currentUser) navigate('/login');
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const faqsList = [
    { q: 'How is pricing determined?', a: 'Pricing is dynamically computed based on travel distance, vehicle capacity constraints, package weight, and custom service processing fees.' },
    { q: 'Is there a package size limitation?', a: 'Yes. Packages are classified into: Small (letters/documents), Medium (backpacks), and Large (fits in car boots). Maximum weights are restricted to 20kg.' },
    { q: 'What happens in case of delivery disputes?', a: 'Our dispute team moderates escalations. Senders must keep their secure delivery OTP private until physical package collections are verified.' },
    { q: 'Can I change my roles?', a: 'Absolutely. You can toggle between Sender and Traveler roles using the Switch button in the header/sidebar dashboards.' }
  ];

  return (
    <div className="settings-page" style={{ textAlign: 'left', maxWidth: '600px', margin: '0 auto' }}>
      <div className="wizard-header">
        <button className="back-btn-text" onClick={() => navigate('/profile')}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Settings & Support</h2>
      </div>

      <div className="tab-container" style={{ marginTop: '24px' }}>
        <div className={`tab-item ${activeTab === 'SETTINGS' ? 'active' : ''}`} onClick={() => setActiveTab('SETTINGS')}>Settings</div>
        <div className={`tab-item ${activeTab === 'HELP' ? 'active' : ''}`} onClick={() => setActiveTab('HELP')}>Help & Support</div>
      </div>

      {activeTab === 'SETTINGS' && (
        <div className="settings-content-wrapper">
          
          {/* Dark Mode toggle card */}
          <div className="card" style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div className="icon-circle primary-light" style={{ marginBottom: '0', width: '40px', height: '40px' }}>
                  {darkMode ? <Moon size={18} /> : <Sun size={18} />}
                </div>
                <div>
                  <div className="font-semibold" style={{ fontSize: '15px' }}>Dark Mode Theme</div>
                  <span className="text-muted" style={{ fontSize: '12px' }}>Adjust display styling interfaces</span>
                </div>
              </div>

              {/* Theme switch toggle */}
              <label className="toggle-switch-wrapper">
                <input
                  type="checkbox"
                  checked={darkMode}
                  onChange={(e) => setDarkMode(e.target.checked)}
                  style={{ display: 'none' }}
                />
                <span className={`toggle-switch-slider ${darkMode ? 'checked' : ''}`}></span>
              </label>
            </div>
          </div>

          {/* Notifications config */}
          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 className="card-title font-bold" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bell size={18} color="var(--color-primary)" /> Notifications
            </h3>
            
            <div className="setting-toggle-row">
              <div>
                <span className="font-semibold" style={{ fontSize: '14.5px' }}>Push Notifications</span>
                <p className="text-muted" style={{ fontSize: '12px' }}>Receive instant mobile and browser updates</p>
              </div>
              <label className="toggle-switch-wrapper">
                <input type="checkbox" checked={pushNotif} onChange={(e) => setPushNotif(e.target.checked)} style={{ display: 'none' }} />
                <span className={`toggle-switch-slider ${pushNotif ? 'checked' : ''}`}></span>
              </label>
            </div>

            <hr className="card-divider" style={{ margin: '12px 0' }} />

            <div className="setting-toggle-row">
              <div>
                <span className="font-semibold" style={{ fontSize: '14.5px' }}>Email Alerts</span>
                <p className="text-muted" style={{ fontSize: '12px' }}>Receive copies of matching transactions</p>
              </div>
              <label className="toggle-switch-wrapper">
                <input type="checkbox" checked={emailNotif} onChange={(e) => setEmailNotif(e.target.checked)} style={{ display: 'none' }} />
                <span className={`toggle-switch-slider ${emailNotif ? 'checked' : ''}`}></span>
              </label>
            </div>

            <hr className="card-divider" style={{ margin: '12px 0' }} />

            <div className="setting-toggle-row">
              <div>
                <span className="font-semibold" style={{ fontSize: '14.5px' }}>SMS Reminders</span>
                <p className="text-muted" style={{ fontSize: '12px' }}>Receive pickup and handover code alerts</p>
              </div>
              <label className="toggle-switch-wrapper">
                <input type="checkbox" checked={smsNotif} onChange={(e) => setSmsNotif(e.target.checked)} style={{ display: 'none' }} />
                <span className={`toggle-switch-slider ${smsNotif ? 'checked' : ''}`}></span>
              </label>
            </div>
          </div>

          {/* Languages config */}
          <div className="card">
            <h3 className="card-title font-bold" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Globe size={18} color="var(--color-primary)" /> Localization
            </h3>
            
            <div className="form-group" style={{ margin: '0' }}>
              <label className="form-label">System Language</label>
              <select className="form-control" value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="English">English</option>
                <option value="Tamil">Tamil (தமிழ்)</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
                <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
              </select>
            </div>
          </div>

        </div>
      )}

      {activeTab === 'HELP' && (
        <div className="help-content-wrapper">
          {/* FAQ Sections */}
          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 className="card-title font-bold" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <HelpCircle size={18} color="var(--color-primary)" /> Frequently Asked Questions
            </h3>
            
            <div className="faq-list">
              {faqsList.map((faq, index) => (
                <div key={index} className="faq-item" style={{ border: 'none', borderBottom: '1px solid var(--color-border)', borderRadius: '0' }} onClick={() => setOpenFaq(openFaq === index ? null : index)}>
                  <div className="faq-question" style={{ padding: '12px 0' }}>
                    <span style={{ fontSize: '14px' }}>{faq.q}</span>
                  </div>
                  {openFaq === index && (
                    <div className="faq-answer" style={{ border: 'none', padding: '0 0 12px', fontSize: '13px' }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Contact Support */}
          <div className="card">
            <h3 className="card-title font-bold" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <LifeBuoy size={18} color="var(--color-primary)" /> Contact Support
            </h3>
            <p className="text-muted" style={{ fontSize: '13.5px', marginBottom: '16px' }}>
              Our support team answers matching inquiries and dispute tickets 24/7.
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <a href="mailto:support@roadie.com" className="btn btn-secondary btn-block" style={{ justifyContent: 'flex-start' }}>
                <Mail size={16} /> <span>support@roadie.com</span>
              </a>
              <a href="tel:+918005550100" className="btn btn-secondary btn-block" style={{ justifyContent: 'flex-start' }}>
                <Phone size={16} /> <span>+91 800-555-0100 (Disputes)</span>
              </a>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .settings-page {
          text-align: left;
        }

        .setting-toggle-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 12px;
        }

        /* Toggle switch component styling */
        .toggle-switch-wrapper {
          display: inline-block;
          width: 44px;
          height: 24px;
          position: relative;
          cursor: pointer;
        }

        .toggle-switch-slider {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: var(--color-border);
          border-radius: 34px;
          transition: .4s;
        }

        .toggle-switch-slider::before {
          content: "";
          position: absolute;
          left: 4px;
          bottom: 4px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background-color: white;
          transition: .4s;
        }

        .toggle-switch-slider.checked {
          background-color: var(--color-primary);
        }

        .toggle-switch-slider.checked::before {
          transform: translateX(20px);
        }
      `}</style>
    </div>
  );
}
