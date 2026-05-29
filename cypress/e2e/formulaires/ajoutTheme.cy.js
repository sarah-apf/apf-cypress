const { cfg } = require('../../support/test_config');
const IFRAME = '#FDA_FRAME1';

describe('Création thème', () => {
  it('Création du thème SBE AUTO dans la page Les Loisirs', () => {
    cy.loginAXEL();

    // Réduire le zoom pour éviter les problemes d'affichage
    cy.document().then((doc) => {
      doc.body.style.zoom = '0.6';
    });

    // Survoler le menu "Portail" pour afficher les sous-menus
    cy.contains('ul li', 'Portail').trigger('mouseover', {
      force: true
    });

    // Cliquer sur "Paramétrage" dans le sous-menu
    cy.get('a[onclick="f_naviguer(\'usecase.php?APP=0&MOD=f_portail.parametrage\', \'Paramétrage\', true);"]').click({
      force: true
    });

    // Cliquer sur le bouton "Ajouter" pour créer un thème
    cy.getIframeBody(IFRAME).find('.tab_action_recherche .bouton_img[title="Retour"]', {timeout:10000})
      .first()
      .should('exist')
      .click({
        force: true
      });

    // Remplir le libellé avec "SBE AUTO", qui sera utilisé en dur pour naviguer sur la portail dans les tests portail
    cy.getIframeBody(IFRAME).find('input[data-bind="textInput:th_detail_lib"]', {
        timeout: 8000
      })
      .should('exist')
      .and('be.visible')
      .clear()
      .type('SBE AUTO - PEC');

    // Cocher le bouton radio "Oui" pour rendre le thème visible
    cy.getIframeBody(IFRAME).find('input[type="radio"][value="O"]')
      .should('exist')
      .and('be.visible')
      .check({
        force: true
      });

    // Cliquer sur le bouton "Valider" pour créer le thème
    cy.getIframeBody(IFRAME).find('.bouton_img[title="Valider"]')
      .should('exist')
      .and('be.visible')
      .click({
        force: true
      });

    // Sélectionner le dernier thème de la liste (celui qui vient d'être créé)
    cy.getIframeBody(IFRAME)
      .find('tbody') // Cible le tableau contenant les lignes
      .find('tr') // Trouve toutes les lignes du tableau
      .last() // Sélectionne la dernière ligne
      .find('select.ListBox') // Trouve le <select> dans cette ligne
      .should('be.visible')
      .select('Test auto', {
        force: true
      }); // Sélectionne "Test auto" dans le <select> pour modifier la page d'accueil
  });
});
