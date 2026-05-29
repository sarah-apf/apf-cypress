const { cfg } = require('../../support/test_config');

const typeForm = 'ODC';

const remplirResponsable1 = () => {
  cy.genererUtilisateurs().then(({ // récupérer les données de l'API
      R1
  }) => {
      const {
          civilite: civiliteR1,
          prenom: prenomR1,
          nom: nomR1,
          phone1: telR1,
          email: emailR1,
          birthdate: dateR1
      } = R1;
      cy.wrap(telR1).as('telR1'); // stocke le téléphone pour le récupérer plus tard
        // ========================
        // RESPONSABLE 1
        // ========================
        cy.contains('Valider').click({ force: true });
        cy.verifierErreur('Civilité');
        cy.get('#ODC_6').click();
        cy.contains('mat-option', civiliteR1).click();

        cy.contains('Valider').click({ force: true });
        cy.verifierErreur('Nom');
        cy.get('#ODC_7').type(nomR1);

        cy.contains('Valider').click({ force: true });
        cy.verifierErreur('Prénom');
        cy.get('#ODC_8').type(prenomR1);

        cy.contains('Valider').click({ force: true });
        cy.verifierErreur('Date de naissance');
        cy.get('#ODC_9 input').type('99/99/9999', { force: true });
        cy.contains('Valider').click({ force: true });
        cy.verifierErreur('Date de naissance');
        cy.get('#ODC_9 input').clear({ force: true }).type(dateR1, { force: true });
        cy.get('.cdk-overlay-backdrop').click({ force: true });

        cy.contains('Valider').click({ force: true });
        cy.verifierErreur('Courriel');
        cy.get('#ODC_12').type('abc');
        cy.contains('Valider').click({ force: true });
        cy.verifierErreur('Courriel');
        cy.get('#ODC_12').clear().type(emailR1);

        cy.contains('Valider').click({ force: true });
        //cy.wait(500);
        cy.verifierErreur('adresse');
        cy.saisirAdresseAvecControle('#ODC_23', '#mat-autocomplete-0');
    });
};

const remplirResponsable2 = (R1, avecEmail = true) => {
    cy.genererUtilisateurs().then(({
        R2
    }) => { //récupérer des données pour le R2
        const {
            civilite: civiliteR2,
            prenom: prenomR2,
            nom: nomR2,
            phone1: telR2,
            email: emailR2,
            birthdate: dateR2
        } = R2;
      cy.wrap(emailR2).as('emailR2');
      cy.wrap(telR2).as('telR2'); // stocke le téléphone pour le récupérer plus tard

        // ========================
        // RESPONSABLE 2
        // ========================
        cy.get('#ODC_14').click();
        cy.get('mat-option').contains(civiliteR2).click();
        cy.contains('Valider').click({ force: true });
        cy.verifierErreur('Nom');
        cy.get('#ODC_15').type(nomR2);

        cy.contains('Valider').click({ force: true });
        cy.verifierErreur('Prénom');
        cy.get('#ODC_16').type(prenomR2);

        cy.contains('Valider').click({ force: true });
        cy.verifierErreur('Date de naissance');
        cy.get('#input_ODC_17').type('99/99/9999', { force: true });
        cy.contains('Valider').click({ force: true });
        cy.verifierErreur('Date de naissance');
        cy.get('#input_ODC_17').clear({ force: true }).type(dateR2, { force: true });
        cy.get('.cdk-overlay-backdrop').click({ force: true });
        cy.saisirAdresseAvecControle('#ODC_33', '#mat-autocomplete-1');

        if (avecEmail) {
            cy.get('#ODC_20').type('test@yopmail.com');
            cy.contains('#toast-container .toast-warning', 'Ce courriel existe déjà').should('be.visible', { timeout: 5000 });
            //cy.wait(500);
            cy.get('#ODC_20').type('abc');
            cy.contains('Valider').click();
            cy.verifierErreur('Courriel');
            //cy.wait(500);
            cy.get('input#ODC_12').invoke('val').then(emailR1Val => {
                cy.get('#ODC_20').clear().type(emailR1Val);
            });
        }
    });
};

