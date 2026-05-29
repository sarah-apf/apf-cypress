const { cfg } = require('../../support/test_config');

describe('Remplissage des formulaires portail familles', () => {
  const typeForm = 'MCO';

  const libelles = [
    'Modification de coordonnées - TEL AUTO MAIL PJ_ON',
    'Modification de coordonnées - TEL AUTO MAIL PJ_OFF',
    'Modification de coordonnées - TEL AUTO SANS MAIL PJ_ON',
    'Modification de coordonnées - TEL AUTO SANS MAIL PJ_OFF',
    'Modification de coordonnées - TEL MANUEL MAIL PJ_ON',
    'Modification de coordonnées - TEL MANUEL MAIL PJ_OFF',
    'Modification de coordonnées - TEL MANUEL SANS MAIL PJ_ON',
    'Modification de coordonnées - TEL MANUEL SANS MAIL PJ_OFF',
    'Modification de coordonnées - TEL + COURRIEL AUTO MAIL PJ_ON',
    'Modification de coordonnées - TEL + COURRIEL AUTO MAIL PJ_OFF',
    'Modification de coordonnées - TEL + COURRIEL AUTO SANS MAIL PJ_ON',
    'Modification de coordonnées - TEL + COURRIEL AUTO SANS MAIL PJ_OFF',
    'Modification de coordonnées - TEL + COURRIEL MANUEL MAIL PJ_ON',
    'Modification de coordonnées - TEL + COURRIEL MANUEL MAIL PJ_OFF',
    'Modification de coordonnées - TEL + COURRIEL MANUEL SANS MAIL PJ_ON',
    'Modification de coordonnées - TEL + COURRIEL MANUEL SANS MAIL PJ_OFF',
    'Modification de coordonnées - ADRESSE + COURRIEL + CSP AUTO MAIL PJ_ON',
    'Modification de coordonnées - ADRESSE + COURRIEL + CSP AUTO MAIL PJ_OFF',
    'Modification de coordonnées - ADRESSE + COURRIEL + CSP AUTO SANS MAIL PJ_ON',
    'Modification de coordonnées - ADRESSE + COURRIEL + CSP AUTO SANS MAIL PJ_OFF',
    'Modification de coordonnées - ADRESSE + COURRIEL + CSP MANUEL MAIL PJ_ON',
    'Modification de coordonnées - ADRESSE + COURRIEL + CSP MANUEL MAIL PJ_OFF',
    'Modification de coordonnées - ADRESSE + COURRIEL + CSP MANUEL SANS MAIL PJ_ON',
    'Modification de coordonnées - ADRESSE + COURRIEL + CSP MANUEL SANS MAIL PJ_OFF'
  ];

  // Fonction pour générer toutes les données nécessaires
  function genererData() {
    return cy.generateRandomEmail().then(emailR1 =>
      cy.generateRandomPhone().then(telR1 =>
        cy.generateRandomPhone().then(telR2 =>
          cy.generateRandomEmail().then(emailR2 => ({
            emailR1, telR1, telR2, emailR2
          }))
        )
      )
    );
  }

  function remplirChamps(famille, libelle, data) {
    // --- TEL ---
    if (libelle.includes('TEL')) {
      cy.get('#MCO_9 input').clear().type(data.telR1);
      if (famille.type !== 'MONO') {
        cy.get('#MCO_27 input').clear().type(data.telR2);
      }
    }

    // --- ADRESSE ---
    if (libelle.includes('ADRESSE')) {
      cy.saisirAdresseAvecControle('#input_MCO_14', '#mat-autocomplete-0');
      if (famille.type !== 'MONO') {
        cy.saisirAdresseAvecControle('#input_MCO_32', '#mat-autocomplete-1');
      }
    }

    // --- COURRIEL ---
if (libelle.includes('COURRIEL')) {
    cy.get('#MCO_13').clear().type('test@yopmail.com');
    cy.contains('#toast-container .toast-warning', 'Ce courriel existe déjà').should('be.visible', { timeout: 5000 });
    cy.wait(500);
    cy.get('#MCO_13').type('abc');
    cy.contains('Valider').click();
    cy.verifierErreur('Courriel');
    cy.wait(500);
    // Renseigner le mail valide généré
    cy.get('#MCO_13').clear().type(data.emailR1);
    if (famille.type === 'BI') {
    //R2
    cy.get('#MCO_31').clear().type('test@yopmail.com');
    cy.contains('#toast-container .toast-warning', 'Ce courriel existe déjà').should('be.visible', { timeout: 5000 });
    cy.wait(500);
    cy.get('#MCO_31').type('abc');
    cy.contains('Valider').click();
    cy.verifierErreur('Courriel');
    cy.wait(500);
    cy.get('#MCO_31').clear().type(data.emailR1); // même mail que R1
    cy.contains('Valider', { timeout: 5000 }).click({ force: true });
    if (libelle.includes('PJ_ON')) {
    cy.verifierErreur("pièces jointes obligatoires");
    cy.uploadRandomFile();
    cy.contains('Valider', { timeout: 5000 }).click({ force: true });
  }
    cy.verifierErreur('même courriel');
    cy.get('#MCO_31').clear().type(data.emailR2); // corrige avec mail valide
  }
}

    // --- CSP ---
    if (libelle.includes('CSP')) {
      cy.selectRandomOption('#mat-select-0');
      if (famille.type !== 'MONO') {
        cy.selectRandomOption('#mat-select-2');
      }
    }

    // --- Pièces jointes ---
    if ((libelle.includes('PJ_ON') && !libelle.includes('COURRIEL')) || ((libelle.includes('PJ_ON') && libelle.includes('COURRIEL')) && famille.type === 'MONO')) {
      cy.contains('Valider', { timeout: 50000 }).click({ force: true });
      cy.verifierErreur("pièces jointes obligatoires");
      cy.uploadRandomFile();
      cy.validerFormulaire();
    } else {
      cy.validerFormulaire();
    }
  }

  Object.values(cfg.familles.mco).forEach((famille) => {
    libelles.forEach(libelle => {
      it(`Modification de coordonnées - ${famille.type} - ${libelle}`, () => {
        genererData().then(data => {
          cy.naviguerFormulaire(libelle, typeForm);
          cy.log(`Test avec : ${famille.label}`);
          cy.connexionFamilleTest(famille.id);
          cy.get('.pf-title-sousTheme', { timeout: 100000 }).should('be.visible');
          cy.wait(500)
          if (libelle.includes('PJ_OFF')) {
            cy.contains('Valider').scrollIntoView({block:'center'}).click();
            cy.verifierErreur('Aucune modification');
          }
          remplirChamps(famille, libelle, data);
        });
      });
    });
  });
});
