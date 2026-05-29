// init_familles_psu.cy.js
// ─────────────────────────────────────────────────────────────────────────────
// Script d'initialisation – Création des familles PSU sur un nouvel environnement
// À exécuter UNE SEULE FOIS par environnement.
//
// Après exécution : reporter les IDs affichés dans les logs Cypress
// directement dans test_config.js (sections psu.familles, psu.gardeAlternee,
// psu.enfants).
// ─────────────────────────────────────────────────────────────────────────────
const { cfg, ENV } = require('../../support/test_config');

// =============================================================================
//  LISTE STATIQUE DES FAMILLES À CRÉER
//
//  Règle enfant :
//    SIMPLE  → creerEnfant: true  (1 enfant par famille)
//    GA_A    → creerEnfant: true  (1 enfant pour la paire)
//    GA_B    → creerEnfant: false (pas d'enfant, partagé avec famille A)
// =============================================================================
const FAMILLES_A_CREER = [
  // ── Sans garde alternée ─────────────────────────────────────────────────
  { nom: 'OCCA-HEUREPLEINE',        prenom: 'Famille simple une',     role: 'SIMPLE', _familleKey: 'F1', _gaKey: null,  _slot: null, _info: 'psu.familles.F1',  typeActivite: 'hpa' },
  { nom: 'OCCA-QUARTDHEURE',        prenom: 'Famille simple deux',     role: 'SIMPLE', _familleKey: 'F2', _gaKey: null,  _slot: null, _info: 'psu.familles.F2',  typeActivite: 'quarta'  },
  { nom: 'REGUL-HEUREPLEINE',       prenom: 'Famille simple trois',     role: 'SIMPLE', _familleKey: 'F3', _gaKey: null,  _slot: null, _info: 'psu.familles.F3',  typeActivite: 'hpa'  },
  { nom: 'REGULQUARTHEURE',         prenom: 'Famille simple quatre',     role: 'SIMPLE', _familleKey: 'F4', _gaKey: null,  _slot: null, _info: 'psu.familles.F4',  typeActivite: 'quarta'  },
  // ── GA – OCCA POURCENT HPA ───────────────────────────────────────────────
  { nom: 'OCCA-GA-POURCENT-HPA',    prenom: 'HPA UN',    role: 'GA_A',   _familleKey: null, _gaKey: 'occaPourcentHpa',     _slot: 0,    _info: 'psu.gardeAlternee.occaPourcentHpa.ids[0]',  typeActivite: 'hpa'  },
  { nom: 'OCCA-GA-POURCENT-HPB',    prenom: 'HPB UN',    role: 'GA_B',   _familleKey: null, _gaKey: 'occaPourcentHpa',     _slot: 1,    _info: 'psu.gardeAlternee.occaPourcentHpa.ids[1]',  typeActivite: 'hpa'  },
  // ── GA – OCCA POURCENT QUARTA ────────────────────────────────────────────
  { nom: 'OCCA-GA-POURCENT-QUARTA', prenom: 'QUARTA deux', role: 'GA_A',   _familleKey: null, _gaKey: 'occaPourcentQuarta',  _slot: 0,    _info: 'psu.gardeAlternee.occaPourcentQuarta.ids[0]',  typeActivite: 'quarta'  },
  { nom: 'OCCA-GA-POURCENT-QUARTB', prenom: 'QUARTB deux', role: 'GA_B',   _familleKey: null, _gaKey: 'occaPourcentQuarta',  _slot: 1,    _info: 'psu.gardeAlternee.occaPourcentQuarta.ids[1]',  typeActivite: 'quarta'  },
  // ── GA – REGUL POURCENT HPA ──────────────────────────────────────────────
  { nom: 'REGUL-GA-POURCENT-HPA',   prenom: 'HPA TROIS',    role: 'GA_A',   _familleKey: null, _gaKey: 'regulPourcentHpa',    _slot: 0,    _info: 'psu.gardeAlternee.regulPourcentHpa.ids[0]',  typeActivite: 'hpa'  },
  { nom: 'REGUL-GA-POURCENT-HPB',   prenom: 'HPB TROIS',    role: 'GA_B',   _familleKey: null, _gaKey: 'regulPourcentHpa',    _slot: 1,    _info: 'psu.gardeAlternee.regulPourcentHpa.ids[1]',  typeActivite: 'hpa'  },
  // ── GA – REGUL POURCENT QUARTA ───────────────────────────────────────────
  { nom: 'REGUL-GA-POURCENT-QUARTA',prenom: 'QUARTA QUATRE', role: 'GA_A',   _familleKey: null, _gaKey: 'regulPourcentQuarta', _slot: 0,    _info: 'psu.gardeAlternee.regulPourcentQuarta.ids[0]',  typeActivite: 'quarta'  },
  { nom: 'REGUL-GA-POURCENT-QUARTB',prenom: 'QUARTB QUATRE', role: 'GA_B',   _familleKey: null, _gaKey: 'regulPourcentQuarta', _slot: 1,    _info: 'psu.gardeAlternee.regulPourcentQuarta.ids[1]',  typeActivite: 'quarta'  },
  // ── GA – OCCA AGENDA HPA ────────────────────────────────────────────────
  { nom: 'OCCA-GA-AGENDA-HPA',      prenom: 'HPA CINQ',    role: 'GA_A',   _familleKey: null, _gaKey: 'occaAgendaHpa',       _slot: 0,    _info: 'psu.gardeAlternee.occaAgendaHpa.ids[0]',  typeActivite: 'hpa'  },
  { nom: 'OCCA-GA-AGENDA-HPB',      prenom: 'HPB CINQ',    role: 'GA_B',   _familleKey: null, _gaKey: 'occaAgendaHpa',       _slot: 1,    _info: 'psu.gardeAlternee.occaAgendaHpa.ids[1]',  typeActivite: 'hpa'  },
  // ── GA – OCCA AGENDA QUARTA ──────────────────────────────────────────────
  { nom: 'OCCA-GA-AGENDA-QUARTA',   prenom: 'QUARTA SIX', role: 'GA_A',   _familleKey: null, _gaKey: 'occaAgendaQuarta',    _slot: 0,    _info: 'psu.gardeAlternee.occaAgendaQuarta.ids[0]',  typeActivite: 'quarta'  },
  { nom: 'OCCA-GA-AGENDA-QUARTB',   prenom: 'QUARTB SIX', role: 'GA_B',   _familleKey: null, _gaKey: 'occaAgendaQuarta',    _slot: 1,    _info: 'psu.gardeAlternee.occaAgendaQuarta.ids[1]',  typeActivite: 'quarta'  },
  // ── GA – REGUL AGENDA HPA ───────────────────────────────────────────────
  { nom: 'REGUL-GA-AGENDA-HPA',     prenom: 'HPA SEPT',    role: 'GA_A',   _familleKey: null, _gaKey: 'regulAgendaHpa',      _slot: 0,    _info: 'psu.gardeAlternee.regulAgendaHpa.ids[0]',  typeActivite: 'hpa'  },
  { nom: 'REGUL-GA-AGENDA-HPB',     prenom: 'HPB SEPT',    role: 'GA_B',   _familleKey: null, _gaKey: 'regulAgendaHpa',      _slot: 1,    _info: 'psu.gardeAlternee.regulAgendaHpa.ids[1]',  typeActivite: 'hpa'  },
  // ── GA – REGUL AGENDA QUARTA ─────────────────────────────────────────────
  { nom: 'REGUL-GA-AGENDA-QUARTA',  prenom: 'QUARTA HUIT', role: 'GA_A',   _familleKey: null, _gaKey: 'regulAgendaQuarta',   _slot: 0,    _info: 'psu.gardeAlternee.regulAgendaQuarta.ids[0]',  typeActivite: 'quarta'  },
  { nom: 'REGUL-GA-AGENDA-QUARTB',  prenom: 'QUARTB HUIT', role: 'GA_B',   _familleKey: null, _gaKey: 'regulAgendaQuarta',   _slot: 1,    _info: 'psu.gardeAlternee.regulAgendaQuarta.ids[1]',  typeActivite: 'quarta'  },
];

