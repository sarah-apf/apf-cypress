const { cfg } = require('../../support/test_config');
const IFRAME = '#FDA_FRAME1';

describe('Supprimer sous-thèmes', () => {
  it('Supprimer tous les sous-thèmes du thème SBE AUTO', () => {
    cy.loginAXEL();
    cy.document().then((doc) => {
      doc.body.style.zoom = '0.6';
    });
    cy.contains('ul li', 'Portail').trigger('mouseover', {
      force: true
    });
    cy.get('a[onclick="f_naviguer(\'usecase.php?APP=0&MOD=f_portail.parametrage\', \'Paramétrage\', true);"]')
      .click({
        force: true
      });
    cy.wait(5000);
    cy.getIframeBody(IFRAME)
      .find('tbody tr')
      .contains('SBE AUTO - MCO')
      .should('be.visible')
      .click();
    const boucleSupprimer = () => {
      cy.getIframeBody(IFRAME).then(($body) => {
        const blocSousThemes = $body.find('#div_liste_sous_themes');
        if (blocSousThemes.is(':visible')) {
          const boutons = blocSousThemes.find('td.btn_action img[alt="Supprimer"]');
          if (boutons.length > 0) {
            cy.wrap(boutons[0]).click({
              force: true
            });
            cy.wait(500).then(() => {
              boucleSupprimer();
            });
          }
        } else {
          cy.log('Pas de sous-thème');
        }
      });
    };
    boucleSupprimer();
  });
});
