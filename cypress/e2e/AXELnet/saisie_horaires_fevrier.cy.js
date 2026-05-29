// saisie_horaires_fevrier.cy.js
// ─────────────────────────────────────────────────────────────────────────────
// Saisie des pointages – TOUS les enfants PSU – Février 2026
//
// Règles :
//   01 → 14 :
//     - prévisionnels auto
//     - vérifiés (expect)
//     - PAS saisis
//
//   15 → 28 :
//     - réel saisi pour tous
//     - prévisionnels saisis UNIQUEMENT pour regul
//
// Vérification limitée au 14 via dateMax
// ─────────────────────────────────────────────────────────────────────────────

const { cfg } = require('../../support/test_config');

const PERIODE  = '2/2026';
const DATE_MAX = '14/02/2026';

const HPA_FEV = [
  // 01-14 : réel uniquement
  { date: '2026-02-02', debut_reel: '08:00', fin_reelle: '18:00' },
  { date: '2026-02-03', debut_reel: '09:00', fin_reelle: '17:00' },
  { date: '2026-02-04', debut_reel: '08:00', fin_reelle: '17:30' },
  { date: '2026-02-05', debut_reel: '08:30', fin_reelle: '17:30' },
  { date: '2026-02-06', debut_reel: '09:00', fin_reelle: '19:00' },
  { date: '2026-02-07', debut_reel: '08:00', fin_reelle: '12:00' },
  { date: '2026-02-09', debut_reel: '07:55', fin_reelle: '18:06' },
  { date: '2026-02-10', debut_reel: '09:00', fin_reelle: '16:00' },
  { date: '2026-02-11', debut_reel: '08:00', fin_reelle: '17:00' },
  { date: '2026-02-12', debut_reel: '08:30', fin_reelle: '17:30' },
  { date: '2026-02-13', debut_reel: '08:00', fin_reelle: '18:06' },
  { date: '2026-02-14', debut_reel: '08:00', fin_reelle: '12:00' },
  // 15-28 : prévu + réel
  { date: '2026-02-16', debut_prevu: '08:00', fin_prevue: '18:00', debut_reel: '08:00', fin_reelle: '18:00' },
  { date: '2026-02-17', debut_prevu: '09:00', fin_prevue: '17:00', debut_reel: '09:00', fin_reelle: '17:00' },
  { date: '2026-02-18', debut_prevu: '08:30', fin_prevue: '17:30', debut_reel: '08:30', fin_reelle: '17:30' },
  { date: '2026-02-19', debut_prevu: '08:30', fin_prevue: '17:30', debut_reel: '08:30', fin_reelle: '17:30' },
  { date: '2026-02-20', debut_prevu: '09:00', fin_prevue: '16:00', debut_reel: '09:00', fin_reelle: '16:00' },
  { date: '2026-02-23', debut_prevu: '08:00', fin_prevue: '18:00', debut_reel: '07:55', fin_reelle: '18:06' },
  { date: '2026-02-24', debut_prevu: '09:00', fin_prevue: '18:00', debut_reel: '08:00', fin_reelle: '18:00' },
  { date: '2026-02-25', debut_prevu: '08:00', fin_prevue: '17:00', debut_reel: '08:30', fin_reelle: '17:30' },
  { date: '2026-02-26', debut_prevu: '08:30', fin_prevue: '17:30', debut_reel: '08:30', fin_reelle: '17:30' },
  { date: '2026-02-27', debut_prevu: '07:00', fin_prevue: '18:00', debut_reel: '08:00', fin_reelle: '18:06' },
];

