window.__appConfig = window.__appConfig || {};

function resolveDefaultApiBaseUrl() {
  if (window.location.port === '4200') {
    return window.location.protocol + '//' + window.location.hostname + ':8080/api';
  }

  return '/api';
}

if (!window.__appConfig.apiBaseUrl) {
  window.__appConfig.apiBaseUrl = resolveDefaultApiBaseUrl();
}
