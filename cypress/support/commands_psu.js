// commands_psu.js
// ─────────────────────────────────────────────────────────────────────────────
// RÉFÉRENTIEL OPTIONS rubrique FACTURES.CALCUL :
//     PSU.OCCASIONNEL.TYPE      Pendulaire | Amplitude
//     PSU.OCCASIONNEL.ARRONDI   1=heure | 2=demi-heure | 4=quart d'heure
//     PSU.OCCASIONNEL.TOLERANCE nombre de minutes  ← même valeur que DEPASSEMENT.TOLERANCE (bug connu si différentes)
//     PSU.OCCASIONNEL.REELLES   Oui | Non
//     PSU.DEPASSEMENT.ARRONDI   1=heure | 2=demi-heure | 4=quart d'heure
//     PSU.DEPASSEMENT.TOLERANCE nombre de minutes  ← même valeur que OCCASIONNEL.TOLERANCE
// ─────────────────────────────────────────────────────────────────────────────
const { cfg } = require('./test_config');

const IFRAME = '#FDA_FRAME1';

// Correspondance libellé → valeur encodée pour les options d'arrondi
const ARRONDI = {
  '1h': '1', 'heure': '1',
  '½h': '2', '30min': '2', 'demi-heure': '2',
  '¼h': '4', '15min': '4', 'quart-heure': '4',
};

Cypress.Commands.add('ouvrirOptionsCAF', () => {
  cy.visit( `${cfg.url.axelnetBase}/administration/options/gererOptionsCaf.php?rechId=439`);
  cy.get('#DIV_LIST_T_DATA').should('be.visible');
});

// ─────────────────────────────────────────────────────────────────────────────
// cy.trouverOptionCAF(cle)
// Cherche une option en paginant si nécessaire.
// Retourne un Cypress chainable sur la <tr> via cy.get() (jamais cy.wrap jQuery).
// ─────────────────────────────────────────────────────────────────────────────
Cypress.Commands.add('trouverOptionCAF', (cle) => {
  cy.ouvrirOptionsCAF();
  if (!cle) throw new Error('trouverOptionCAF : paramètre "cle" manquant ou undefined');
  const chercher = (cleParam) => {
    return cy.get('body').then(($body) => {
      const $cellule = $body.find(`td#opt_cle[title="${cleParam}"]`);
      if ($cellule.length > 0) {
        return cy.get('#DIV_LIST_T_DATA tbody')
          .contains('td#opt_cle', cleParam)
          .closest('tr');
      }
      // ── Option absente → tenter la page suivante ──────────────────────────
      const $suivante = $body.find('#DIV_LIST_b3');
      const estCliquable = $suivante.length > 0
        && $suivante.css('display') !== 'none'
        && $suivante.css('visibility') !== 'hidden';

      if (estCliquable) {
        cy.get('#DIV_LIST_b3').click({ force: true });
        return chercher(cleParam);
      }

      throw new Error(`Option CAF "${cleParam}" introuvable dans toutes les pages`);
    });
  };

  return chercher(cle);
});

Cypress.Commands.add('configurerOptionCAF', (cle, valeur) => {
  const valeurCible = String(valeur);

  // ── Lire la valeur actuelle depuis la liste (td#valeur_defaut[title]) ──────
  // Si elle correspond déjà à la cible → skip complet, pas d'ouverture du formulaire
  cy.trouverOptionCAF(cle).then(($ligne) => {
    const valeurActuelle = $ligne.find('td#valeur_defaut').attr('title') ?? '';

    if (valeurActuelle === valeurCible) {
      return; // rien à faire
    }

    // ── Ouvrir le formulaire d'édition ─────────────────────────────────────
    // cy.wrap($ligne).find() ne fonctionne pas sur un objet jQuery synchrone.
    // On re-cible la ligne via cy.get() + cy.contains() pour rester dans la chaîne Cypress.
    cy.get('#DIV_LIST_T_DATA tbody')
      .contains('td#opt_cle', cle)
      .closest('tr')
      .find('td#opt_libelle a.nogo')
      .click({ force: true });
    cy.get('#tab_periode tr', { timeout: 5000 }).should('have.length.greaterThan', 0).then(($rows) => {
      let ligneActive = null;

      $rows.each((i, row) => {
        const rowId = Cypress.$(row).attr('id');
        if (!rowId) return;
        const finVal = Cypress.$(row).find(`#finOption_${rowId}`).val();
        if (finVal === '' || finVal === undefined) {
          ligneActive = rowId;
        }
      });

      if (!ligneActive) {
        ligneActive = Cypress.$($rows[$rows.length - 1]).attr('id');
      }

      cy.get(`#valOption_${ligneActive}`)
        .clear()
        .type(valeurCible, { force: true });
    });

    // ── Enregistrer et vérifier ────────────────────────────────────────────
    cy.get('#btn_enreg').click({ force: true });
    cy.wait(1000);

    cy.trouverOptionCAF(cle)
      .find('td#valeur_defaut')
      .should('have.attr', 'title', valeurCible);

    cy.log(`${cle} = "${valeurCible}"`);
  });
});