const ajouterEnfants = (nouvelEnfant = false) => {
    if (!nouvelEnfant) return;
    const nbEnfants = Cypress._.random(1, 3);
    Cypress._.times(nbEnfants, (i) => {
        cy.get('#ODC_44 button').click({ force: true });
        //cy.wait(500);
        cy.genererUtilisateurs().then(({ Enfant, Scolarise }) => {
            const utilisateur = Math.random() < 0.5 ? Enfant : Scolarise;
            if (!utilisateur) return;
            const { prenom, birthdate } = utilisateur;
            cy.contains('#ODC_84', 'Valider').click();
            cy.verifierErreur('Nom');
            cy.get('input#ODC_7').invoke('val').as('nomFam');
            cy.get('@nomFam').then((nomFam) => {
                cy.get('input#ODC_85').clear().type(nomFam, { force: true });
            });
            cy.contains('#ODC_84', 'Valider').click();
            cy.verifierErreur('Prénom');
            cy.get('input#ODC_49').clear().type(prenom, { force: true });
            cy.contains('#ODC_84', 'Valider').click();
            cy.verifierErreur('Date de naissance');
            cy.get('#ODC_50').dblclick();
            cy.get('#ODC_50 input').type('99/99/9999', { force: true });
            cy.get('.cdk-overlay-backdrop').click({ force: true });
            cy.contains('#ODC_84', 'Valider').click({ force: true });
            cy.verifierErreur('Date de naissance');
            cy.get('#ODC_50 input').clear({ force: true }).type(birthdate, { force: true });
            cy.get('#ODC_50 input').should('have.value', birthdate);
            cy.get('#ODC_51').contains('Valider').click({ force: true });
        });
    });
};


const scenarios = (nouvelEnfant = false) => {
    it(`Formulaire valide mono-parental${nouvelEnfant ? ' + enfants' : ''}`, () => {
            remplirResponsable1();
            ajouterEnfants(nouvelEnfant);
            cy.contains('Valider', { timeout: 50000 }).click({ force: true });
            cy.verifierErreur("pièces jointes obligatoires");
            cy.uploadRandomFile();
            cy.contains('Valider', { timeout: 50000 }).click({ force: true });
            cy.verifierErreur("Conditions générales");
            cy.get('#ODC_86 input[type="checkbox"]').check();
            cy.contains('Valider').click({ force: true });
            cy.verifierErreur('téléphone');
            cy.get('#ODC_10').type('123');
            cy.contains('Valider').click({ force: true });
            cy.verifierErreur('téléphone');
            cy.get('@telR1').then((telR1) => {
            cy.get('#ODC_10').clear().type(telR1);
          });
            cy.validerFormulaire();
    });

    it(`Formulaire valide bi-parental${nouvelEnfant ? ' + enfants' : ''}`, () => {
          remplirResponsable1();
          remplirResponsable2();
                ajouterEnfants(nouvelEnfant);
                cy.contains('Valider', { timeout: 50000 }).click({ force: true });
                cy.verifierErreur("pièces jointes obligatoires");
                cy.uploadRandomFile();
                cy.contains('Valider', { timeout: 50000 }).click({ force: true });
                cy.verifierErreur("Conditions générales");
                cy.get('#ODC_86 input[type="checkbox"]').check();
                cy.get('@emailR2').then((emailR2) => {
                    cy.get('#ODC_20').clear().type(emailR2);
                });
                cy.contains('Valider').click({ force: true });
                cy.verifierErreur('téléphone');
                cy.get('#ODC_10').type('123');
                cy.contains('Valider').click({ force: true });
                cy.verifierErreur('téléphone');
                cy.get('@telR1').then((telR1) => {
                cy.get('#ODC_10').clear().type(telR1);
              });
              cy.get('#ODC_18').type('123');
              cy.contains('Valider').click({ force: true });
              cy.verifierErreur('téléphone');
              cy.get('@telR2').then((telR2) => {
              cy.get('#ODC_18').clear().type(telR2);
            });
                cy.validerFormulaire();
            });
};

const formulaires = [
    { libelle: 'MAIL R2 OBLIGATOIRE - AUTO', type: 'mailObligatoire' },
    { libelle: 'MAIL R2 OBLIGATOIRE - MANUEL', type: 'mailObligatoire' },
    { libelle: 'MAIL R2 OPTIONNEL - AUTO', type: 'mailOptionnel' },
    { libelle: 'MAIL R2 OPTIONNEL - MANUEL', type: 'mailOptionnel' },
];


formulaires.forEach(({ libelle, type }) => {
    describe(`Ouverture de compte ${libelle}`, () => {
        beforeEach(() => {
            cy.naviguerFormulaire(libelle, typeForm);
            cy.pause();
            cy.get('.pf-title-sousTheme', { timeout: 50000 }).should('be.visible');
        });
        scenarios(false);
        scenarios(true);
    });
});

describe('Ouverture de compte - Usager connecté', () => {
    it('Formulaire invisible en mode connecté', () => {
        cy.visit(cfg.url.portailFamilles);
        cy.get('.btn_refuser_cookies', { timeout: 100000 }).click();
        cy.get('.fa-sign-in').click({ force: true });
        cy.connexionFamilleTest(cfg.familles.odc.id);
        //cy.wait(1000);
        cy.contains('Test auto').should('be.visible', {timeout:10000}).click({ force: true });
        cy.get('div')
            .contains('SBE AUTO - ODC')
            .closest('.pfac_containerCadre')
            .within(() => {
                cy.contains('.pfac_detailInfo', 'Ouverture de compte').should('not.exist');
            });
});
});
