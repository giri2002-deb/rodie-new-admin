import { User } from '../types';
import { ENV } from '../config/env';

const GOOGLE_SCRIPT_ID = 'google-identity-script';
const GOOGLE_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

let scriptLoadPromise: Promise<void> | null = null;

export const getGoogleClientId = (): string => {
  return ENV.googleClientId;
};

export const loadGoogleIdentityScript = (): Promise<void> => {
  if ((window as any).google?.accounts?.oauth2) {
    return Promise.resolve();
  }
  if (scriptLoadPromise) {
    return scriptLoadPromise;
  }

  scriptLoadPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(GOOGLE_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      if ((window as any).google?.accounts?.oauth2) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => {
          scriptLoadPromise = null;
          reject(new Error('Failed to load Google Sign-In script.'));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.id = GOOGLE_SCRIPT_ID;
    script.src = GOOGLE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptLoadPromise = null;
      reject(new Error('Failed to load Google Sign-In script.'));
    };
    document.head.appendChild(script);
  });

  return scriptLoadPromise;
};

export const requestGoogleAccessToken = async (): Promise<string> => {
  const clientId = getGoogleClientId();
  if (!clientId) {
    throw new Error('Google sign-in is not configured. Set VITE_GOOGLE_CLIENT_ID.');
  }

  await loadGoogleIdentityScript();

  const oauth2 = (window as any).google?.accounts?.oauth2;
  if (!oauth2?.initTokenClient) {
    throw new Error('Google sign-in is still loading. Please try again.');
  }

  return new Promise<string>((resolve, reject) => {
    const tokenClient = oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      callback: (response: any) => {
        if (response?.access_token) {
          resolve(response.access_token);
        } else if (response?.error) {
          reject(new Error(`Google sign-in failed: ${response.error}`));
        } else {
          reject(new Error('Google sign-in did not return an access token.'));
        }
      },
      error_callback: (err: any) => {
        if (err?.type === 'popup_closed') {
          reject(new Error('Google sign-in was cancelled.'));
        } else if (err?.type === 'popup_failed_to_open') {
          reject(new Error('Google popup was blocked. Please allow popups and try again.'));
        } else {
          reject(new Error(err?.message || 'Google sign-in could not be opened.'));
        }
      }
    });

    tokenClient.requestAccessToken({ prompt: 'select_account' });
  });
};

export const fetchGoogleUserInfo = async (
  accessToken: string
): Promise<{ name?: string; email?: string; picture?: string } | null> => {
  try {
    const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      name: data?.name,
      email: data?.email,
      picture: data?.picture
    };
  } catch {
    return null;
  }
};

export const getRoleNameFromId = (roleId: unknown): string | undefined => {
  const id = Number(roleId);
  if (id === 4) return 'SUPER_ADMIN';
  if (id === 3) return 'ADMIN';
  if (id === 2) return 'TRAVELER';
  if (id === 1) return 'SENDER';
  return undefined;
};

export const buildAuthenticatedUser = (res: any, fallback?: any): User => {
  const rawRoleId = res?.role_id ?? res?.roleId ?? fallback?.role_id ?? fallback?.roleId;
  const parsedRoleId = Number(rawRoleId);
  const roleId = Number.isInteger(parsedRoleId) && parsedRoleId >= 1 && parsedRoleId <= 4
    ? parsedRoleId
    : undefined;

  const roleFromId = getRoleNameFromId(roleId);
  const rawRoles: string[] = Array.isArray(res?.roles)
    ? res.roles
    : Array.isArray(fallback?.roles)
      ? fallback.roles
      : [];

  const normalizedRoles = rawRoles.map((r) => String(r).replace(/^ROLE_/i, '').toUpperCase());
  const roles = roleFromId
    ? [roleFromId, ...normalizedRoles.filter((r) => r !== roleFromId)]
    : normalizedRoles.length
      ? normalizedRoles
      : res?.role
        ? [String(res.role).replace(/^ROLE_/i, '').toUpperCase()]
        : ['SENDER'];

  const displayName =
    res?.displayName ??
    res?.name ??
    fallback?.displayName ??
    fallback?.name ??
    res?.username ??
    res?.email ??
    'Google User';

  return {
    id: res?.user_id ?? res?.id ?? fallback?.user_id ?? fallback?.id ?? '',
    username: res?.username ?? fallback?.username ?? res?.email ?? fallback?.email ?? 'google-user',
    email: res?.email ?? fallback?.email ?? '',
    displayName,
    name: displayName,
    mobile: res?.mobile ?? fallback?.mobile ?? '',
    base_location: res?.base_location ?? fallback?.base_location,
    photoURL: res?.photoURL ?? fallback?.photoURL,
    roles,
    roleId: roleId ?? (roles.includes('SUPER_ADMIN') ? 4 : roles.includes('ADMIN') ? 3 : roles.includes('TRAVELER') ? 2 : 1)
  };
};

export const getPostAuthRoute = (user: User): string => {
  const roleId = Number(user.roleId);
  const hasRoleId = Number.isInteger(roleId) && roleId >= 1 && roleId <= 4;
  if (hasRoleId ? roleId === 4 : user.roles.includes('SUPER_ADMIN')) return '/super-admin';
  if (hasRoleId ? roleId === 3 : user.roles.includes('ADMIN')) return '/admin';
  if (hasRoleId ? roleId === 2 : user.roles.includes('TRAVELER')) return '/traveler';
  return '/dashboard';
};

export interface GoogleUserDraft {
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

export const buildGoogleUserDraft = (
  response: any,
  details: any,
  googleInfo: { name?: string; email?: string; picture?: string } | null,
  defaultRoleId: 1 | 2 = 1
): GoogleUserDraft => {
  const token = response?.token || response?.accessToken;
  const rawRoleId = Number(response?.role_id ?? response?.roleId ?? details?.role_id ?? details?.roleId);
  const hasExistingRole = rawRoleId === 1 || rawRoleId === 2;
  const rawMobile = String(response?.mobile ?? details?.mobile ?? '').replace(/\D/g, '').slice(0, 10);

  return {
    token,
    userId: response?.user_id ?? response?.id ?? details?.id ?? details?.user_id,
    email: response?.email ?? details?.email ?? googleInfo?.email ?? '',
    name: response?.displayName ?? response?.name ?? details?.displayName ?? details?.name ?? googleInfo?.name ?? '',
    mobile: rawMobile,
    photoURL: response?.photoURL ?? details?.photoURL ?? googleInfo?.picture ?? '',
    roleId: hasExistingRole ? (rawRoleId as 1 | 2) : defaultRoleId,
    requiresRoleSelection: Boolean(response?.requiresRoleSelection),
    existingRoleId: hasExistingRole ? rawRoleId : undefined
  };
};
