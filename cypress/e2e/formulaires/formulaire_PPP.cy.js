const { cfg } = require('../../support/test_config');
const typeForm = 'PPP';
const baseLibelle = 'SBE AUTO - Préinscription à une activité périscolaire et paiement';

const nettoyerMontant = (text) =>
  parseFloat(text.replace(/\s/g, '').replace(',', '.'));

const hasFlag = (libelle, flag) => libelle.includes(flag);

const extraireParams = (libelle) => ({
  blocageDUI: hasFlag(libelle, 'BLOCDUI_ON'),
  limiteActJour: hasFlag(libelle, 'LIM_ACT_JOUR'),
  limiteDejaInscrit: hasFlag(libelle, 'LIM_DEJA_INSCRIT'),
  restrictionCP: hasFlag(libelle, 'RESTR_CP')
});

const genererLabelParams = (params) => {
  const labels = [];
  if (params.blocageDUI) labels.push('BLOCAGE_DUI');
  if (params.limiteActJour) labels.push('LIMITE_ACT_JOUR');
  if (params.limiteDejaInscrit) labels.push('LIMITE_DEJA_INSCRIT');
  if (params.restrictionCP) labels.push('RESTRICTION_CP');
  return labels.length ? ` - ${labels.join(' | ')}` : '';
};

/* =======================================================
   RÉSERVATION JOURS DISPONIBLES
======================================================= */
const reserverJoursDisponibles = (params = {}) => {

  const { limiteActJour, limiteDejaInscrit } = params;

  const ACTIVITE_1 = cfg.ppp.activite1;
  const ACTIVITE_2 = cfg.ppp.activite2;

  const MAX_MOIS = 12;
  let compteurMois = 0;

  const verifierEtSelectionner = () => {

    if (compteurMois >= MAX_MOIS) {
      throw new Error('Aucun jour disponible après 12 mois');
    }

    const joursDispos = [];

    cy.get(`.agendaContainer tr[title="${ACTIVITE_1}"] td`)
      .each($td => {
        const id = $td.attr('id');
        if (!$td.hasClass('notAllowed') && id !== undefined) {
          joursDispos.push(id);
        }
      })
      .then(() => {
        /* ==============================
           CAS : JOURS DISPONIBLES
        ============================== */
        if (joursDispos.length > 0) {

    const nbJours = Math.min(joursDispos.length, Math.random() < 0.5 ? 1 : 2);
    const selection = [];

    while (selection.length < nbJours) {
      const randomJour = joursDispos[Math.floor(Math.random() * joursDispos.length)];

      if (!selection.includes(randomJour)) {
        selection.push(randomJour);
      }
    }

    cy.log(`Jours sélectionnés : ${selection}`);

    selection.forEach((jour) => {
      cy.get(`.agendaContainer tr[title="${ACTIVITE_1}"] #${jour}`)
        .click({ force: true });


          /* ==============================
             LIMITE ACT JOUR
          ============================== */
          if (limiteActJour) {
          cy.get(`.agendaContainer tr[title="${ACTIVITE_2}"]`)
              .find(`#${jour}`)
              .then($cell => {
                if ($cell.hasClass('notAllowed')) {
                  cy.log('Activité 2 non accessible sur ce jour');
                  return;
                }
                cy.wrap($cell).click({ force: true });
                cy.contains('déjà réservé', { timeout: 10000 })
                  .should('be.visible');
              });
          }

          /* ==============================
             LIMITE DEJA INSCRIT
          ============================== */

          if (limiteDejaInscrit) {
          cy.get(`.agendaContainer tr[title="${ACTIVITE_2}"]`)
              .should('not.exist');
          }
    });
        } else {

          /* ==============================
             Mois suivant
          ============================== */

          compteurMois++;

          cy.get('i.float-right')
            .click({ force: true });

          cy.wait(400);

          return verifierEtSelectionner();
        }

      });
  };

  return verifierEtSelectionner();
  cy.wait(1000);
};


/* =======================================================
   VÉRIFICATION FACTURE
======================================================= */

const verifierFacture = () => {
  cy.get('#PPP_26').should('be.visible', {timeout:20000})
  cy.get('#PPP_50 tbody tr')
    .first()
    .within(() => {

      cy.get('td.cdk-column-nbunites')
        .invoke('text')
        .then(nbText => {

          const nbUnites = parseInt(nbText.trim(), 10);

          cy.get('td.cdk-column-prixunit input')
            .invoke('val')
            .then(prixText => {

              const prixUnit = nettoyerMontant(prixText);

              cy.get('td.cdk-column-montant input')
                .invoke('val')
                .then(montantText => {

                  const montantTable = nettoyerMontant(montantText);
                  const montantAttendu = +(nbUnites * prixUnit).toFixed(2);

                  cy.wrap(montantAttendu).as('montantAttendu');
                  expect(montantTable).to.eq(montantAttendu);
                });
            });
        });
    });
cy.wait(1000);
  cy.contains('Valider').click({ force: true });
};


