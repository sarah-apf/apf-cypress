const { cfg } = require('../../support/test_config');

describe('Ouverture de compte - Création de formulaire', () => {
  const typeForm = 'odc';
  beforeEach(() => {
    cy.loginAXEL();
    cy.visit(cfg.urlFormulaire(typeForm, 'gererSousThemes.php'));
  });

  function parametrage(mailOptionnel = false, integrauto = true) {

    // Déterminer libellé selon mail et mode d'intégration
    const modeLibelle = integrauto ? 'AUTO' : 'MANUEL';
    const mailLibelle = mailOptionnel ? 'MAIL R2 OPTIONNEL' : 'MAIL R2 OBLIGATOIRE';
    const libelle = `Ouverture de compte ${mailLibelle} - ${modeLibelle}`;

    cy.get('[data-bind="textInput:com_detail_lib"]')
      .should('have.value', 'Ouverture de compte')
      .clear()
      .type(libelle);

    // Gestion de l'intégration auto (case "ne pas activer l'intégration auto")
    if (integrauto) {
      cy.get('#check_integr_auto').uncheck(); // Auto = décoché
    } else {
      cy.get('#check_integr_auto').check();   // Manuel = coché
    }

    cy.parametresGeneraux();
    cy.get('#ong_0').click();
    cy.setTinyMCEContent('mce_0', 'Mode d\'emploi');
    cy.setTinyMCEContent('mce_6', '<p>Voulez-vous abandonner cette démarche ?</p>');
    cy.get('#TEXTCDG').should('have.prop', 'checked', true).uncheck();
    cy.contains('Conditions générales').closest('textarea').invoke('val').should('eq', 'Conditions générales');
    cy.get('#ADDMAJ').should('not.be.checked').check();

    if (mailOptionnel) {
      cy.get('input[scanitem="fo_check"][value=""]').check();
    }

    cy.get('#ong_1').click();
    cy.checkParametragePJ();
    cy.get('#ong_2').click();
    cy.get('#bloc_2 input.TextBox.text_xl_long').should('be.visible').type('ODC CYPRESS');
    cy.setTinyMCEContent('mce_8', '<p> [Civilite] Civilité du demandeur </p> <p> [Nom] Nom du demandeur </p> <p> [Prenom] Prénom du demandeur </p>')
    return cy.wrap(libelle);
  }

  it('Création ODC - MAIL R2 OBLIGATOIRE - Intégration auto', () => {
    parametrage(false, true).then((libelleStocke) => {
    cy.verifierFormulaire(typeForm.toUpperCase(), libelleStocke);
  });
});

  it('Création ODC - MAIL R2 OBLIGATOIRE - Intégration manuelle', () => {
    parametrage(false, false).then((libelleStocke) => {
    cy.verifierFormulaire(typeForm.toUpperCase(), libelleStocke);
  });
});

  it('Création ODC - MAIL R2 OPTIONNEL - Intégration auto', () => {
    parametrage(true, true).then((libelleStocke) => {
      cy.verifierFormulaire(typeForm.toUpperCase(), libelleStocke);
  });
});

  it('Création ODC - MAIL R2 OPTIONNEL - Intégration manuelle', () => {
    parametrage(true, false).then((libelleStocke) => {
      cy.verifierFormulaire(typeForm.toUpperCase(), libelleStocke);
  });
});
});
