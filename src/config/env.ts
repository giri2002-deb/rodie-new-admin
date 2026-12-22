const rawMetaEnv = ((import.meta as unknown as { env?: Record<string, string | boolean | undefined> }).env ?? {});

const stripTrailingSlash = (value: string): string => value.trim().replace(/\/+$/, '');

const readEnv = (key: string): string => {
  const value = rawMetaEnv[key];
  return typeof value === 'string' ? value.trim() : '';
};

const isProd = Boolean(rawMetaEnv.PROD);
const isDev = Boolean(rawMetaEnv.DEV);

const rawApiBaseUrl = stripTrailingSlash(readEnv('VITE_API_BASE_URL'));
if (!rawApiBaseUrl) {
  throw new Error(
    'Missing required environment variable: VITE_API_BASE_URL. Set it in .env or your hosting provider settings.'
  );
}

if (isProd && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(rawApiBaseUrl)) {
  throw new Error(
    'Invalid production configuration: VITE_API_BASE_URL must not point to localhost or 127.0.0.1 in production.'
  );
}

const rawFrontendUrl = stripTrailingSlash(readEnv('VITE_FRONTEND_URL'));
if (isProd && !rawFrontendUrl) {
  throw new Error(
    'Missing required environment variable: VITE_FRONTEND_URL. Set it in your production hosting environment.'
  );
}

const apiEndpointBaseUrl =
  rawApiBaseUrl === '/api' || rawApiBaseUrl.endsWith('/api')
    ? rawApiBaseUrl
    : `${rawApiBaseUrl}/api`;

const apiOriginUrl =
  rawApiBaseUrl === '/api'
    ? ''
    : rawApiBaseUrl.endsWith('/api')
      ? rawApiBaseUrl.slice(0, -4)
      : rawApiBaseUrl;

export const ENV = {
  apiBaseUrl: apiOriginUrl || rawApiBaseUrl,
  apiEndpointBaseUrl,
  frontendUrl: rawFrontendUrl || (typeof window !== 'undefined' ? window.location.origin : ''),
  googleClientId: readEnv('VITE_GOOGLE_CLIENT_ID'),
  isDev,
  isProd,
} as const;

export const buildApiUrl = (path: string): string => {
  if (!path) return ENV.apiEndpointBaseUrl;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${ENV.apiEndpointBaseUrl}${normalizedPath}`;
};

export const resolveResourceUrl = (urlOrPath?: string | null): string => {
  if (!urlOrPath) return '';
  const trimmed = urlOrPath.trim();
  if (!trimmed) return '';
  if (/^(https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return apiOriginUrl ? `${apiOriginUrl}${normalizedPath}` : normalizedPath;
};
