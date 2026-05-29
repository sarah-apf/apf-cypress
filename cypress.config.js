const fs   = require('fs');
const path = require('path');

// ── Résolution de baseUrl selon ENV ─────────────────────────────────────────
// ENV est lu UNIQUEMENT depuis test_config.js (const ENV = '...' en haut du fichier).
// cypress.env.json ne doit PAS contenir de clé ENV.
const BASE_URLS = {
  recette3: 'https://miroir3-axelnet.portail-familles.com',
  miroir5:  'https://miroir5-axelnet.portail-familles.com',
  beziers3: 'https://miroir3-axelnet.portail-familles.com',
};

function resolveBaseUrl() {
  // Lire directement la ligne `const ENV = '...'` dans test_config.js
  try {
    const configContent = fs.readFileSync(
      path.resolve('cypress/support/test_config.js'), 'utf8'
    );
    const match = configContent.match(/^const ENV\s*=\s*['"](\w+)['"]/m);
    if (match && BASE_URLS[match[1]]) return BASE_URLS[match[1]];
  } catch {}
  return BASE_URLS.recette3;
}

module.exports = {
  e2e: {
    video: false,
    screenshotOnRunFailure: false,
    experimentalStudio: true,
    projectId: "e24n4v",
    viewportWidth: 1280,
    viewportHeight: 720,
    defaultCommandTimeout: 15000,
    pageLoadTimeout: 60000,
    responseTimeout: 30000,
    baseUrl: resolveBaseUrl(),
    chromeWebSecurity: false,
    setupNodeEvents(on, config) {
      on('task', {

        readdir(dirPath) {
          return fs.readdirSync(dirPath);
        },

        appendJsonRecord({ filepath, record }) {
          const fullPath = path.resolve(filepath);
          let data = { date: new Date().toISOString(), records: [] };
          if (fs.existsSync(fullPath)) {
            try { data = JSON.parse(fs.readFileSync(fullPath, 'utf8')); } catch {}
          }
          data.records.push(record);
          fs.mkdirSync(path.dirname(fullPath), { recursive: true });
          fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), 'utf8');
          return null;
        },

      });
      return config;
    },
  },
};
