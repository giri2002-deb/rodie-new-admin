import React, { useEffect, useState } from 'react';
import { Loader2, Package, Phone, Truck, User as UserIcon } from 'lucide-react';
import Modal from './Modal';
import { authApi } from '../api/authApi';
import { userApi } from '../api/userApi';
import { User } from '../types';
import { buildAuthenticatedUser } from '../utils/googleAuth';

export interface PendingGoogleUser {
  token: string;
  userId?: number | string;
  email: string;
  name: string;
  mobile: string;
  photoURL?: string;
  roleId: 1 | 2;
  requiresRoleSelection: boolean;
  existingRoleId?: number;
}

interface GoogleProfileModalProps {
  isOpen: boolean;
  pendingUser: PendingGoogleUser | null;
  onClose: () => void;
  onSuccess: (user: User, redirectPath: string) => void;
}

export default function GoogleProfileModal({
  isOpen,
  pendingUser,
  onClose,
  onSuccess
}: GoogleProfileModalProps) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [roleId, setRoleId] = useState<1 | 2>(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && pendingUser) {
      setName(pendingUser.name || '');
      setMobile(pendingUser.mobile || '');
      setRoleId(pendingUser.roleId || 1);
      setError('');
      setSubmitting(false);
    }
  }, [isOpen, pendingUser]);

  const trimmedName = name.trim();
  const isMobileValid = /^\d{10}$/.test(mobile);
  const canSubmit = Boolean(trimmedName) && isMobileValid && !submitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingUser) return;

    if (!trimmedName) {
      setError('Please enter your full name.');
      return;
    }
    if (!isMobileValid) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      localStorage.setItem('roadie_token', pendingUser.token);

      let roleResponse: any = null;
      if (pendingUser.requiresRoleSelection || pendingUser.existingRoleId !== roleId) {
        try {
          roleResponse = await authApi.selectRole(roleId);
          const updatedToken = roleResponse?.token || roleResponse?.accessToken;
          if (updatedToken) {
            localStorage.setItem('roadie_token', updatedToken);
          }
        } catch (roleErr: any) {
          if (pendingUser.requiresRoleSelection) {
            throw roleErr;
          }
          // Existing user switching role during Google signup confirmation
          if (roleId === 2) {
            await userApi.registerAsTraveler();
          } else {
            await userApi.registerAsSender();
          }
        }
      }

      let resolvedUserId = roleResponse?.user_id ?? roleResponse?.id ?? pendingUser.userId;
      let currentDetails: any = null;
      if (!resolvedUserId) {
        currentDetails = await authApi.getCurrentUser();
        resolvedUserId = currentDetails?.id ?? currentDetails?.user_id;
      }

      if (resolvedUserId) {
        await userApi.updateDetails({
          userId: resolvedUserId,
          displayName: trimmedName,
          mobile,
          ...(pendingUser.email ? { email: pendingUser.email } : {}),
          ...(pendingUser.photoURL ? { photoURL: pendingUser.photoURL } : {})
        });
      }

      const refreshed = await authApi.getCurrentUser().catch(() => currentDetails);
      const selectedRoleName = roleId === 2 ? 'TRAVELER' : 'SENDER';
      const user = buildAuthenticatedUser(
        {
          ...pendingUser,
          ...roleResponse,
          ...refreshed,
          id: resolvedUserId ?? refreshed?.id ?? pendingUser.userId,
          displayName: trimmedName,
          name: trimmedName,
          mobile,
          roleId,
          roles: [
            selectedRoleName,
            ...((Array.isArray(refreshed?.roles) ? refreshed.roles : []) as string[]).filter(
              (r) => String(r).replace(/^ROLE_/i, '').toUpperCase() !== selectedRoleName
            )
          ]
        },
        pendingUser
      );

      onSuccess(user, roleId === 2 ? '/traveler' : '/dashboard');
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          'Could not save your Google profile details. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={() => !submitting && onClose()} title="Complete Your Profile">
      <form onSubmit={handleSubmit} className="google-profile-form">
        {pendingUser?.email && (
          <p className="text-muted" style={{ marginTop: 0, marginBottom: '16px' }}>
            Signed in with Google as <strong>{pendingUser.email}</strong>
          </p>
        )}

        <div className="form-group">
          <label className="form-label form-label-required" htmlFor="google-profile-name">
            Full Name
          </label>
          <div className="input-with-icon">
            <UserIcon className="input-icon-left" size={18} />
            <input
              id="google-profile-name"
              type="text"
              className="form-control padded-left"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={submitting}
              autoFocus
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label form-label-required" htmlFor="google-profile-mobile">
            Mobile Number
          </label>
          <div className="input-with-icon">
            <Phone className="input-icon-left" size={18} />
            <input
              id="google-profile-mobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              className="form-control padded-left"
              placeholder="Enter 10-digit mobile number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
              disabled={submitting}
            />
          </div>
          {mobile.length > 0 && !isMobileValid && (
            <span className="form-error">Mobile number must be exactly 10 digits.</span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label form-label-required">Choose Account Type</label>
          <div className="google-role-grid">
            <button
              type="button"
              className={`google-role-option ${roleId === 1 ? 'selected' : ''}`}
              onClick={() => setRoleId(1)}
              disabled={submitting}
            >
              <Package size={20} />
              <span className="google-role-title">Sender</span>
              <span className="google-role-desc">Send packages</span>
            </button>
            <button
              type="button"
              className={`google-role-option ${roleId === 2 ? 'selected' : ''}`}
              onClick={() => setRoleId(2)}
              disabled={submitting}
            >
              <Truck size={20} />
              <span className="google-role-title">Traveler</span>
              <span className="google-role-desc">Deliver packages</span>
            </button>
          </div>
        </div>

        {error && (
          <span className="form-error" style={{ marginBottom: '12px' }}>
            {error}
          </span>
        )}

        <button type="submit" className="btn btn-primary btn-block" disabled={!canSubmit}>
          {submitting ? (
            <>
              <Loader2 className="animate-spin" size={16} /> Saving...
            </>
          ) : (
            'Save & Continue'
          )}
        </button>
      </form>

      <style>{`
        .google-profile-form .input-with-icon {
          position: relative;
        }
        .google-profile-form .input-icon-left {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-secondary);
          pointer-events: none;
        }
        .google-profile-form .form-control.padded-left {
          padding-left: 42px;
        }
        .google-role-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .google-role-option {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          padding: 14px 12px;
          border-radius: var(--radius-sm);
          border: 1.5px solid var(--color-border);
          background-color: var(--color-input);
          color: var(--color-text);
          cursor: pointer;
          transition: var(--transition);
        }
        .google-role-option:hover:not(:disabled) {
          border-color: var(--color-primary);
        }
        .google-role-option.selected {
          border-color: var(--color-primary);
          background-color: var(--color-primary-light);
          color: var(--color-primary);
        }
        .google-role-title {
          font-size: 14px;
          font-weight: 700;
        }
        .google-role-desc {
          font-size: 12px;
          color: var(--color-text-secondary);
        }
      `}</style>
    </Modal>
  );
}
