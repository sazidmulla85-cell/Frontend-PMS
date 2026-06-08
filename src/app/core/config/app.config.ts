export interface CoreAppConfig {
  apiBaseUrl: string;
}

declare global {
  interface Window {
    __appConfig?: Partial<CoreAppConfig>;
  }
}

function resolveApiBaseUrl(): string {
  const runtimeValue = window.__appConfig?.apiBaseUrl?.trim();

  if (runtimeValue) {
    return runtimeValue;
  }

  if (window.location.port === '4200') {
    return `${window.location.protocol}//${window.location.hostname}:8080/api`;
  }

  return '/api';
}

export const APP_CONFIG: CoreAppConfig = {
  apiBaseUrl: resolveApiBaseUrl()
};
