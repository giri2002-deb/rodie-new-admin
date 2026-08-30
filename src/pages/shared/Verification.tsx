import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, ShieldCheck, Upload, CheckCircle, Clock, AlertTriangle, FileText, Camera } from 'lucide-react';
import { axiosClient } from '../../api/axiosClient';

interface VerificationDoc {
  type: string;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const VERIFICATION_DOCS: VerificationDoc[] = [
  { type: 'government_id', label: 'Government ID', icon: <FileText size={24} />, description: 'Aadhaar Card, PAN Card, Passport, or Voter ID' },
  { type: 'selfie', label: 'Selfie Photo', icon: <Camera size={24} />, description: 'A clear photo of your face for identity match' },
  { type: 'address_proof', label: 'Address Proof', icon: <FileText size={24} />, description: 'Utility bill, bank statement, or any address document' }
];

export default function Verification() {
  const navigate = useNavigate();
  const { currentUser } = useApp();

  const [uploads, setUploads] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!currentUser) {
    navigate('/login');
    return null;
  }

  const handleFileChange = (docType: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploads(prev => ({ ...prev, [docType]: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const missing = VERIFICATION_DOCS.filter(d => !uploads[d.type]);
    if (missing.length > 0) {
      setError(`Please upload: ${missing.map(m => m.label).join(', ')}`);
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await axiosClient.post('/users/me/verification', { documents: uploads });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="verification-page">
        <div className="card text-center" style={{ maxWidth: '480px', margin: '0 auto', padding: '48px 32px' }}>
          <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <Clock size={36} color="var(--color-warning)" />
          </div>
          <h2 className="card-title" style={{ fontSize: '22px', marginBottom: '12px' }}>Documents Submitted!</h2>
          <p className="text-muted" style={{ lineHeight: '1.6', marginBottom: '24px' }}>
            Your verification documents have been submitted for review. Our team will verify them within <strong>24–48 hours</strong>.
            You'll receive a notification once approved.
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-secondary btn-block" onClick={() => navigate(-1)}>Go Back</button>
            <button className="btn btn-primary btn-block" onClick={() => navigate('/profile')}>View Profile</button>
          </div>
        </div>
      </div>
    );
  }

  const isAlreadyVerified = (currentUser as any).isVerified || (currentUser as any).verified;

  return (
    <div className="verification-page">
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <button className="back-btn-text" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Identity Verification</h2>
      </div>

      {isAlreadyVerified ? (
        <div className="card" style={{ maxWidth: '560px', margin: '0 auto', padding: '40px 32px', textAlign: 'center' }}>
          <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <CheckCircle size={36} color="var(--color-success)" />
          </div>
          <h3 className="card-title" style={{ fontSize: '22px', marginBottom: '12px' }}>You're Verified!</h3>
          <p className="text-muted" style={{ lineHeight: '1.6', marginBottom: '24px' }}>
            Your identity has been successfully verified. You have full access to all platform features.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/profile')}>Back to Profile</button>
        </div>
      ) : (
        <div style={{ maxWidth: '680px', margin: '0 auto' }}>
          {/* Banner */}
          <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.05)', border: '1px solid var(--color-warning)', borderRadius: 'var(--radius-md)', padding: '16px 20px', display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '28px' }}>
            <AlertTriangle size={20} color="var(--color-warning)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <p className="font-semibold" style={{ color: '#b45309', marginBottom: '4px' }}>Verification Required</p>
              <p style={{ fontSize: '13.5px', color: '#b45309', lineHeight: '1.5' }}>
                Upload all 3 documents below to unlock full sender and traveler features. Your data is encrypted and never shared.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '28px' }}>
              {VERIFICATION_DOCS.map((doc) => {
                const uploaded = !!uploads[doc.type];
                return (
                  <div key={doc.type} className="card" style={{ padding: '20px', borderLeft: `4px solid ${uploaded ? 'var(--color-success)' : 'var(--color-border)'}`, transition: 'border-color 0.3s' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: uploaded ? 'rgba(16, 185, 129, 0.1)' : 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: uploaded ? 'var(--color-success)' : 'var(--color-primary)', flexShrink: 0 }}>
                          {uploaded ? <CheckCircle size={24} /> : doc.icon}
                        </div>
                        <div>
                          <h4 className="font-semibold" style={{ fontSize: '15px', marginBottom: '2px' }}>{doc.label}</h4>
                          <p className="text-muted" style={{ fontSize: '12.5px' }}>{doc.description}</p>
                        </div>
                      </div>
                      {uploaded && (
                        <span className="badge" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)', flexShrink: 0 }}>Uploaded ✓</span>
                      )}
                    </div>

                    {/* Preview */}
                    {uploads[doc.type] && (
                      <div style={{ marginTop: '16px', borderRadius: '8px', overflow: 'hidden', maxHeight: '150px' }}>
                        <img src={uploads[doc.type]} alt={doc.label} style={{ width: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: '8px' }} />
                      </div>
                    )}

                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginTop: '16px', cursor: 'pointer', padding: '9px 18px', border: `1.5px solid ${uploaded ? 'var(--color-success)' : 'var(--color-primary)'}`, borderRadius: 'var(--radius-sm)', color: uploaded ? 'var(--color-success)' : 'var(--color-primary)', fontSize: '13.5px', fontWeight: '600', transition: 'all 0.2s' }}>
                      <Upload size={14} />
                      {uploaded ? 'Replace File' : 'Upload File'}
                      <input type="file" accept="image/*,application/pdf" style={{ display: 'none' }} onChange={(e) => handleFileChange(doc.type, e)} />
                    </label>
                  </div>
                );
              })}
            </div>

            {error && (
              <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.05)', border: '1px solid var(--color-error)', borderRadius: '8px', padding: '12px 16px', color: 'var(--color-error)', fontSize: '13.5px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={16} /> {error}
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => navigate(-1)}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={submitting}>
                {submitting ? 'Submitting...' : <><ShieldCheck size={16} style={{ display: 'inline', marginRight: '8px' }} />Submit for Verification</>}
              </button>
            </div>
          </form>
        </div>
      )}

      <style>{`
        .verification-page { text-align: left; }
        .back-btn-text { background: none; border: none; color: var(--color-text-secondary); font-size: 15px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: var(--transition); }
        .back-btn-text:hover { color: var(--color-primary); }
      `}</style>
    </div>
  );
}
