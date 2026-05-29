// saisie_horaires.cy.js
// ─────────────────────────────────────────────────────────────────────────────
// Saisie des pointages – TOUS les enfants PSU – Janvier 2026
// (familles F1/F2/F3/F4 + 8 enfants Garde Alternée)
//
// Étape AVANT le calcul factures PSU.
//
// Architecture :
//   4 profils × 3 enfants chacun = 12 enfants au total
//   Chaque profil partage un seul jeu de pointages.
//   Les enfants et activités sont lus depuis cfg (test_config.js).
//
//   Profil occaHpa    → OCCA_HPA    → act 2564 (crèche continue)
//   Profil occaQuarta → OCCA_QUART  → act 2565 (crèche coupée)
//   Profil regulHpa   → REGUL_HPA   → act 2564 (crèche continue)
//   Profil regulQuarta→ REGUL_QUART → act 2565 (crèche coupée)
//
// Conventions :
//   { date, debut_reel, fin_reelle }              → créneau réel
//   { date, debut_prevu, fin_prevue, ... }         → prévisionnel + réel
//   { date, absence_deduc: true }                  → absence déductible (motif D)
//   Deux objets même date                          → deux plages (ADD_N dans la commande)
//
// Dépendances :
//   support/test_config.js           → cfg.psu.enfants + cfg.psu.activites
//   support/commands_psu_saisie.js   → cy.ouvrirHorairesMensuels, cy.saisirPointagesMensuels
// ─────────────────────────────────────────────────────────────────────────────

const { cfg } = require('../../support/test_config');

const PERIODE = '1/2026'; // Janvier 2026

// =============================================================================
//  JEUX DE POINTAGES – 1 par profil
// =============================================================================

// ── OCCA HPA – crèche continue 07h-19h – prévisionnel + réel ────────────────
const OCCA_HPA = [
  { date: '2026-01-05', debut_reel: '08:00', fin_reelle: '18:00' },
  { date: '2026-01-06', debut_prevu: '08:00', fin_prevue: '18:00', debut_reel: '08:00', fin_reelle: '18:00' },
  { date: '2026-01-07', debut_prevu: '08:30', fin_prevue: '18:00', debut_reel: '08:00', fin_reelle: '18:00' },
  { date: '2026-01-08', debut_prevu: '08:00', fin_prevue: '18:00', debut_reel: '08:00', fin_reelle: '17:00' },
  { date: '2026-01-09', debut_reel: '08:00', fin_reelle: '18:06' },
  { date: '2026-01-12', debut_prevu: '08:00', fin_prevue: '18:00', debut_reel: '07:54', fin_reelle: '18:05' },
  { date: '2026-01-13', debut_prevu: '07:00', fin_prevue: '19:00', debut_reel: '10:00', fin_reelle: '12:00' },
  { date: '2026-01-14', debut_prevu: '10:00', fin_prevue: '12:00', debut_reel: '07:00', fin_reelle: '19:00' },
  { date: '2026-01-15', debut_prevu: '08:00', fin_prevue: '17:00', debut_reel: '09:00', fin_reelle: '18:00' },
];

// ── OCCA QUART – crèche coupée 08h15-11h45 / 13h45-18h45 – prévisionnel + réel
const OCCA_QUART = [
  { date: '2026-01-01', debut_reel: '08:45', fin_reelle: '11:45' },
  { date: '2026-01-02', debut_prevu: '08:45', fin_prevue: '11:45', debut_reel: '08:45', fin_reelle: '11:45' },
  { date: '2026-01-03', debut_prevu: '09:00', fin_prevue: '11:00', debut_reel: '08:50', fin_reelle: '11:00' },
  { date: '2026-01-04', debut_prevu: '08:45', fin_prevue: '11:45', debut_reel: '08:45', fin_reelle: '11:00' },
  { date: '2026-01-05', debut_reel: '08:45', fin_reelle: '11:46' },
  { date: '2026-01-06', debut_prevu: '09:00', fin_prevue: '10:00', debut_reel: '09:00', fin_reelle: '10:06' },
  { date: '2026-01-07', debut_reel: '13:45', fin_reelle: '18:45' },
  { date: '2026-01-08', debut_prevu: '13:45', fin_prevue: '18:45', debut_reel: '13:45', fin_reelle: '18:45' },
  { date: '2026-01-09', debut_prevu: '14:00', fin_prevue: '16:00', debut_reel: '13:50', fin_reelle: '16:00' },
  { date: '2026-01-10', debut_prevu: '13:45', fin_prevue: '18:45', debut_reel: '13:45', fin_reelle: '18:00' },
  { date: '2026-01-11', debut_reel: '13:45', fin_reelle: '18:46' },
  { date: '2026-01-12', debut_prevu: '14:00', fin_prevue: '15:00', debut_reel: '14:00', fin_reelle: '15:06' },
  { date: '2026-01-13', debut_prevu: '13:45', fin_prevue: '18:45', debut_reel: '08:45', fin_reelle: '11:45' },
  { date: '2026-01-14', debut_prevu: '08:45', fin_prevue: '11:00', debut_reel: '09:30', fin_reelle: '11:45' },
  { date: '2026-01-15', debut_prevu: '09:00', fin_prevue: '11:00', debut_reel: '08:56', fin_reelle: '10:50' },
  { date: '2026-01-16', debut_prevu: '09:00', fin_prevue: '11:00', debut_reel: '08:55', fin_reelle: '11:05' },
];

