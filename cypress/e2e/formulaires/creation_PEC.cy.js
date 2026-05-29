const { cfg } = require('../../support/test_config');

describe('Création du formulaire Préinscription à l\'école', () => {
  const typeForm = 'pec';

    beforeEach(() => {
        cy.loginAXEL();
        cy.visit(cfg.urlFormulaire(typeForm, 'gererSousThemes.php'));
    });

    const derogs = [true, false];
    const enfants = [true, false];

    const optionsSpecifiques = [{
            MASQUERECOLE: true
      },
        {
            SELETABAFF: true
        },
        {
            COURRIEL: true
        },
        {
            LISTNIV: false
        }
    ];

    function genererMotsCles(avecDerogation, ajoutNouvelEnfant, optionSpec) {
        const motsCles = [];
        motsCles.push(avecDerogation ? 'DERO_ON' : 'DERO_OFF');
        motsCles.push(ajoutNouvelEnfant ? 'NOUV_ENFANT_ON' : 'NOUV_ENFANT_OFF');
        if (optionSpec.MASQUERECOLE) motsCles.push('MASQUE_ECOLE_PROPOSEE');
        if (optionSpec.SELETABAFF) motsCles.push('AFFICHE_HORS_PERI');
        if (optionSpec.COURRIEL) motsCles.push('COURRIEL_OFF');
        if (optionSpec.LISTNIV === false) motsCles.push('NIV_SCO_MASQUE');
        return motsCles.join(' - ');
    }

    function parametrerFormulaire(avecDerogation, ajoutNouvelEnfant, optionSpec = {}) {
        const motsCles = genererMotsCles(avecDerogation, ajoutNouvelEnfant, optionSpec);
        const libelle = `Préinscription à l'école - ${motsCles}`;
        cy.get('[data-bind="textInput:com_detail_lib"]')
            .clear()
            .type(libelle);
        cy.get('#check_integr_auto').should('have.prop', 'checked', true);
        cy.parametresGeneraux();
        cy.get('#ong_0').click();
        cy.setTinyMCEContent('mce_0', 'Mode d\'emploi sélection de la personne');
        cy.setTinyMCEContent('mce_6', 'Mode d\'emploi d\'inscription d\'un nouvel enfant');
        cy.setTinyMCEContent('mce_7', 'Mode d\'emploi de l\'inscription');
        cy.setTinyMCEContent('mce_8', 'Mode d\'emploi de la dérogation');
        cy.setTinyMCEContent('mce_9', 'Texte du récapitulatif');
        cy.get('.anref').type('2025');

        ajoutNouvelEnfant
            ?
            cy.get('#AJOUTENF').should('be.checked').uncheck() :
            cy.get('#AJOUTENF').check();

        // Niveau scolaire
        cy.get('#LISTNIV').should('be.checked');

        // Dérogation
        if (!avecDerogation) cy.get('#BTNDEROG').check();
        else cy.get('#BTNDEROG').should('not.be.checked');

        cy.get('#HIDECHAMP').should('not.be.checked');
        cy.get('#SELETABAFF').should('not.be.checked');
        cy.get('#COURRIEL').should('not.be.checked');

        // Application des paramètres champs affichés
        if (optionSpec.MASQUERECOLE) cy.get('#HIDECHAMP').check();
        if (optionSpec.SELETABAFF) cy.get('#SELETABAFF').check();
        if (optionSpec.COURRIEL) cy.get('#COURRIEL').check();
        if (optionSpec.LISTNIV === false) cy.get('#LISTNIV').uncheck();

        //Pièces jointes
        cy.get('#ong_1').click();
        cy.checkParametragePJ();

        // Mail confirmation
        cy.get('#ong_3').click();
        cy.get('#MAILCONF').uncheck();
        cy.get('#bloc_3 input.TextBox.text_xl_long').type('PEC CYPRESS');
        cy.setTinyMCEContent('mce_11', `
      <p>[FAMILLE] : Identifiant de la famille</p>
      <p>[CIVILITE_R1] : Civilité du Responsable 1</p>
      <p>[PRENOM_R1] : Prénom du Responsable 1</p>
      <p>[NOM_R1] : Nom du Responsable 1</p>
      <p>[CIVILITE_R2] : Civilité du Responsable 2</p>
      <p>[PRENOM_R2] : Prénom du Responsable 2</p>
      <p>[NOM_R2] : Nom du Responsable 2</p>
      <p>[NIVEAU] : Niveau scolaire</p>
      <p>[ECOLE_PROPOSEE] : École proposée</p>
      <p>[ECOLE_SELECTIONNEE] : École sélectionnée</p>
      <p>[ECOLE_DEMANDEE_1] : Première école demandée</p>
      <p>[ECOLE_DEMANDEE_2] : Deuxième école demandée</p>
      <p>[MOTIF_DEROGATION] : Motif de la dérogation</p>
    `);
    return cy.wrap(libelle);
    }

    // Boucle des combinaisons
    derogs.forEach(derog => {
        enfants.forEach(enfant => {
            const baseLabel =
                `DERO_${derog ? 'ON' : 'OFF'} - ` +
                `NOUV_ENFANT_${enfant ? 'ON' : 'OFF'}`;
            optionsSpecifiques.forEach(opt => {
                const optKey = Object.keys(opt)[0];
                const optVal = opt[optKey];
                const variantLabel = `${baseLabel} - ${optKey}_${optVal ? 'ON' : 'OFF'}`;
                it(`Formulaire ${variantLabel}`, () => {
                    parametrerFormulaire(derog, enfant, opt).then((libelleStocke) => {
                    cy.verifierFormulaire(typeForm.toUpperCase(), libelleStocke);
                });
            });
        });
    });
  });

    it('Formulaire avec restriction CP', () => {
      // Forcer le libellé du formulaire
      const libelleStocke = "Préinscription à l'école - RESTRICTION_CP";
      cy.get('[data-bind="textInput:com_detail_lib"]')
        .clear()
        .type(libelleStocke);
          // Onglet Codes postaux
      cy.get('#ong_2').click();
      // Ajouter un code postal
      cy.get('.fo_ajoutcp').click();
      cy.get('input.codepost')
        .invoke('val', cfg.commune.codePostal)  // remplir le code postal
        .click({ force: true })
        .type(' ');              // déclencher la liste déroulante
      // Sélectionner le code postal proposé
      cy.get('.choix_cp[cpnum="1"]').click({ timeout: 5000 });
      // Vérifier que la ville correspond
      cy.get('input[listitem="ville"]').should('have.value', cfg.commune.nomMajuscule);
      // Valider le formulaire
      cy.verifierFormulaire(typeForm.toUpperCase(), libelleStocke);
    });
});
