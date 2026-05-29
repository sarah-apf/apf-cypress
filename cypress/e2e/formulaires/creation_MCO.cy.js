const { cfg } = require('../../support/test_config');

describe('Modification de coordonnées - Création du formulaire', () => {
  const typeForm = 'mco';
  beforeEach(() => {
    cy.loginAXEL();
    cy.visit(cfg.urlFormulaire(typeForm, 'gererSousThemes.php'));
});

  const combinaisons = [
    { key: 'TEL', TEL: true, MAIL: false, ADD: false, CSP: false },
    { key: 'TEL_COURRIEL', TEL: true, MAIL: true, ADD: false, CSP: false },
    { key: 'ADRESSE_COURRIEL_CSP', TEL: false, MAIL: true, ADD: true, CSP: true }
  ];

  const pjValues = [true, false];
  const modes = ['AUTO', 'MANUEL'];
  const mailConfValues = [true, false];

  function appliquerOptions(opt) {
    cy.get('#TEL').uncheck({force:true});
    cy.get('#ADD').uncheck({force:true});
    cy.get('#MAIL').uncheck({force:true});
    cy.get('#CSP').uncheck({force:true});
    cy.get('#ADDMOD').uncheck({force:true});
    cy.get('#ADDMAJ').uncheck({force:true});
    if (!opt.TEL) cy.get('#TEL').check({force:true});
    if (!opt.ADD) cy.get('#ADD').check({force:true});
    if (!opt.MAIL) cy.get('#MAIL').check({force:true});
    if (!opt.CSP) cy.get('#CSP').check({force:true});
    if (opt.ADDMOD) cy.get('#ADDMOD').check({force:true});
    if (opt.ADDMAJ) cy.get('#ADDMAJ').check({force:true});
  }

  function parametragePJ() {
    cy.get('#ong_1').click({ force: true });
    cy.checkParametragePJ();
  }

  function construireLibelle(opt, mode, mailConf, pjOn) {
    const visibles = [];
    if (opt.TEL) visibles.push('TEL');
    if (opt.ADD) visibles.push('ADRESSE');
    if (opt.MAIL) visibles.push('COURRIEL');
    if (opt.CSP) visibles.push('CSP');
    return `Modification de coordonnées - ${visibles.length ? visibles.join(' + ') : 'SEULEMENT'} ${mode} ${mailConf ? 'MAIL' : 'SANS MAIL'} ${pjOn ? 'PJ_ON' : 'PJ_OFF'}`;
  }

  function parametrage(libelle, mailConf, integrauto) {
    cy.get('[data-bind="textInput:com_detail_lib"]').clear().type(libelle);
    if (integrauto) cy.get('#check_integr_auto').uncheck({force:true});
    else cy.get('#check_integr_auto').check({force:true});
    cy.parametresGeneraux();
    cy.get('#ong_0').click();
    if (mailConf) {
      cy.get('#MAILCONF').uncheck({force:true});
      cy.contains('.fo_nom', 'Objet du mail')
        .parents('.d_ligne')
        .find('input.TextBox.text_xl_long')
        .clear()
        .type('MCO CYPRESS', {force:true});
      cy.setTinyMCEContent('mce_6', '<p>[Civilite]</p><p>[Nom]</p><p>[Prenom]</p><p>[INFO_MODIFIEE_R1]</p><p>[INFO_MODIFIEE_R2]</p>');
    } else {
      cy.get('#MAILCONF').check({force:true});
    }
  }

  combinaisons.forEach(opt => {
    modes.forEach(mode => {
      mailConfValues.forEach(mailConf => {
        pjValues.forEach(pjOn => {
          const titre = `${opt.key} - ${mode} - ${mailConf ? 'MAILCONF_ON' : 'MAILCONF_OFF'} - ${pjOn ? 'PJ_ON' : 'PJ_OFF'}`;

          it(`Création MCO - ${titre}`, () => {
            const integrauto = mode === 'AUTO';
            const libelleStocke = construireLibelle(opt, mode, mailConf, pjOn);
            parametrage(libelleStocke, mailConf, integrauto)
            appliquerOptions(opt);
            if (pjOn) parametragePJ();
            cy.verifierFormulaire(typeForm.toUpperCase(), libelleStocke);
          });
        });
        });
      });
    });
  });