// ── REGUL HPA – crèche continue 07h-19h – réel uniquement ───────────────────
const REGUL_HPA = [
  { date: '2026-01-01', debut_reel: '08:00', fin_reelle: '18:00' },
  { date: '2026-01-02', debut_reel: '08:00', fin_reelle: '18:00' },
  { date: '2026-01-03', debut_reel: '08:00', fin_reelle: '18:06' },
  { date: '2026-01-05', debut_reel: '09:00', fin_reelle: '19:00' },
  { date: '2026-01-07', debut_reel: '08:00', fin_reelle: '17:30' },
  { date: '2026-01-08', debut_reel: '08:00', fin_reelle: '17:00' },
  { date: '2026-01-09', debut_reel: '07:55', fin_reelle: '18:05' },
  { date: '2026-01-12', debut_reel: '07:55', fin_reelle: '18:05' },
  { date: '2026-01-14', debut_reel: '08:30', fin_reelle: '17:30' },
];

// ── REGUL QUART – crèche coupée 08h15-11h45 / 13h45-18h45 – réel uniquement ─
// Deux objets même date = deux plages (saisirPointagesMensuels gère ADD_N)
const REGUL_QUART = [
  { date: '2026-01-01', debut_reel: '08:45', fin_reelle: '11:45' },
  { date: '2026-01-05', debut_reel: '08:50', fin_reelle: '11:00' },
  { date: '2026-01-05', debut_reel: '13:50', fin_reelle: '16:00' },
  { date: '2026-01-07', debut_reel: '08:45', fin_reelle: '11:45' },
  { date: '2026-01-08', debut_reel: '13:45', fin_reelle: '18:45' },
  { date: '2026-01-12', debut_reel: '09:00', fin_reelle: '11:06' },
  { date: '2026-01-12', debut_reel: '14:00', fin_reelle: '16:06' },
  { date: '2026-01-13', debut_reel: '08:45', fin_reelle: '11:46' },
  { date: '2026-01-14', debut_reel: '08:45', fin_reelle: '11:00' },
  { date: '2026-01-15', debut_reel: '13:45', fin_reelle: '18:00' },
  { date: '2026-01-16', debut_reel: '13:45', fin_reelle: '18:45' },
  { date: '2026-01-21', debut_reel: '08:45', fin_reelle: '11:46' },
  { date: '2026-01-23', debut_reel: '13:45', fin_reelle: '18:46' },
  { date: '2026-01-29', debut_reel: '13:45', fin_reelle: '18:46' },
];

const POINTAGES = {
  occaHpa:     OCCA_HPA,
  occaQuarta:  OCCA_QUART,
  regulHpa:    REGUL_HPA,
  regulQuarta: REGUL_QUART,
};

const HORAIRES_CONTRAT = {
  hpa: {
    'Lun': [{ debut: '08:00', fin: '18:00' }],
    'Mer': [{ debut: '08:30', fin: '17:30' }],
    'Jeu': [{ debut: '08:30', fin: '17:30' }],
  },
  quarta: {
    'Lun': [{ debut: '09:00', fin: '11:00' }, { debut: '14:00', fin: '16:00' }],
    'Mer': [{ debut: '08:45', fin: '11:45' }],
    'Jeu': [{ debut: '13:45', fin: '18:45' }],
  },
};

const ENFANTS = Object.entries(cfg.psu.enfants)
  .flatMap(([profilKey, liste]) =>

    liste.map(enfant => ({

      id: enfant.id,

      label: enfant.label,

      profil: profilKey,

      isRegul: profilKey.startsWith('regul'),

      isOcca: profilKey.startsWith('occa'),

      typeHoraire:
        profilKey.toLowerCase().includes('quart')
          ? 'quarta'
          : 'hpa',

      activite:
        cfg.psu.activites[enfant.activite].id,

      pointages:
        POINTAGES[profilKey],
    }))
  );

describe(
  'PSU – Saisie pointages – Janvier 2026',
  () => {

    beforeEach(() => {

      cy.loginAXEL();

      cy.window().then(win => {

        win.f_naviguer(
          'usecase.php?APP=0&MOD=f_frequentations.horaires_mensuels',
          'Horaires mensuels',
          true
        );

      });

      cy.wait(1500);

    });

    ENFANTS.forEach(enfant => {
          if (enfant.isRegul) {
      it(
        `${enfant.label} (${enfant.profil})`,
        () => {

          cy.log(`Enfant : ${enfant.id}`);

          cy.ouvrirHorairesMensuels(
            enfant.id,
            PERIODE,
            enfant.activite,
            {
              isRegul: enfant.isRegul,
              typeHoraire: enfant.typeHoraire,
            }
          );


            cy.verifierPrevisionnels(
              HORAIRES_CONTRAT[enfant.typeHoraire],
              true
            );
          

          cy.saisirPointagesMensuels(enfant.pointages, { isRegul: enfant.isRegul });
        }
      );
};
    });
  
  }
);