/* =======================================================
   PAIEMENT PAYBOX
======================================================= */

const verifierPaiement = () => {

  cy.get('@montantAttendu').then(montantAttendu => {

    cy.origin(cfg.url.paybox, { args: { montantAttendu } }, ({ montantAttendu }) => {

      cy.get('font.pbx_h1')
        .should('contain.text', montantAttendu.toFixed(2));

      cy.get('input[name="PBX_TYPECARTE"][value="VISA"]')
        .check({ force: true });

      cy.get('#boutonA0').click();

      cy.get('#cardnumber_validate input')
        .type('4000000000002503');

      cy.get('#mois_val').select(1);
      cy.get('#an_val').select(2);

      cy.get('#CVV').type('123');
      cy.get('#pbx-button-validate').click();

      cy.get('#ticketTable', { timeout: 18000 })
        .should('be.visible');

      cy.get('#trs_ticket_ok_1')
        .should('contain.text', 'PAIEMENT ACCEPTÉ');
    });
  });
};

/* =======================================================
   PARCOURS COMPLET
======================================================= */

const parcoursComplet = (params) => {

  const { limiteActJour, limiteDejaInscrit, restrictionCP } = params;

  cy.get('.pf-title-sousTheme', { timeout: 100000 })
    .should('be.visible');

  if (restrictionCP) {
    cy.verifierErreur('non autorisé');
    return;
  }

  cy.get('#PPP_5 table input')
    .check({ force: true });
  cy.wait(1000);
  cy.contains('Suivant').click({ force: true });
  cy.verifierErreur("pièces jointes obligatoires");
  cy.uploadRandomFile();

  cy.contains('Suivant').click({ force: true });

  cy.verifierErreur('Veuillez valider les conditions générales');
  cy.get('#PPP_19 input').check();

  cy.contains('Suivant').click({ force: true });

  cy.verifierErreur("Vous devez saisir au moins une réservation");

  /* ===== CAS NORMAL ===== */
reserverJoursDisponibles({
  limiteActJour: params.limiteActJour,
  limiteDejaInscrit: params.limiteDejaInscrit
});

  cy.contains('Suivant').click({ force: true });

  verifierFacture();
  verifierPaiement();
};

/* =======================================================
   SCÉNARIOS DUI
======================================================= */

const scenarios = (params) => {

  const { blocageDUI, restrictionCP } = params;
  const suffixe = genererLabelParams(params);

  Object.values(cfg.familles.ppp).forEach((famille) => {

    it(`PPP - ${famille.label}${suffixe}`, () => {
      cy.log(`Test avec : ${famille.label}`);
      cy.connexionFamilleTest(famille.id);
//      cy.wait(5000);

      /* ==============================
         GESTION RESTRICTION CP
      ============================== */

      if (restrictionCP) {

        if (famille.type === 'HC') {

          cy.get('i.iconAccessDenied', { timeout: 100000 })
            .should('be.visible');

          return;

        } else {

          cy.get('.pf-title-sousTheme', { timeout: 100000 })
            .should('be.visible');

          return;
        }
      }

      /* ==============================
         GESTION BLOCAGE DUI
      ============================== */

      if (blocageDUI && famille.isDuiPlusDouze) {
        cy.verifierErreur(
          'Veuillez mettre à jour votre dossier pour pouvoir accéder aux inscriptions.'
        );
        return;
      }

      /* ==============================
         CAS NORMAL
      ============================== */

      parcoursComplet(params);

    });

  });

};

/* =======================================================
   CAMPAGNES PILOTÉES PAR LIBELLÉ
======================================================= */

const libelles = [
  `${baseLibelle} - BLOCDUI_OFF`,
  `${baseLibelle} - BLOCDUI_ON`,
  `${baseLibelle} - BLOCDUI_OFF - LIM_ACT_JOUR`,
  `${baseLibelle} - BLOCDUI_OFF - LIM_DEJA_INSCRIT`,
  `${baseLibelle} - BLOCDUI_OFF - RESTR_CP`
];

libelles.forEach(libelle => {

  const params = extraireParams(libelle);

  describe(
    `Préinscription PPP une seule activité facturée sur l'année`,
    () => {

      beforeEach(() => {
        cy.naviguerFormulaire(libelle, typeForm);
      });

      scenarios(params);
    }
  );
});
