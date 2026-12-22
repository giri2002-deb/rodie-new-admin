import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { verificationApi, TravelerVerificationRequest } from '../../api/verificationApi';
import { TravelerVerification } from '../../types';
import { AlertTriangle, ArrowLeft, CheckCircle, Clock, Loader2, ShieldCheck } from 'lucide-react';

type VerificationForm = Omit<TravelerVerificationRequest, 'documents'>;

const EMPTY_FORM: VerificationForm = {
  fullName: '',
  phone: '',
  governmentIdType: 'AADHAAR',
  governmentIdNumber: '',
  governmentIdUrl: '',
  selfieUrl: '',
  vehicleType: 'CAR',
  vehicleNumber: '',
  drivingLicenseNumber: '',
  drivingLicenseUrl: '',
  address: ''
};

const getApiMessage = (error: any) =>
  error.response?.data?.message || error.message || 'An unexpected error occurred.';

export default function Verification() {
  const navigate = useNavigate();
  const { currentUser, currentRole } = useApp();
  const [verification, setVerification] = useState<TravelerVerification | null>(null);
  const [form, setForm] = useState<VerificationForm>({
    ...EMPTY_FORM,
    fullName: currentUser?.displayName || currentUser?.username || '',
    phone: currentUser?.mobile || ''
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await verificationApi.getMine();
      setVerification(result);
    } catch (requestError: any) {
      setError(getApiMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    if (currentRole === 'TRAVELER') void loadStatus();
  }, [currentUser, currentRole, navigate, loadStatus]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload: TravelerVerificationRequest = {
        ...form,
        documents: [{
          documentType: form.governmentIdType,
          documentNumber: form.governmentIdNumber,
          documentUrl: form.governmentIdUrl
        }]
      };
      const result = await verificationApi.submit(payload);
      setVerification(result);
      if (!result?.status) await loadStatus();
    } catch (requestError: any) {
      setError(getApiMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  if (!currentUser) return null;

  const updateField = (field: keyof VerificationForm, value: string) => {
    setForm(previous => ({ ...previous, [field]: value }));
  };

  const field = (
    key: keyof VerificationForm,
    label: string,
    options: { type?: string; required?: boolean; placeholder?: string } = {}
  ) => (
    <label key={key} className="verification-field">
      <span className="form-label">{label}</span>
      <input
        className="form-control"
        type={options.type || 'text'}
        value={form[key]}
        onChange={event => updateField(key, event.target.value)}
        placeholder={options.placeholder}
        required={options.required !== false}
      />
    </label>
  );

  return (
    <div className="verification-page">
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <button className="back-btn-text" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Traveler Verification</h2>
      </div>

      {currentRole !== 'TRAVELER' ? (
        <div className="card text-center" style={{ maxWidth: '560px', margin: '0 auto', padding: '32px' }}>
          <h3>Traveler verification</h3>
          <p className="text-muted">Switch to the Traveler role to submit or review traveler verification.</p>
        </div>
      ) : loading ? (
        <div className="card text-center" style={{ maxWidth: '560px', margin: '0 auto', padding: '40px' }}>
          <Loader2 className="animate-spin" size={28} style={{ margin: '0 auto 12px' }} />
          <p className="text-muted">Loading verification status...</p>
        </div>
      ) : (
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          {error && (
            <div className="alert-message error-alert" role="alert" style={{ marginBottom: '20px' }}>
              <AlertTriangle size={17} /> {error}
              {!verification && <button className="btn btn-secondary btn-sm" onClick={() => void loadStatus()}>Retry</button>}
            </div>
          )}

          {verification?.status === 'APPROVED' && (
            <div className="card text-center" style={{ padding: '40px 32px' }}>
              <CheckCircle size={44} color="var(--color-success)" style={{ margin: '0 auto 16px' }} />
              <h3>Traveler verification approved</h3>
              <p className="text-muted">You can now search for parcels and apply for deliveries.</p>
              <button className="btn btn-primary" onClick={() => navigate('/traveler/packages')}>Find Packages</button>
            </div>
          )}

          {verification?.status === 'PENDING' && (
            <div className="card" role="status" style={{ padding: '28px', borderLeft: '4px solid var(--color-warning)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Clock size={28} color="var(--color-warning)" />
                <div>
                  <h3 style={{ margin: 0 }}>Pending Admin Approval</h3>
                  <p className="text-muted" style={{ margin: '6px 0 0' }}>
                    Your verification is under review. Parcel search and delivery applications will be available after approval.
                  </p>
                </div>
              </div>
            </div>
          )}

          {(verification?.status === 'NOT_SUBMITTED' || verification?.status === 'REJECTED') && !loading && (
            <>
              {verification?.status === 'REJECTED' && (
                <div className="alert-message error-alert" role="status" style={{ marginBottom: '20px' }}>
                  <AlertTriangle size={17} />
                  <span>
                    Verification rejected. {verification.rejectionReason || verification.remarks || 'Please review your details and submit again.'}
                  </span>
                </div>
              )}
              <div className="card" style={{ padding: '24px', marginBottom: '20px' }}>
                <h3 style={{ marginTop: 0 }}>Submit traveler details</h3>
                <p className="text-muted">Provide your identity, vehicle, and document details for admin review.</p>
                <form onSubmit={handleSubmit}>
                  <div className="verification-form-grid">
                    {field('fullName', 'Full name')}
                    {field('phone', 'Phone number', { type: 'tel' })}
                    <label className="verification-field">
                      <span className="form-label">Government ID type</span>
                      <select className="form-control" value={form.governmentIdType} onChange={event => updateField('governmentIdType', event.target.value)}>
                        {['AADHAAR', 'PAN', 'PASSPORT', 'VOTER_ID', 'OTHER'].map(value => <option key={value}>{value}</option>)}
                      </select>
                    </label>
                    {field('governmentIdNumber', 'Government ID number')}
                    {field('governmentIdUrl', 'Government ID document URL', { type: 'url', placeholder: 'https://...' })}
                    {field('selfieUrl', 'Selfie URL', { type: 'url', placeholder: 'https://...' })}
                    <label className="verification-field">
                      <span className="form-label">Vehicle type</span>
                      <select className="form-control" value={form.vehicleType} onChange={event => updateField('vehicleType', event.target.value)}>
                        {['CAR', 'BIKE', 'VAN', 'OTHER'].map(value => <option key={value}>{value}</option>)}
                      </select>
                    </label>
                    {field('vehicleNumber', 'Vehicle number')}
                    {field('drivingLicenseNumber', 'Driving license number')}
                    {field('drivingLicenseUrl', 'Driving license URL', { type: 'url', placeholder: 'https://...' })}
                    <label className="verification-field verification-address">
                      <span className="form-label">Address</span>
                      <textarea className="form-control" value={form.address} onChange={event => updateField('address', event.target.value)} required rows={3} />
                    </label>
                  </div>
                  {error && <p className="text-error" role="alert">{error}</p>}
                  <button className="btn btn-primary" type="submit" disabled={submitting || !!error && !verification}>
                    {submitting ? <><Loader2 className="animate-spin" size={16} /> Submitting...</> : <><ShieldCheck size={16} /> Submit for verification</>}
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      )}

      <style>{`
        .verification-page { text-align: left; }
        .verification-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin: 20px 0; }
        .verification-field { display: flex; flex-direction: column; gap: 6px; }
        .verification-address { grid-column: 1 / -1; }
        @media (max-width: 640px) { .verification-form-grid { grid-template-columns: 1fr; } .verification-address { grid-column: auto; } }
      `}</style>
    </div>
  );
}
