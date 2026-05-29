// =============================================================
//  test_config.js — SOURCE DE VÉRITÉ UNIQUE — TESTS AUTOMATISÉS
//  Cypress / Axelnet / Portail Familles
//  Dernière mise à jour : 2026-03-09
//
//    CHANGER D'ENVIRONNEMENT :
//       • éditer ENV ci-dessous
//       • ou depuis la ligne de commande : cypress run --env ENV=miroir5
//
//  Dans tes scripts :
//       const { cfg, ENV } = require('../../support/test_config');
//
//  NE PAS MODIFIER la section "EXPORT + UTILITAIRES" en bas de fichier.
// =============================================================

// ← MODIFIER ICI UNIQUEMENT
//const ENV = 'recette3';
const ENV= 'recette4'
//const ENV = 'beziers3';
//const ENV = 'beziers5';

// Paramétrage de la crèche AXELnet avant chaque run PSU.
//
const PARAMCRECHE = 'prev-cocher';      // Prendre en compte le prévis  + coché
//const PARAMCRECHE = 'pasforcer-cocher';  // Ne pas forcer le contrat     + coché
//const PARAMCRECHE = 'pasforcer-decocher';// Ne pas forcer le contrat     + décoché
//const PARAMCRECHE = 'forcer-decocher';   // Forcer le contrat            + décoché

