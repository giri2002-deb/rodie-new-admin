import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { UserService } from '../../services/api';
import Modal from '../../components/Modal';
import { ArrowLeft, Check, ShieldCheck, ChevronRight, Phone, Mail, FileText, Landmark, AlertTriangle, Loader2 } from 'lucide-react';

export default function Verification() {
  const navigate = useNavigate();
  const appState = useApp();
  const { currentUser, updateProfile } = appState;

  const [verifications, setVerifications] = useState({
    mobile: false,
    email: false,
    govId: false,
    bank: false
  });
  const [loading, setLoading] = useState(true);

  // Modal control states
  const [activeModal, setActiveModal] = useState(null); // null, 'govId', 'bank'
  const [govIdNum, setGovIdNum] = useState('');
  const [bankAcc, setBankAcc] = useState('');
  const [bankIfsc, setBankIfsc] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    const loadVerification = async () => {
      setLoading(false);
      // Map verification flags
      setVerifications({
        mobile: currentUser.verified,
        email: currentUser.verified,
        govId: currentUser.verified,
        bank: currentUser.verified
      });
    };
    loadVerification();
  }, [currentUser, navigate]);

  if (loading) {
    return (
      <div className="card text-center" style={{ padding: '40px' }}>
        <p className="text-muted">Loading verifications...</p>
      </div>
    );
  }

  const handleVerifyId = async (e) => {
    e.preventDefault();
    if (!govIdNum.trim()) return;

    setModalLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Mark as verified
    updateProfile({ verified: true });
    setVerifications(prev => ({ ...prev, govId: true }));
    setModalLoading(false);
    setActiveModal(null);
  };

  const handleVerifyBank = async (e) => {
    e.preventDefault();
    if (!bankAcc.trim() || !bankIfsc.trim()) return;

    setModalLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    updateProfile({ verified: true });
    setVerifications(prev => ({ ...prev, bank: true }));
    setModalLoading(false);
    setActiveModal(null);
  };

  return (
    <div className="verification-page" style={{ textAlign: 'left', maxWidth: '500px', margin: '0 auto' }}>
      <div className="wizard-header">
        <button className="back-btn-text" onClick={() => navigate('/profile')}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Trust & Verification</h2>
      </div>

      <div className="verification-summary card text-center" style={{ margin: '20px 0', padding: '24px' }}>
        <div className="icon-circle primary-light" style={{ margin: '0 auto 12px' }}>
          <ShieldCheck size={32} color="var(--color-primary)" />
        </div>
        <h3 className="card-title font-bold">Vetting Status</h3>
        <p className="text-muted" style={{ fontSize: '13.5px', marginTop: '6px' }}>
          {currentUser.verified 
            ? 'Congratulations! Your account is fully verified. Senders will trust your applications.' 
            : 'Complete the verification steps below to list routes and unlock package delivery matching.'
          }
        </p>
      </div>

      {/* Verification Rows */}
      <div className="card" style={{ padding: '8px 0' }}>
        
        {/* Mobile Number Row */}
        <div className="verif-row">
          <div className="verif-row-left">
            <span className="verif-icon"><Phone size={18} /></span>
            <div>
              <div className="font-semibold" style={{ fontSize: '14.5px' }}>Mobile Number</div>
              <div className="text-muted" style={{ fontSize: '12px' }}>{currentUser.mobile}</div>
            </div>
          </div>
          <div className="verif-row-right">
            {verifications.mobile ? (
              <span className="badge badge-completed">Verified</span>
            ) : (
              <span className="badge badge-pending" onClick={() => updateProfile({ verified: true })}>Verify Now</span>
            )}
          </div>
        </div>

        <hr className="card-divider" style={{ margin: '0 20px' }} />

        {/* Email Row */}
        <div className="verif-row">
          <div className="verif-row-left">
            <span className="verif-icon"><Mail size={18} /></span>
            <div>
              <div className="font-semibold" style={{ fontSize: '14.5px' }}>Email Address</div>
              <div className="text-muted" style={{ fontSize: '12px' }}>{currentUser.email}</div>
            </div>
          </div>
          <div className="verif-row-right">
            {verifications.email ? (
              <span className="badge badge-completed">Verified</span>
            ) : (
              <span className="badge badge-pending" onClick={() => updateProfile({ verified: true })}>Verify Now</span>
            )}
          </div>
        </div>

        <hr className="card-divider" style={{ margin: '0 20px' }} />

        {/* Government ID Row */}
        <div className="verif-row" onClick={() => !verifications.govId && setActiveModal('govId')}>
          <div className="verif-row-left">
            <span className="verif-icon"><FileText size={18} /></span>
            <div>
              <div className="font-semibold" style={{ fontSize: '14.5px' }}>Government Photo ID</div>
              <div className="text-muted" style={{ fontSize: '12px' }}>Aadhaar Card, Passport, or PAN</div>
            </div>
          </div>
          <div className="verif-row-right">
            {verifications.govId ? (
              <span className="badge badge-completed">Verified</span>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span className="badge badge-pending">Required</span>
                <ChevronRight size={14} className="text-muted" />
              </div>
            )}
          </div>
        </div>

        <hr className="card-divider" style={{ margin: '0 20px' }} />

        {/* Bank Account Row */}
        <div className="verif-row" onClick={() => !verifications.bank && setActiveModal('bank')}>
          <div className="verif-row-left">
            <span className="verif-icon"><Landmark size={18} /></span>
            <div>
              <div className="font-semibold" style={{ fontSize: '14.5px' }}>Linked Bank Account</div>
              <div className="text-muted" style={{ fontSize: '12px' }}>Used for payout disbursements</div>
            </div>
          </div>
          <div className="verif-row-right">
            {verifications.bank ? (
              <span className="badge badge-completed">Verified</span>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span className="badge badge-pending">Required</span>
                <ChevronRight size={14} className="text-muted" />
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Govt ID verification Modal */}
      <Modal isOpen={activeModal === 'govId'} onClose={() => setActiveModal(null)} title="Government ID Verification">
        <form onSubmit={handleVerifyId} style={{ textAlign: 'left' }}>
          <p className="text-muted" style={{ marginBottom: '16px', fontSize: '13.5px' }}>
            Enter your 12-digit Aadhaar ID Card number or PAN card code.
          </p>
          <div className="form-group">
            <label className="form-label form-label-required">Government ID Code</label>
            <input
              type="text"
              required
              className="form-control"
              placeholder="e.g. 5432 9876 1205"
              value={govIdNum}
              onChange={(e) => setGovIdNum(e.target.value)}
              disabled={modalLoading}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={modalLoading}>
            {modalLoading ? <Loader2 className="animate-spin" size={16} /> : 'Submit Verification'}
          </button>
        </form>
      </Modal>

      {/* Bank Account verification Modal */}
      <Modal isOpen={activeModal === 'bank'} onClose={() => setActiveModal(null)} title="Link Payout Ledger">
        <form onSubmit={handleVerifyBank} style={{ textAlign: 'left' }}>
          <p className="text-muted" style={{ marginBottom: '16px', fontSize: '13.5px' }}>
            Add your primary savings/checking account ledger to receive traveler earnings.
          </p>
          <div className="form-group">
            <label className="form-label form-label-required">Account Number</label>
            <input
              type="password"
              required
              className="form-control"
              placeholder="Enter bank account number"
              value={bankAcc}
              onChange={(e) => setBankAcc(e.target.value)}
              disabled={modalLoading}
            />
          </div>
          <div className="form-group">
            <label className="form-label form-label-required">IFSC Bank Code</label>
            <input
              type="text"
              required
              className="form-control"
              placeholder="e.g. SBIN0001042"
              value={bankIfsc}
              onChange={(e) => setBankIfsc(e.target.value.toUpperCase())}
              disabled={modalLoading}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={modalLoading}>
            {modalLoading ? <Loader2 className="animate-spin" size={16} /> : 'Link Ledger Account'}
          </button>
        </form>
      </Modal>

      <style>{`
        .verification-page {
          text-align: left;
        }

        .verif-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          cursor: pointer;
          transition: var(--transition);
        }

        .verif-row:hover {
          background-color: var(--color-input);
        }

        .verif-row-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .verif-icon {
          color: var(--color-text-secondary);
          display: flex;
        }

        .verif-row:hover .verif-icon {
          color: var(--color-primary);
        }

        .verif-row-right {
          display: flex;
          align-items: center;
        }
      `}</style>
    </div>
  );
}