describe(`PSU – Initialisation familles – ${ENV}`, () => {
  beforeEach(() => {
    cy.loginAXEL();
  });

  FAMILLES_A_CREER.forEach((fam, i) => {
    it(`[${i + 1}/${FAMILLES_A_CREER.length}] ${fam.nom} ${fam.prenom} (${fam.role})`, () => {
      const creerEnfant = fam.role !== 'GA_B';
      cy.creerFamille({
        nom:          fam.nom,
        prenom:       fam.prenom,
        typeActivite: fam.typeActivite,
        creerEnfant,
      }).then(({ id, idEnfant }) => {
        cy.log(`ID famille : ${id}  →  test_config.js > ${fam._info}`);
        if (idEnfant) {
          cy.log(`ID enfant  : ${idEnfant}  →  psu.enfants (${fam.nom})`);
        }
      });
    });
  });
});

// =============================================================================
//  LISTE PLATE DE TOUS LES ENFANTS
//  On déduit le typeActivite depuis la clé de profil (occaHpa → hpa, etc.)
// =============================================================================

const TOUS_LES_ENFANTS = Object.entries(cfg.psu.enfants).flatMap(([profilKey, liste]) => {
  return liste.map(enfant => ({
    familles:     enfant.familles.map(String),
    idEnfant:     String(enfant.id),
    label:        enfant.label,
    typeActivite: enfant.activite,
    typeContrat:  profilKey.startsWith('occa') ? 'occasionnel' : 'regulier',
    idAdmission:  String(enfant.idAdmission),
  }));
});

describe('PSU – MAJ contrat', () => {
  beforeEach(() => {
    cy.loginAXEL();
  });

  TOUS_LES_ENFANTS.forEach((enfant) => {
 
  enfant.familles.forEach((idFamille) => {

    it(`Modification contrat – ${enfant.label} – Famille ${idFamille}`, () => {

      cy.visit(
        `${cfg.url.axelnetBase}/dossiers/frm_detail.php` +
        `?nouveau_dossier=0` +
        `&enfant=${enfant.idEnfant}` +
        `&admission=${enfant.idAdmission}` +
        `&famille=${idFamille}` +
        `&onglet=t_adm`
      );

  cy.document().then((doc) => {
    doc.body.style.zoom = '0.6';
  });
  cy.modifierLignesContrat({
      idFamille:   enfant.idFamille,
      idEnfant:    enfant.idEnfant,
      idAdmission: enfant.idAdmission,
      lignes: [
        { entreeOriginale: '01/01/2026', entree: '01/01/2026', sortie: '31/01/2026' },
        { entree: '01/02/2026', sortie: '14/02/2026' },
        { entree: '15/02/2026', sortie: '28/02/2026' },
      ],
    });
    
    cy.saisirHabitudes({});
  });
});
});
});