// =============================================================
//  CONFIGURATION PAR ENVIRONNEMENT
// =============================================================
const CONFIG = {

  recette3: {

    env: {bdd: 'recette3'},

    // ── URLs ──────────────────────────────────────────────────
    url: {
      portailFamilles: 'https://miroir3-apf6.portail-familles.com/',
      axelnetBase:     'https://miroir3-axelnet.portail-familles.com/AXELnet-recette3',
      axelnetLogin:    `https://miroir3-axelnet.portail-familles.com/AXELnet-recette3/lib/mod_login.php`,
      paybox:          'https://preprod-tpeweb.paybox.com',
      fakerApi:        'https://fakerapi.it/api/v2/persons?_quantity=1&_locale=fr_FR',
    },

    // ── Credentials ──────────────────────────────────────────
    axelnet: { login: 'SBE_USER', mdp: 'SBXEL' },
    famille: { mdp: 'Teamnet2026' },

    // ── Commune ───────────────────────────────────────────────
    commune: {
      nom:            'Sartrouville',
      codePostal:     '78500',
      nomMajuscule:   'SARTROUVILLE',
      libellePresent: 'frais de garde au clair de la lune',
      libelleAbsent:  'copie1 frais de garde 1,2,3 soleil',
    },

    // ── Année scolaire ────────────────────────────────────────
    annee: {
      scolaire:           2025,
      debutFrequentation: '01/09/2025',
      finFrequentation:   '05/07/2026',
    },

    service: 'PETITE ENFANCE',

    // ── Paramétrage PPP ───────────────────────────────────────
    ppp: {
      idGroupeAct:        414,
      idActiviteGroupe1:  2425,
      idActiviteGroupe2:  2524,
      activite1:          'ZActivité de test 1 seul train de facturation PPP auto',
      activite2:          'ZNe pas inscrire',
      libelleRegie:       "2025 Régie Unique Espace Paiement",
      libelleFacturation: "PPP Facturation 1 activité pour toute l'année",
    },

    // ── Familles Portail (DPC / MCO / PEC / PPP / ODC) ───────
    // Structure harmonisée : { id, type, label }
    // type : 'NON_HC' = commune | 'HC' = hors commune | 'MONO' = monoparentale | 'BI' = biparentale
    familles: {
      dpc: {
        biparentale: { id: 'SAR0067538A', type: 'NON_HC', label: '2 responsables' },
        monoparentale:    { id: 'SAR0067521A', type: 'NON_HC', label: '1 responsable'  },
        horsCommune:      { id: 'SAR0067539A', type: 'HC',     label: 'Hors commune'   },
        biparentaleHC:      { id: 'SAR0067775A', type: 'HC',     label: 'Hors commune 2 resp'   },
      },
      mco: {
        monoparentale: { id: 'SAR0067741A', type: 'MONO', label: 'Monoparentale' },
        biparentale:   { id: 'SAR0067742A', type: 'BI',   label: 'Biparentale'   },
      },
      pec: {
        monoparentale: { id: 'SAR0067743A', type: 'MONO', label: 'Monoparentale' },
        biparentale:   { id: 'SAR0067744A', type: 'BI',   label: 'Biparentale' },
        horsCommune:   { id: 'SAR0067745A', type: 'HC',   label: 'Hors commune' },
      },
      ppp: {
        duiValide:    { id: 'SAR0067615A', type: 'NON_HC', label: 'DUI valide – 1 responsable', isDuiPlusDouze: false     },
        duiPlusDouze: { id: 'SAR0067696A', type: 'NON_HC', label: 'DUI +12 mois – 2 responsables', isDuiPlusDouze: true },
        horsCommune:  { id: 'SAR0067697A', type: 'HC',     label: 'Hors commune', isDuiPlusDouze: false                  },
      },
      odc: { id: 'SAR0067538A', type: 'NON_HC', label: '2 responsables (réutilisée DPC)' },
    },

    // ── IDs thèmes/formulaires pour URLs AXELnet ─────────────
    formulaires: {
      dpc: { theme: 165, soustheme: 0, form: 33 },
      mco: { theme: 164, soustheme: 0, form: 1  },
      odc: { theme: 166, soustheme: 0, form: 24 },
      pec: { theme: 167, soustheme: 0, form: 35 },
      ppp: { theme: 201, soustheme: 0, form: 2  },
    },


        // ── PSU Petite Enfance ────────────────────────────────────
        psu: {

          // Libellés exacts des selects dans l'écran "Calcul factures"
          direction:      'SBE Direction',
          regie:          'SBE Régie de facturation',
          grpActi:    {id:'1201', label:'SBE Crèches'},

          // Activités crèche – id numérique pour sélecteurs et URLs AXELnet
          activites: {
            hpa:    { id: '2564', label: 'Crèche continue (HPA)'     },
            quarta: { id: '2565', label: "Crèche coupée (quart d'h)" },
          },

          // ── Familles calcul factures – 1 famille = 1 ID ──────
          familles: {
            F1: { id: '67715', label: 'F1 – Occasionnel / crèche continue 07h-19h',        type_contrat: 'occasionnel' },
            F2: { id: '67716', label: 'F2 – Occasionnel / crèche coupée',                  type_contrat: 'occasionnel' },
            F3: { id: '67717', label: 'F3 – Régulier / crèche continue 07h-19h', type_contrat: 'regulier'    },
            F4: { id: '67719', label: 'F4 – Régulier / crèche coupée',           type_contrat: 'regulier'    },
          },

          // ── Familles Garde Alternée – 2 IDs par paire ────────
          // ids[0] = famille A  |  ids[1] = famille B
          // mode 'pourcent' : unités_A + unités_B = total_source × 2
          // mode 'agenda'   : unités_A + unités_B = total_source
          gardeAlternee: {
            occaPourcentHpa:     { ids: ['67724', '67725'], mode: 'pourcent', type_contrat: 'occasionnel', creche: 'hpa',    label: 'OCCA / POURCENT / crèche continue'  },
            occaPourcentQuarta:  { ids: ['67726', '67727'], mode: 'pourcent', type_contrat: 'occasionnel', creche: 'quarta', label: 'OCCA / POURCENT / crèche coupée'    },
            regulPourcentHpa:    { ids: ['67728', '67729'], mode: 'pourcent', type_contrat: 'regulier',    creche: 'hpa',    label: 'REGUL / POURCENT / crèche continue' },
            regulPourcentQuarta: { ids: ['67730', '67731'], mode: 'pourcent', type_contrat: 'regulier',    creche: 'quarta', label: 'REGUL / POURCENT / crèche coupée'   },
            occaAgendaHpa:       { ids: ['67732', '67733'], mode: 'agenda',   type_contrat: 'occasionnel', creche: 'hpa',    label: 'OCCA / AGENDA / crèche continue'    },
            occaAgendaQuarta:    { ids: ['67734', '67735'], mode: 'agenda',   type_contrat: 'occasionnel', creche: 'quarta', label: 'OCCA / AGENDA / crèche coupée'      },
            regulAgendaHpa:      { ids: ['67736', '67737'], mode: 'agenda',   type_contrat: 'regulier',    creche: 'hpa',    label: 'REGUL / AGENDA / crèche continue'   },
            regulAgendaQuarta:   { ids: ['67738', '67739'], mode: 'agenda',   type_contrat: 'regulier',    creche: 'quarta', label: 'REGUL / AGENDA / crèche coupée'     },
          },

          // ── Enfants saisie pointages ──────────────────────────
          // Structure de chaque enfant :
          //   id        : ID AXELnet de l'enfant
          //   label     : nom technique
          //   activite  : clé → cfg.psu.activites ('hpa' | 'quarta')
          //   familles  : liste des IDs famille pour le calcul factures
          //               1 famille  = enfant sans GA
          //               2 familles = enfant en GA (famille A + famille B)
          //   gaKey     : clé dans cfg.psu.gardeAlternee (null si pas de GA)
          //   familleKey: clé dans cfg.psu.familles (null si GA)
          enfants: {
            occaHpa: [
              { id: 137278, idAdmission:383709, label: 'OCCA-HEUREPLEINE',      activite: 'hpa',    familles: ['67715'],          gaKey: null,               familleKey: 'F1' },
              { id: 137309, idAdmission:383718, label: 'OCCA-GA-POURCENT-HPA',  activite: 'hpa',    familles: ['67724','67725'],   gaKey: 'occaPourcentHpa',   familleKey: null },
              { id: 137313, idAdmission:383722, label: 'OCCA-GA-AGENDA-HPA',    activite: 'hpa',    familles: ['67732','67733'],   gaKey: 'occaAgendaHpa',     familleKey: null },
            ],
            occaQuarta: [
              { id: 137280, idAdmission:383711, label: 'OCCA-QUARTDHEURE',          activite: 'quarta', familles: ['67716'],          gaKey: null,                  familleKey: 'F2' },
              { id: 137310, idAdmission:383719, label: 'OCCA-GA-POURCENT-QUARTA',   activite: 'quarta', familles: ['67726','67727'],   gaKey: 'occaPourcentQuarta',   familleKey: null },
              { id: 137314, idAdmission:383723, label: 'OCCA-GA-AGENDA-QUARTA',     activite: 'quarta', familles: ['67734','67735'],   gaKey: 'occaAgendaQuarta',     familleKey: null },
            ],
            regulHpa: [
              { id: 137282, idAdmission:383712, label: 'REGUL-HEUREPLEINE',      activite: 'hpa',    familles: ['67717'],          gaKey: null,                familleKey: 'F3' },
              { id: 137311, idAdmission:383720, label: 'REGUL-GA-POURCENT-HPA',  activite: 'hpa',    familles: ['67728','67729'],   gaKey: 'regulPourcentHpa',  familleKey: null },
              { id: 137316, idAdmission:383724, label: 'REGUL-GA-AGENDA-HPA',    activite: 'hpa',    familles: ['67736','67737'],   gaKey: 'regulAgendaHpa',    familleKey: null },
            ],
            regulQuarta: [
              { id: 137286, idAdmission:383713, label: 'REGULQUARTHEURE',           activite: 'quarta', familles: ['67719'],          gaKey: null,                  familleKey: 'F4' },
              { id: 137312, idAdmission:383721, label: 'REGUL-GA-POURCENT-QUARTA',  activite: 'quarta', familles: ['67730','67731'],   gaKey: 'regulPourcentQuarta', familleKey: null },
              { id: 137317, idAdmission:383725, label: 'REGUL-GA-AGENDA-QUARTA',    activite: 'quarta', familles: ['67738','67739'],   gaKey: 'regulAgendaQuarta',   familleKey: null },
            ],
          },
        },
      },

  recette4: {

    env: {bdd: 'recette4'},

    // ── URLs ──────────────────────────────────────────────────
    url: {
      portailFamilles: 'https://miroir3-apf6.portail-familles.com/',
      axelnetBase:     'https://miroir5-axelnet.portail-familles.com/AXELnet',
      axelnetLogin:    `https://miroir5-axelnet.portail-familles.com/AXELnet/lib/mod_login.php`,
      paybox:          'https://preprod-tpeweb.paybox.com',
      fakerApi:        'https://fakerapi.it/api/v2/persons?_quantity=1&_locale=fr_FR',
    },

    // ── Credentials ──────────────────────────────────────────
    axelnet: { login: 'SBE_USER', mdp: 'SBXEL' },
    famille: { mdp: 'Teamnet2026' },

    // ── Commune ───────────────────────────────────────────────
    commune: {
      nom:            'Sartrouville',
      codePostal:     '78500',
      nomMajuscule:   'SARTROUVILLE',
      libellePresent: 'frais de garde au clair de la lune',
      libelleAbsent:  'copie1 frais de garde 1,2,3 soleil',
    },

    // ── Année scolaire ────────────────────────────────────────
    annee: {
      scolaire:           2025,
      debutFrequentation: '01/09/2025',
      finFrequentation:   '05/07/2026',
    },

    service: 'PETITE ENFANCE',

    // ── Paramétrage PPP ───────────────────────────────────────
    ppp: {
      idGroupeAct:        414,
      idActiviteGroupe1:  2425,
      idActiviteGroupe2:  2524,
      activite1:          'ZActivité de test 1 seul train de facturation PPP auto',
      activite2:          'ZNe pas inscrire',
      libelleRegie:       "2025 Régie Unique Espace Paiement",
      libelleFacturation: "PPP Facturation 1 activité pour toute l'année",
    },

    // ── Familles Portail (DPC / MCO / PEC / PPP / ODC) ───────
    // Structure harmonisée : { id, type, label }
    // type : 'NON_HC' = commune | 'HC' = hors commune | 'MONO' = monoparentale | 'BI' = biparentale
    familles: {
      dpc: {
        biparentale: { id: 'SAR0067538A', type: 'NON_HC', label: '2 responsables' },
        monoparentale:    { id: 'SAR0067521A', type: 'NON_HC', label: '1 responsable'  },
        horsCommune:      { id: 'SAR0067539A', type: 'HC',     label: 'Hors commune'   },
        biparentaleHC:      { id: 'SAR0067775A', type: 'HC',     label: 'Hors commune 2 resp'   },
      },
      mco: {
        monoparentale: { id: 'SAR0067741A', type: 'MONO', label: 'Monoparentale' },
        biparentale:   { id: 'SAR0067742A', type: 'BI',   label: 'Biparentale'   },
      },
      pec: {
        monoparentale: { id: 'SAR0067743A', type: 'MONO', label: 'Monoparentale' },
        biparentale:   { id: 'SAR0067744A', type: 'BI',   label: 'Biparentale' },
        horsCommune:   { id: 'SAR0067745A', type: 'HC',   label: 'Hors commune' },
      },
      ppp: {
        duiValide:    { id: 'SAR0067615A', type: 'NON_HC', label: 'DUI valide – 1 responsable', isDuiPlusDouze: false     },
        duiPlusDouze: { id: 'SAR0067696A', type: 'NON_HC', label: 'DUI +12 mois – 2 responsables', isDuiPlusDouze: true },
        horsCommune:  { id: 'SAR0067697A', type: 'HC',     label: 'Hors commune', isDuiPlusDouze: false                  },
      },
      odc: { id: 'SAR0067538A', type: 'NON_HC', label: '2 responsables (réutilisée DPC)' },
    },

    // ── IDs thèmes/formulaires pour URLs AXELnet ─────────────
    formulaires: {
      dpc: { theme: 165, soustheme: 0, form: 33 },
      mco: { theme: 164, soustheme: 0, form: 1 },
      odc: { theme: 166, soustheme: 0, form: 24 },
      pec: { theme: 167, soustheme: 0, form: 35 },
      ppp: { theme: 201, soustheme: 0, form: 2  },
    },

        // ── PSU Petite Enfance ────────────────────────────────────
        psu: {

          // Libellés exacts des selects dans l'écran "Calcul factures"
          direction:      'SBE Direction',
          regie:          'SBE Régie de facturation',
          grpActi:    {id:'472', label:'SBE Petite enfance (test auto ne pas toucher)'},

          // Activités crèche – id numérique pour sélecteurs et URLs AXELnet
          activites: {
            hpa:    { id: '2564', label: 'SBE crèche 07h00-19h00'     },
            quarta: { id: '2565', label: 'SBE Crèche 08h15-11h45 / 13h45-18h45' },
          },

          // ── Familles calcul factures – 1 famille = 1 ID ──────
          familles: {
            F1: { id: '67715', label: 'F1 – Occasionnel / crèche continue 07h-19h',        type_contrat: 'occasionnel' },
            F2: { id: '67716', label: 'F2 – Occasionnel / crèche coupée',                  type_contrat: 'occasionnel' },
            F3: { id: '67717', label: 'F3 – Régulier / crèche continue 07h-19h', type_contrat: 'regulier'    },
            F4: { id: '67719', label: 'F4 – Régulier / crèche coupée',           type_contrat: 'regulier'    },
          },

          // ── Familles Garde Alternée – 2 IDs par paire ────────
          // ids[0] = famille A  |  ids[1] = famille B
          // mode 'pourcent' : unités_A + unités_B = total_source × 2
          // mode 'agenda'   : unités_A + unités_B = total_source
          gardeAlternee: {
            occaPourcentHpa:     { ids: ['67724', '67725'], mode: 'pourcent', type_contrat: 'occasionnel', creche: 'hpa',    label: 'OCCA / POURCENT / crèche continue'  },
            occaPourcentQuarta:  { ids: ['67726', '67727'], mode: 'pourcent', type_contrat: 'occasionnel', creche: 'quarta', label: 'OCCA / POURCENT / crèche coupée'    },
            regulPourcentHpa:    { ids: ['67728', '67729'], mode: 'pourcent', type_contrat: 'regulier',    creche: 'hpa',    label: 'REGUL / POURCENT / crèche continue' },
            regulPourcentQuarta: { ids: ['67730', '67731'], mode: 'pourcent', type_contrat: 'regulier',    creche: 'quarta', label: 'REGUL / POURCENT / crèche coupée'   },
            occaAgendaHpa:       { ids: ['67732', '67733'], mode: 'agenda',   type_contrat: 'occasionnel', creche: 'hpa',    label: 'OCCA / AGENDA / crèche continue'    },
            occaAgendaQuarta:    { ids: ['67734', '67735'], mode: 'agenda',   type_contrat: 'occasionnel', creche: 'quarta', label: 'OCCA / AGENDA / crèche coupée'      },
            regulAgendaHpa:      { ids: ['67736', '67737'], mode: 'agenda',   type_contrat: 'regulier',    creche: 'hpa',    label: 'REGUL / AGENDA / crèche continue'   },
            regulAgendaQuarta:   { ids: ['67738', '67739'], mode: 'agenda',   type_contrat: 'regulier',    creche: 'quarta', label: 'REGUL / AGENDA / crèche coupée'     },
          },

          // ── Enfants saisie pointages ──────────────────────────
          // Structure de chaque enfant :
          //   id        : ID AXELnet de l'enfant
          //   label     : nom technique
          //   activite  : clé → cfg.psu.activites ('hpa' | 'quarta')
          //   familles  : liste des IDs famille pour le calcul factures
          //               1 famille  = enfant sans GA
          //               2 familles = enfant en GA (famille A + famille B)
          //   gaKey     : clé dans cfg.psu.gardeAlternee (null si pas de GA)
          //   familleKey: clé dans cfg.psu.familles (null si GA)
          enfants: {
            occaHpa: [
              { id: 137278, idAdmission:383709, label: 'OCCA-HEUREPLEINE',      activite: 'hpa',    familles: ['67715'],          gaKey: null,               familleKey: 'F1' },
              { id: 137309, idAdmission:383718, label: 'OCCA-GA-POURCENT-HPA',  activite: 'hpa',    familles: ['67724','67725'],   gaKey: 'occaPourcentHpa',   familleKey: null },
              { id: 137313, idAdmission:383722, label: 'OCCA-GA-AGENDA-HPA',    activite: 'hpa',    familles: ['67732','67733'],   gaKey: 'occaAgendaHpa',     familleKey: null },
            ],
            occaQuarta: [
              { id: 137280, idAdmission:383711, label: 'OCCA-QUARTDHEURE',          activite: 'quarta', familles: ['67716'],          gaKey: null,                  familleKey: 'F2' },
              { id: 137310, idAdmission:383719, label: 'OCCA-GA-POURCENT-QUARTA',   activite: 'quarta', familles: ['67726','67727'],   gaKey: 'occaPourcentQuarta',   familleKey: null },
              { id: 137314, idAdmission:383723, label: 'OCCA-GA-AGENDA-QUARTA',     activite: 'quarta', familles: ['67734','67735'],   gaKey: 'occaAgendaQuarta',     familleKey: null },
            ],
          regulHpa: [
              { id: 137282, idAdmission:383712, label: 'REGUL-HEUREPLEINE',      activite: 'hpa',    familles: ['67717'],          gaKey: null,                familleKey: 'F3' },
              { id: 137311, idAdmission:383720, label: 'REGUL-GA-POURCENT-HPA',  activite: 'hpa',    familles: ['67728','67729'],   gaKey: 'regulPourcentHpa',  familleKey: null },
              { id: 137316, idAdmission:383724, label: 'REGUL-GA-AGENDA-HPA',    activite: 'hpa',    familles: ['67736','67737'],   gaKey: 'regulAgendaHpa',    familleKey: null },
            ],
            regulQuarta: [
              { id: 137286, idAdmission:383713, label: 'REGULQUARTHEURE',           activite: 'quarta', familles: ['67719'],          gaKey: null,                  familleKey: 'F4' },
              { id: 137312, idAdmission:383721, label: 'REGUL-GA-POURCENT-QUARTA',  activite: 'quarta', familles: ['67730','67731'],   gaKey: 'regulPourcentQuarta', familleKey: null },
              { id: 137317, idAdmission:383725, label: 'REGUL-GA-AGENDA-QUARTA',    activite: 'quarta', familles: ['67738','67739'],   gaKey: 'regulAgendaQuarta',   familleKey: null },
            ],
          },
        },
      },

  miroir5: {
    env: {bdd:'beziers5'},

    url: {
      portailFamilles: 'A_DEFINIR',
      axelnetBase:     'https://miroir5-axelnet.portail-familles.com/AXELnet',
      axelnetLogin:    `https://miroir5-axelnet.portail-familles.com/AXELnet/lib/mod_login.php`,
      paybox:          'https://preprod-tpeweb.paybox.com',
      fakerApi:        'https://fakerapi.it/api/v2/persons?_quantity=1&_locale=fr_FR',
    },

    axelnet: { login: 'SBE_USER', mdp: 'SBXEL' },
    famille: { mdp: 'Teamnet2026' },

    commune: {
      nom:            'Béziers',
      codePostal:     '34500',
      nomMajuscule:   'BEZIERS',
      libellePresent: 'A_DEFINIR',
      libelleAbsent:  'A_DEFINIR',
    },

    annee: {
      scolaire:           2025,
      debutFrequentation: '01/09/2025',
      finFrequentation:   '05/07/2026',
    },

    service: 'PETITE ENFANCE',

    ppp: {
      idGroupeAct:        'A_DEFINIR',
      idActiviteGroupe1:  'A_DEFINIR',
      idActiviteGroupe2:  'A_DEFINIR',
      activite1:          'A_DEFINIR',
      activite2:          'A_DEFINIR',
      libelleRegie:       'A_DEFINIR',
      libelleFacturation: 'A_DEFINIR',
    },

    familles: {
      dpc: {
        deuxResponsables: { id: 'A_DEFINIR', type: 'NON_HC', label: '2 responsables' },
        unResponsable:    { id: 'A_DEFINIR', type: 'NON_HC', label: '1 responsable'  },
        horsCommune:      { id: 'A_DEFINIR', type: 'HC',     label: 'Hors commune'   },
      },
      mco: {
        monoparentale: { id: 'A_DEFINIR', type: 'MONO', label: 'Monoparentale' },
        biparentale:   { id: 'A_DEFINIR', type: 'BI',   label: 'Biparentale'   },
      },
      pec: {
        monoparentale: { id: 'A_DEFINIR', type: 'MONO', label: 'Monoparentale' },
        biparentale:   { id: 'A_DEFINIR', type: 'BI',   label: 'Biparentale'   },
        horsCommune:   { id: 'A_DEFINIR', type: 'HC',   label: 'Hors commune'  },
      },
      ppp: {
        duiValide:    { id: 'A_DEFINIR', type: 'NON_HC', label: 'DUI valide – 1 responsable', isDuiPlusDouze: false     },
        duiPlusDouze: { id: 'A_DEFINIR', type: 'NON_HC', label: 'DUI +12 mois – 2 responsables', isDuiPlusDouze: true },
        horsCommune:  { id: 'A_DEFINIR', type: 'HC',     label: 'Hors commune', isDuiPlusDouze: false                  },
      },
      odc: { id: 'A_DEFINIR', type: 'NON_HC', label: 'A_DEFINIR' },
    },

    formulaires: {
      dpc: { theme: 'A_DEFINIR', soustheme: 0, form: 'A_DEFINIR' },
      mco: { theme: 'A_DEFINIR', soustheme: 0, form: 'A_DEFINIR' },
      odc: { theme: 'A_DEFINIR', soustheme: 0, form: 'A_DEFINIR' },
      pec: { theme: 'A_DEFINIR', soustheme: 0, form: 'A_DEFINIR' },
      ppp: { theme: 'A_DEFINIR', soustheme: 0, form: 'A_DEFINIR' },
    },

    psu: {
      direction:      'SBE Direction',
      regie:          'SBE REGIE DE FACTURATION',
      grpActi:    {id:'1201', label:'SBE Crèches'},
      activites: {
        hpa:    { id: '3737', label: 'Crèche continue (HPA)'     },
        quarta: { id: '3738', label: "Crèche coupée (quart d'h)" },
      },
      familles: {
        F1: { id: '333656', label: 'F1 – Occasionnel / crèche continue 07h-19h',        type_contrat: 'occasionnel' },
        F2: { id: '333657', label: 'F2 – Occasionnel / crèche coupée',                  type_contrat: 'occasionnel' },
        F3: { id: '333658', label: 'F3 – Régulier / crèche continue 07h-19h', type_contrat: 'regulier'    },
        F4: { id: '333659', label: 'F4 – Régulier / crèche coupée',           type_contrat: 'regulier'    },
      },
      gardeAlternee: {
        occaPourcentHpa:     { ids: ['333660', '333661'], mode: 'pourcent', type_contrat: 'occasionnel', creche: 'hpa',    label: 'OCCA / POURCENT / crèche continue'  },
        occaPourcentQuarta:  { ids: ['333662', '333663'], mode: 'pourcent', type_contrat: 'occasionnel', creche: 'quarta', label: 'OCCA / POURCENT / crèche coupée'    },
        regulPourcentHpa:    { ids: ['333664', '333665'], mode: 'pourcent', type_contrat: 'regulier',    creche: 'hpa',    label: 'REGUL / POURCENT / crèche continue' },
        regulPourcentQuarta: { ids: ['333666', '333667'], mode: 'pourcent', type_contrat: 'regulier',    creche: 'quarta', label: 'REGUL / POURCENT / crèche coupée'   },
        occaAgendaHpa:       { ids: ['333668', '333669'], mode: 'agenda',   type_contrat: 'occasionnel', creche: 'hpa',    label: 'OCCA / AGENDA / crèche continue'    },
        occaAgendaQuarta:    { ids: ['333670', '333671'], mode: 'agenda',   type_contrat: 'occasionnel', creche: 'quarta', label: 'OCCA / AGENDA / crèche coupée'      },
        regulAgendaHpa:      { ids: ['333672', '333673'], mode: 'agenda',   type_contrat: 'regulier',    creche: 'hpa',    label: 'REGUL / AGENDA / crèche continue'   },
        regulAgendaQuarta:   { ids: ['333674', '333675'], mode: 'agenda',   type_contrat: 'regulier',    creche: 'quarta', label: 'REGUL / AGENDA / crèche coupée'     },
      },
      enfants: {
        occaHpa: [
          { id: 345211, idAdmission:null, label: 'OCCA-HEUREPLEINE',     activite: 'hpa',    familles: ['333656'], gaKey: null,              familleKey: 'F1' },
          { id: 345222, idAdmission:null,label: 'OCCA-GA-POURCENT-HPA', activite: 'hpa',    familles: ['333660','333661'], gaKey: 'occaPourcentHpa', familleKey: null },
          { id: 345227, idAdmission:null,label: 'OCCA-GA-AGENDA-HPA',   activite: 'hpa',    familles: ['333668','333669'], gaKey: 'occaAgendaHpa',   familleKey: null },
        ],
        occaQuarta: [
          { id: 345219, idAdmission:null,label: 'OCCA-QUARTDHEURE',        activite: 'quarta', familles: ['333657'],         gaKey: null,                 familleKey: 'F2' },
          { id: 345224, idAdmission:null,label: 'OCCA-GA-POURCENT-QUARTA', activite: 'quarta', familles: ['333662','333663'], gaKey: 'occaPourcentQuarta', familleKey: null },
          { id: 345228, idAdmission:null,label: 'OCCA-GA-AGENDA-QUARTA',   activite: 'quarta', familles: ['333670','333671'], gaKey: 'occaAgendaQuarta',   familleKey: null },
        ],
        regulHpa: [
          { id: 345220, idAdmission:null,label: 'REGUL-HEUREPLEINE',     activite: 'hpa',    familles: ['333658'],         gaKey: null,               familleKey: 'F3' },
          { id: 345225, idAdmission:null,label: 'REGUL-GA-POURCENT-HPA', activite: 'hpa',    familles: ['333664','333665'], gaKey: 'regulPourcentHpa', familleKey: null },
          { id: 345229, idAdmission:null,label: 'REGUL-GA-AGENDA-HPA',   activite: 'hpa',    familles: ['333672','333673'], gaKey: 'regulAgendaHpa',   familleKey: null },
        ],
        regulQuarta: [
          { id: 345221, idAdmission:null,label: 'REGULQUARTHEURE',          activite: 'quarta', familles: ['333659'],         gaKey: null,                  familleKey: 'F4' },
          { id: 345226, idAdmission:null,label: 'REGUL-GA-POURCENT-QUARTA', activite: 'quarta', familles: ['333666','333667'], gaKey: 'regulPourcentQuarta', familleKey: null },
          { id: 345230, idAdmission:null,label: 'REGUL-GA-AGENDA-QUARTA',   activite: 'quarta', familles: ['333674','333675'], gaKey: 'regulAgendaQuarta',   familleKey: null },
        ],
      },
    },
},

  beziers3: {
    env: {bdd: 'beziers3'},

    url: {
      portailFamilles: 'A_DEFINIR',
      axelnetBase:     'https://miroir3-axelnet.portail-familles.com/AXELnet',
      axelnetLogin:    `https://miroir3-axelnet.portail-familles.com/AXELnet/lib/mod_login.php`,
      paybox:          'https://tpeweb.paybox.com',
      fakerApi:        'https://fakerapi.it/api/v2/persons?_quantity=1&_locale=fr_FR',
    },

    axelnet: { login: 'SBE_USER', mdp: 'SBXEL' },
    famille: { mdp: 'Teamnet2026' },

    commune: {
      nom:            'Béziers',
      codePostal:     '34500',
      nomMajuscule:   'BEZIERS',
      libellePresent: 'A_DEFINIR',
      libelleAbsent:  'A_DEFINIR',
    },

    annee: {
      scolaire:           2025,
      debutFrequentation: '01/09/2025',
      finFrequentation:   '05/07/2026',
    },

    service: 'PETITE ENFANCE',

    ppp: {
      idGroupeAct:        414,
      idActiviteGroupe1:  2425,
      idActiviteGroupe2:  2524,
      activite1:          'ZActivité de test 1 seul train de facturation PPP auto',
      activite2:          'ZNe pas inscrire',
      libelleRegie:       "2025 Régie Unique Espace Paiement",
      libelleFacturation: "PPP Facturation 1 activité pour toute l'année",
    },

    familles: {
      dpc: {
        deuxResponsables: { id: 'A_DEFINIR', type: 'NON_HC', label: '2 responsables' },
        unResponsable:    { id: 'A_DEFINIR', type: 'NON_HC', label: '1 responsable'  },
        horsCommune:      { id: 'A_DEFINIR', type: 'HC',     label: 'Hors commune'   },
      },
      mco: {
        monoparentale: { id: 'A_DEFINIR', type: 'MONO', label: 'Monoparentale' },
        biparentale:   { id: 'A_DEFINIR', type: 'BI',   label: 'Biparentale'   },
      },
      pec: {
        monoparentale: { id: 'A_DEFINIR', type: 'MONO', label: 'Monoparentale' },
        biparentale:   { id: 'A_DEFINIR', type: 'BI',   label: 'Biparentale'   },
        horsCommune:   { id: 'A_DEFINIR', type: 'HC',   label: 'Hors commune'  },
      },
      ppp: {
        duiValide:    { id: 'A_DEFINIR', type: 'NON_HC', label: 'DUI valide – 1 responsable', isDuiPlusDouze: false     },
        duiPlusDouze: { id: 'A_DEFINIR', type: 'NON_HC', label: 'DUI +12 mois – 2 responsables', isDuiPlusDouze: true },
        horsCommune:  { id: 'A_DEFINIR', type: 'HC',     label: 'Hors commune', isDuiPlusDouze: false                  },
      },
      odc: { id: 'A_DEFINIR', type: 'NON_HC', label: 'A_DEFINIR' },
    },

    formulaires: {
      dpc: { theme: 'A_DEFINIR', soustheme: 0, form: 'A_DEFINIR' },
      mco: { theme: 'A_DEFINIR', soustheme: 0, form: 'A_DEFINIR' },
      odc: { theme: 'A_DEFINIR', soustheme: 0, form: 'A_DEFINIR' },
      pec: { theme: 'A_DEFINIR', soustheme: 0, form: 'A_DEFINIR' },
      ppp: { theme: 'A_DEFINIR', soustheme: 0, form: 'A_DEFINIR' },
    },

    psu: {
      direction:      'SBE Direction',
      regie:          'SBE REGIE DE FACTURATION',
      grpActi:    { id: '1341', label: 'SBE Crèches' },
      activites: {
        hpa:    { id: '4017', label: 'SBE crèche en continu 7h-19h' },
        quarta: { id: '4018', label: "SBE Crèche coupée 8h45-11h45 / 13h45-18h45" },
      },
      familles: {
        F1: { id: '334216', label: 'F1 – Occasionnel / crèche continue 07h-19h',        type_contrat: 'occasionnel' },
        F2: { id: '334217', label: 'F2 – Occasionnel / crèche coupée',                  type_contrat: 'occasionnel' },
        F3: { id: '334218', label: 'F3 – Régulier / crèche continue 07h-19h', type_contrat: 'regulier'    },
        F4: { id: '334219', label: 'F4 – Régulier / crèche coupée',           type_contrat: 'regulier'    },
      },
      gardeAlternee: {
        occaPourcentHpa:     { ids: ['334220', '334221'], mode: 'pourcent', type_contrat: 'occasionnel', creche: 'hpa',    label: 'OCCA / POURCENT / crèche continue'  },
        occaPourcentQuarta:  { ids: ['334222', '334223'], mode: 'pourcent', type_contrat: 'occasionnel', creche: 'quarta', label: 'OCCA / POURCENT / crèche coupée'    },
        regulPourcentHpa:    { ids: ['334224', '334225'], mode: 'pourcent', type_contrat: 'regulier',    creche: 'hpa',    label: 'REGUL / POURCENT / crèche continue' },
        regulPourcentQuarta: { ids: ['334226', '334227'], mode: 'pourcent', type_contrat: 'regulier',    creche: 'quarta', label: 'REGUL / POURCENT / crèche coupée'   },
        occaAgendaHpa:       { ids: ['334228', '334229'], mode: 'agenda',   type_contrat: 'occasionnel', creche: 'hpa',    label: 'OCCA / AGENDA / crèche continue'    },
        occaAgendaQuarta:    { ids: ['334230', '334231'], mode: 'agenda',   type_contrat: 'occasionnel', creche: 'quarta', label: 'OCCA / AGENDA / crèche coupée'      },
        regulAgendaHpa:      { ids: ['334232', '334233'], mode: 'agenda',   type_contrat: 'regulier',    creche: 'hpa',    label: 'REGUL / AGENDA / crèche continue'   },
        regulAgendaQuarta:   { ids: ['334234', '334235'], mode: 'agenda',   type_contrat: 'regulier',    creche: 'quarta', label: 'REGUL / AGENDA / crèche coupée'     },
      },
      enfants: {
        occaHpa: [
          { id: 346562, idAdmission:null, label: 'OCCA-HEUREPLEINE',     activite: 'hpa', familles: ['334216'],         gaKey: null,            familleKey: 'F1' },
          { id: 346570, idAdmission:null,  label: 'OCCA-GA-POURCENT-HPA', activite: 'hpa', familles: ['334220','334221'], gaKey: 'occaPourcentHpa', familleKey: null },
          { id: 346582, idAdmission:null,  label: 'OCCA-GA-AGENDA-HPA',   activite: 'hpa', familles: ['334228','334229'], gaKey: 'occaAgendaHpa',   familleKey: null },
        ],
        occaQuarta: [
          { id: 346564, idAdmission:null,  label: 'OCCA-QUARTDHEURE',        activite: 'quarta', familles: ['334217'],         gaKey: null,                familleKey: 'F2' },
          { id: 346573, idAdmission:null,  label: 'OCCA-GA-POURCENT-QUARTA', activite: 'quarta', familles: ['334222','334223'], gaKey: 'occaPourcentQuarta', familleKey: null },
          { id: 346585, idAdmission:null,  label: 'OCCA-GA-AGENDA-QUARTA',   activite: 'quarta', familles: ['334230','334231'], gaKey: 'occaAgendaQuarta',   familleKey: null },
        ],
        regulHpa: [
          { id: 346566, idAdmission:null,  label: 'REGUL-HEUREPLEINE',     activite: 'hpa', familles: ['334218'],         gaKey: null,              familleKey: 'F3' },
          { id: 346576, idAdmission:null,  label: 'REGUL-GA-POURCENT-HPA', activite: 'hpa', familles: ['334224','334225'], gaKey: 'regulPourcentHpa', familleKey: null },
          { id: 346588, idAdmission:null,  label: 'REGUL-GA-AGENDA-HPA',   activite: 'hpa', familles: ['334232','334233'], gaKey: 'regulAgendaHpa',   familleKey: null },
        ],
        regulQuarta: [
          { id: 346568, idAdmission:null,  label: 'REGULQUARTHEURE',           activite: 'quarta', familles: ['334219'],         gaKey: null,                 familleKey: 'F4' },
          { id: 346579, idAdmission:null,  label: 'REGUL-GA-POURCENT-QUARTA',  activite: 'quarta', familles: ['334226','334227'], gaKey: 'regulPourcentQuarta', familleKey: null },
          { id: 346591, idAdmission:null,  label: 'REGUL-GA-AGENDA-QUARTA',    activite: 'quarta', familles: ['334234','334235'], gaKey: 'regulAgendaQuarta',   familleKey: null },
        ],
      },
    },
},
};

// =============================================================
//  EXPORT + UTILITAIRES — NE PAS MODIFIER
// =============================================================
const cfg = CONFIG[ENV];
if (!cfg) throw new Error(
  `[test_config] Environnement inconnu : "${ENV}". Valeurs possibles : recette3 | recette4 | miroir5 | prod`
);
cfg.url.axelnetMenu = `${cfg.url.axelnetBase}/lib/pagetype.php?MOD=menu#`;

cfg.urlFormulaire = (typeForm, page) => {
  const f = cfg.formulaires[typeForm];
  return `${cfg.url.axelnetBase}/portail/parametrage/sous_themes/${page}?theme=${f.theme}&soustheme=${f.soustheme}&form=${f.form}`;
};

module.exports = { cfg, ENV, PARAMCRECHE };
