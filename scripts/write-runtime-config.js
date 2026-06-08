const fs = require('fs');
const path = require('path');

const apiBaseUrl =
  process.env.PMS_FRONTEND_API_BASE_URL ||
  process.env.FRONTEND_API_BASE_URL ||
  process.env.VITE_API_BASE_URL ||
  '/api';
const outputPath = path.join(__dirname, '..', 'public', 'runtime-config.js');

fs.writeFileSync(
  outputPath,
  `window.__appConfig = {
  apiBaseUrl: ${JSON.stringify(apiBaseUrl)}
};
`,
  'utf8'
);

console.log(`Wrote runtime config with apiBaseUrl=${apiBaseUrl}`);
