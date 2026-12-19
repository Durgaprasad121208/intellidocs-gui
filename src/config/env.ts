/**
 * Single source of truth for environment-driven configuration.
 */
const DEFAULT_BACKEND_BASE_URL = 'https://api.enggis.com/api/intellidocs';

export const getBackendBaseUrl = (): string => {
  const configured =
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_BACKEND_API_URL ||
    DEFAULT_BACKEND_BASE_URL;
  return configured.trim().replace(/\/+$/, '');
};

export const BACKEND_BASE_URL = getBackendBaseUrl();
