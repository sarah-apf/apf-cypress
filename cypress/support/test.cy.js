
// init_contrats_fevrier_psu.cy.js
// ─────────────────────────────────────────────────────────────────────────────
// Script d'initialisation – Ajout des lignes de contrat février 2026
// À exécuter UNE SEULE FOIS par environnement, APRÈS init_familles_psu.cy.js.
//
// Pour chaque enfant PSU (toutes familles + GA) :
//   1. Ouvre la fiche admission
//   2. Met à jour la ligne janvier existante : 01/01/2026 → 31/01/2026
//   3. Ajoute une ligne OCCA  : 01/02/2026 → 14/02/2026
//   4. Ajoute une ligne REGUL : 15/02/2026 → 28/02/2026
//   5. Ajoute les habitudes horaires pour la période REGUL 15/02-28/02
//      (mêmes habitudes que janvier selon le type d'activité)
//
// ⚠️  Les enfants OCCA n'avaient pas d'habitudes en janvier.
//     En février partie REGUL, ils en ont : on les saisit ici.
// ─────────────────────────────────────────────────────────────────────────────

const { cfg, ENV } = require('../../support/test_config');