const QUART_FEV = [
  { date: '2026-02-02', debut_reel: '09:00', fin_reelle: '11:00' },
  { date: '2026-02-02', debut_reel: '14:00', fin_reelle: '16:00' },
  { date: '2026-02-03', debut_reel: '08:45', fin_reelle: '11:45' },
  { date: '2026-02-04', debut_reel: '08:50', fin_reelle: '11:00' },
  { date: '2026-02-05', debut_reel: '13:45', fin_reelle: '18:45' },
  { date: '2026-02-06', debut_reel: '09:00', fin_reelle: '10:06' },
  { date: '2026-02-07', debut_reel: '08:45', fin_reelle: '11:46' },
  { date: '2026-02-09', debut_reel: '08:55', fin_reelle: '11:06' },
  { date: '2026-02-09', debut_reel: '14:00', fin_reelle: '16:05' },
  { date: '2026-02-10', debut_reel: '13:45', fin_reelle: '18:45' },
  { date: '2026-02-11', debut_reel: '08:45', fin_reelle: '11:00' },
  { date: '2026-02-12', debut_reel: '08:45', fin_reelle: '11:45' },
  { date: '2026-02-13', debut_reel: '14:00', fin_reelle: '15:06' },
  { date: '2026-02-14', debut_reel: '08:45', fin_reelle: '11:46' },
  // 15-28 : prévu + réel
  { date: '2026-02-16', debut_prevu: '08:45', fin_prevue: '11:45', debut_reel: '08:50', fin_reelle: '11:00' },
  { date: '2026-02-16', debut_prevu: '14:00', fin_prevue: '16:00', debut_reel: '14:00', fin_reelle: '16:00' },
  { date: '2026-02-17', debut_prevu: '08:45', fin_prevue: '11:45', debut_reel: '08:45', fin_reelle: '11:45' },
  { date: '2026-02-18', debut_prevu: '13:45', fin_prevue: '18:45', debut_reel: '08:45', fin_reelle: '11:45' },
  { date: '2026-02-19', debut_prevu: '13:45', fin_prevue: '18:45', debut_reel: '13:45', fin_reelle: '18:45' },
  { date: '2026-02-21', debut_prevu: '08:45', fin_prevue: '11:45', debut_reel: '08:45', fin_reelle: '11:46' },
  { date: '2026-02-23', debut_prevu: '09:00', fin_prevue: '11:00', debut_reel: '08:55', fin_reelle: '11:06' },
  { date: '2026-02-23', debut_prevu: '14:00', fin_prevue: '16:00', debut_reel: '14:00', fin_reelle: '16:06' },
  { date: '2026-02-24', debut_prevu: '13:45', fin_prevue: '18:45', debut_reel: '13:45', fin_reelle: '18:46' },
  { date: '2026-02-25', debut_prevu: '08:45', fin_prevue: '11:45', debut_reel: '08:45', fin_reelle: '11:46' },
  { date: '2026-02-26', debut_prevu: '13:45', fin_prevue: '18:45', debut_reel: '13:45', fin_reelle: '18:46' },
  { date: '2026-02-28', debut_prevu: '13:45', fin_prevue: '18:45', debut_reel: '13:45', fin_reelle: '18:46' },
];

const POINTAGES = {
  occaHpa:     HPA_FEV,
  occaQuarta:  QUART_FEV,
  regulHpa:    HPA_FEV,
  regulQuarta: QUART_FEV,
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
      activite: cfg.psu.activites[enfant.activite].id,
      isRegul: profilKey.startsWith('regul'),
      typeHoraire: profilKey.toLowerCase().includes('quarta') ? 'quarta' : 'hpa',      
      pointages: POINTAGES[profilKey],
    }))
  );

  describe('PSU – Saisie pointages – Tous profils – Février 2026', () => {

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
    it(enfant.label, () => {
      cy.ouvrirHorairesMensuels(enfant.id, PERIODE, enfant.activite, { isRegul: enfant.isRegul });
      cy.verifierPrevisionnels(
        HORAIRES_CONTRAT[enfant.typeHoraire],
        enfant.isRegul,
        DATE_MAX
      );      
      cy.saisirPointagesMensuels(enfant.pointages, { isRegul: enfant.isRegul });
    });
  });

});