Cypress.Commands.add('configurerOptionsScenario', (params) => {
  if (params.type_arrondi) {
    cy.configurerOptionCAF('PSU.OCCASIONNEL.TYPE', params.type_arrondi);
  }

  if (params.pas_arrondi) {
    const valArrondi = ARRONDI[params.pas_arrondi] ?? String(params.pas_arrondi);
    cy.configurerOptionCAF('PSU.OCCASIONNEL.ARRONDI', valArrondi);
    cy.configurerOptionCAF('PSU.DEPASSEMENT.ARRONDI', valArrondi);
  }

  if (params.tolerance_min !== undefined) {
    const tol = String(params.tolerance_min);
    cy.configurerOptionCAF('PSU.OCCASIONNEL.TOLERANCE', tol);
    cy.configurerOptionCAF('PSU.DEPASSEMENT.TOLERANCE', tol);
  }

  if (params.psu_occasionnel_reelles) {
    cy.configurerOptionCAF('PSU.OCCASIONNEL.REELLES', params.psu_occasionnel_reelles);
  }
  cy.log('Paramétrage scénario appliqué');
});

// ─────────────────────────────────────────────────────────────────────────────
// cy.ouvrirDetailFacture(idFamille, labelFacturation)
// Récupère le numéro de facture depuis la liste de résultats, puis navigue
// directement vers le détail via son URL.
//
// La liste de factures est dans #FDA_FRAME1 (page calcul factures).
// La cellule #factures_numfacture[title] contient le numéro.
// La cellule #familles_ident[title] contient l'id famille pour filtrer.
//
// @param {string} idFamille      - Ex: '67715'
// @param {string} labelFacturation - Ex: 'SBE-01/26'
// ─────────────────────────────────────────────────────────────────────────────
Cypress.Commands.add('ouvrirDetailFacture', (idFamilles, labelFacturation) => {
  const familles = Array.isArray(idFamilles) ? idFamilles : [idFamilles];

  familles.forEach((idFamille) => {
    cy.log(`Ouverture détail facture – famille ${idFamille} / facturation ${labelFacturation}`);

    cy.getIframeBody(IFRAME)
      .find('#DIV_LIST_T_DATA tbody tr')
      .should('not.be.disabled')
      .then(($rows) => {
        let $lienFacture = null;

        $rows.each((i, row) => {
          const famId  = Cypress.$(row).find('td#familles_ident').attr('title');
          const period = Cypress.$(row).find('td#facturations_ident').attr('title');
          if (famId === String(idFamille) && period === labelFacturation) {
            $lienFacture = Cypress.$(row).find('td#factures_numfacture a.nogo');
          }
        });

        if (!$lienFacture || $lienFacture.length === 0) {
          throw new Error(`Facture introuvable pour famille ${idFamille} / ${labelFacturation}`);
        }

        const href = $lienFacture.attr('href') ?? '';
        const match = href.match(/f_naviguer\('([^']+)'/);
        if (!match) {
          throw new Error(`Format href inattendu : ${href}`);
        }

        const urlBrute = match[1].replace(/^\.\.\//, '');
        const urlAbsolue = `${cfg.url.axelnetBase}/${urlBrute}`;

        cy.window().then((win) => {
          win.location.href = urlAbsolue;
        });
        cy.wait(5000);
        cy.get('body').should('be.visible');
      });
  });
});
