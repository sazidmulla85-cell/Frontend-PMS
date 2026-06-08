#!/bin/sh
set -eu

cat <<EOF >/usr/share/nginx/html/runtime-config.js
window.__appConfig = {
  apiBaseUrl: "${PMS_FRONTEND_API_BASE_URL:-/api}"
};
EOF
