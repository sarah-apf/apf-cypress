const { cfg } = require('../../support/test_config');

const typeForm = 'DPC';

// Fonctions Utilitaires
const remplirResponsable = (idBase, responsable, panelId, autoId) => {
    const {
        civilite,
        prenom,
        nom,
        phone1,
        phone2,
        phone3,
        email,
        birthdate
    } = responsable;
    cy.get(`#DPC_${idBase}`).click(); // Civilité
    cy.get('mat-option').contains(civilite).click();
    cy.get(`#DPC_${idBase + 1} input`).type(nom); // Nom
    cy.get(`#DPC_${idBase + 2} input`).type(prenom); // Prénom
    cy.get(`#DPC_${idBase + 3}`).dblclick({
        force: true
    });
    cy.get(`#DPC_${idBase + 3} input`).type(birthdate, {
        force: true
    });
    cy.get('.cdk-overlay-backdrop').click({
        force: true
    });
    cy.get(`#DPC_${idBase + 4} input`).type(phone1);
    cy.get(`#DPC_${idBase + 5} input`).type(phone2);
    cy.get(`#DPC_${idBase + 6} input`).type(phone3);
    cy.get(`#DPC_${idBase + 7} input`).type(email);
    cy.get(`#DPC_${idBase + 8}`).click(); // CSP ou Situation pro
    cy.selectRandomOption(panelId);
    cy.saisirAdresseAvecControle(`#DPC_${idBase + 9}`, autoId);
};

const remplirResponsable1 = () => {
    cy.get('.pf-title-sousTheme', {
        timeout: 100000
    }).should('be.visible');
    cy.genererUtilisateurs().then(({
        R1
    }) => {
        remplirResponsable(7, R1, '#mat-select-2-panel', '#mat-autocomplete-0');
    });
};

const remplirResponsable2 = () => {
    cy.genererUtilisateurs().then(({
        R2
    }) => {
        remplirResponsable(26, R2, '#mat-select-6-panel', '#mat-autocomplete-1');
    });
};

const sitFam = () => {
    cy.get('#DPC_45').click();
    const panels = ['#mat-select-4-panel', '#mat-select-8-panel', '#mat-select-20-panel', '#mat-select-32-panel', '#mat-select-36-panel'];
    // Boucle sur les panels pour trouver celui visible
    cy.wrap(panels).each((selector) => {
        cy.get('body').then(($body) => {
            if ($body.find(selector).is(':visible')) {
                cy.selectRandomOption(selector);
            }
        });
    });
    cy.contains('Suivant').click({
        force: true
    });
};

// ======================
// Fonctions Enfant
// ======================

const remplirEnfant = () => {
    cy.get('@nomFam').then((nomFam) => {
        cy.genererUtilisateurs().then(({
            Enfant
        }) => {

            const {
                sexe,
                birthdate,
                prenom,
            } = Enfant;

            cy.get('#DPC_54 input').type(nomFam);
            cy.get('#DPC_55 input').type(prenom);
            cy.get('#DPC_154').click();
            cy.get('mat-option').contains(sexe).click();
            cy.get('#DPC_56').dblclick();
            cy.get('#DPC_56 input').type(birthdate, {
                force: true
            });
            cy.get('.cdk-overlay-backdrop').click({
                force: true
            });
            cy.get('#DPC_60', {
                timeout: 10000
            }).should('be.visible').click();
            if (texteSousTheme === 'crechesJours') {
                listeCrechesJours();
            } else if (texteSousTheme === 'modesTypes') {
                modesAccueilTypes();
            }

            validerFormulaireDPC();
        });
    });
};

const nouvelEnfant = (famMono) => {
    cy.get('@nomFam').then((nomFam) => {
        cy.genererUtilisateurs().then(({
            Enfant
        }) => {

            const {
                sexe,
                birthdate,
                prenom,
            } = Enfant;

            cy.get('body').then(($body) => {
                if ($body.find('#DPC_182 table').length) {
                    cy.get('button#DPC_187').click();
                    cy.get('#DPC_188 input').type(nomFam);
                    cy.get('#DPC_189 input').type(prenom);
                    cy.get('#DPC_190').click();
                    cy.get('mat-option').contains(sexe).click();
                    cy.get('#DPC_191').dblclick();
                    cy.get('#DPC_191 input').type(birthdate, {
                        force: true
                    });
                    cy.get('.cdk-overlay-backdrop').click({
                        force: true
                    });
                    cy.get('#DPC_197', {
                        timeout: 10000
                    }).should('be.visible').click();
                } else {
                    cy.get('#DPC_54 input').type(nomFam);
                    cy.get('#DPC_55 input').type(prenom);
                    cy.get('#DPC_154').click();
                    cy.get('mat-option').contains(sexe).click();
                    cy.get('#DPC_56').dblclick();
                    cy.get('#DPC_56 input').type(birthdate, {
                        force: true
                    });
                    cy.get('.cdk-overlay-backdrop').click({
                        force: true
                    });
                    cy.get('#DPC_60', {
                        timeout: 10000
                    }).should('be.visible').click();
                }
            });
            if (texteSousTheme === 'crechesJours') {
                listeCrechesJours();//famMono ? 2 : 1);
                cy.selectRandomRadio('#DPC_96 input');
            } else if (texteSousTheme === 'modesTypes') {
                modesAccueilTypes();
                cy.selectRandomRadio('#DPC_96 input');
            }
            validerFormulaireDPC();
        });
    });
};

const genererDateAdm = () => {
    cy.get('#DPC_74').scrollIntoView().dblclick({
        force: true
    }, {
        timeout: 10000
    });
    cy.generateRandomFutureDate().then((dateAdmission) => {
        cy.get('#DPC_74 input').type(dateAdmission, {
            force: true
        });
    });
    cy.get('.cdk-overlay-backdrop').click({
        force: true
    });
}

// ======================
// Fonctions Choix Crèche & Modes
// ======================

const listeCrechesJours = () => {
    //Sélection de la ville si nécessaire
    if (libelleStocke.includes('VILLE')) {
      cy.get('#DPC_204 mat-select').then($select => {
        cy.wrap($select).find('.mat-mdc-select-value-text span').invoke('text').then(valeur => {
          if (!valeur.trim()) {
            cy.get('div[role="listbox"]:visible')
              .invoke('attr', 'id')
              .then(panelId => cy.selectRandomOption(`#${panelId}`));
          } else {
            cy.log(`Ville déjà sélectionnée : ${valeur}`);
          }
          cy.wait(500);
          cy.get('#DPC_157 mat-select').click({ force: true });
          cy.verifierLibellesVille(valeur);
          cy.get('body').click({ force: true });
            });
        });
    }
    // Sélection des crèches
    const creches = ['#DPC_157 mat-select', '#DPC_158 mat-select', '#DPC_159 mat-select', '#DPC_160 mat-select'];
    cy.wait(1000);
    cy.wrap(creches).each((selector, index) => {
        cy.get('body').then($body => {
            const el = $body.find(selector);
            if (el.length && el.is(':visible')) {
                // On clique uniquement si présent et visible
                cy.get(selector).click({
                    force: true
                });
                cy.get('div[role="listbox"]:visible')
                    .invoke('attr', 'id')
                    .then(panelId => cy.selectRandomOption(`#${panelId}`));
            }
        });
    });

    // Sélection des jours de fréquentation
    cy.get('.containerDay').then($els => {
        const nbToCheck = Cypress._.random(1, 5);
        const indexes = Cypress._.sampleSize([...Array($els.length).keys()], nbToCheck);
        indexes.forEach(i => cy.wrap($els[i]).click());
    });
    genererDateAdm();
};

const modesAccueilTypes = () => {
    cy.selectRandomCheckboxes('#DPC_150 .mdc-checkbox__native-control');
    cy.selectRandomRadio('#DPC_149 input');
    genererDateAdm();
};

const gererAdressesIncompletesDPC = () => {
    const lireErreur = () => {
        return cy.get('body').then($body =>
            $body.find('#toast-container .toast-error').text()
        );
    };

    // Tentative initiale
    cy.contains('Suivant').click({
        force: true
    });
    cy.wait(3000);

    lireErreur().then(message => {

        if (!message.includes('adresse complète')) {
            cy.log('Aucune adresse invalide');
            return;
        }

        // ----- RESPONSABLE 1 -----
        if (message.includes('responsable 1')) {
            cy.log('Correction adresse R1');
            cy.corrigerAdresse('#input_DPC_16', '#mat-autocomplete-0');

            cy.contains('Suivant').click({
                force: true
            });
            cy.wait(3000);
        }

        // Relecture après correction R1
        lireErreur().then(messageApresR1 => {

            if (
                messageApresR1.includes('adresse complète') &&
                messageApresR1.includes('responsable 2')
            ) {
                cy.log('Correction adresse R2');
                cy.corrigerAdresse('#input_DPC_35', '#mat-autocomplete-1');

                cy.contains('Suivant').click({
                    force: true
                });
                cy.wait(3000);
            }
        });
    });
};

const validerFormulaireDPC = () => {
    cy.contains('Valider').click({
        force: true
    });
    cy.verifierErreur("pièces jointes obligatoires");
    cy.uploadRandomFile();
    cy.contains('Valider').click({
        force: true
    });
    cy.verifierErreur("conditions générales");
    cy.get('#DPC_153 input').check()
    cy.get('#DPC_153 input').should('be.checked');
    cy.contains('Valider').click({
        force: true
    });
    cy.contains('.toast-success', 'SUCCES').should('be.visible', {
        timeout: 50000
    });
};

const scenarios = () => {
    //Scenario de test pour un  formulaire avec connexion et ajout d'un enfant à la famille
    it('Formulaire connecté valide avec les deux responsables et les emails renseignés', () => {
        cy.get('.fa-sign-in').click({
            force: true
        });
        cy.connexionFamilleTest(cfg.familles.dpc.biparentale.id);
        cy.wait(5000);
        cy.get('.pf-title-sousTheme', {
                timeout: 100000
            })
            .should('be.visible')
            .invoke('text')
            .then((titre) => {
                cy.get('#DPC_8 input')
                    .invoke('val')
                    .as('nomFam');
                cy.get('#DPC_45').click();
                // Boucle sur les panels pour trouver celui visible
                const panels = ['#mat-select-4-panel', '#mat-select-8-panel', '#mat-select-20-panel', '#mat-select-32-panel', '#mat-select-36-panel'];
                cy.wrap(panels).each((selector) => {
                    cy.get('body').then(($body) => {
                        if ($body.find(selector).is(':visible')) {
                            cy.selectRandomOption(selector);
                        }
                    });
                });
                cy.contains('Suivant').click({
                    force: true
                });
                nouvelEnfant(false);
            });
    });

    //Scenario de test pour un  formulaire avec connexion et ajout d'un enfant à la famille
    it('Formulaire connecté valide avec un seul responsable et l\'email renseigné', () => {
        cy.get('.fa-sign-in').click({
            force: true
        });
        cy.connexionFamilleTest(cfg.familles.dpc.monoparentale.id);
        cy.wait(5000);
        cy.get('.pf-title-sousTheme', {
                timeout: 100000
            })
            .should('be.visible')
            .invoke('text')
            .then((titre) => {
                cy.get('#DPC_8 input')
                    .invoke('val')
                    .as('nomFam');
                cy.get('#DPC_45').click();
                const panels = ['#mat-select-4-panel', '#mat-select-8-panel', '#mat-select-20-panel', '#mat-select-32-panel', '#mat-select-36-panel'];
                // Boucle sur les panels pour trouver celui visible
                cy.wrap(panels).each((selector) => {
                    cy.get('body').then(($body) => {
                        if ($body.find(selector).is(':visible')) {
                            cy.selectRandomOption(selector);
                        }
                    });
                });
                cy.contains('Suivant').click({
                    force: true
                });
                nouvelEnfant(true);
            });
    });

    it('Formulaire connecté valide HC avec les deux responsables et les emails renseignés', () => {
        cy.get('.fa-sign-in').click({
            force: true
        });
        cy.connexionFamilleTest(cfg.familles.dpc.biparentaleHC.id);
        cy.wait(5000);
        cy.get('.pf-title-sousTheme').should('be.visible', {
            timeout: 100000
        });
        cy.get('#DPC_8 input')
            .invoke('val')
            .as('nomFam');
        cy.get('#DPC_45').click();
        const panels = ['#mat-select-4-panel', '#mat-select-8-panel', '#mat-select-20-panel', '#mat-select-32-panel', '#mat-select-36-panel'];

        // Boucle sur les panels pour trouver celui visible
        cy.wrap(panels).each((selector) => {
            cy.get('body').then(($body) => {
                if ($body.find(selector).is(':visible')) {
                    cy.selectRandomOption(selector);
                }
            });
        });
        cy.contains('Suivant').click({
            force: true
        });
        nouvelEnfant(false);
    });

    //Scenario de test pour un  formulaire avec connexion et ajout d'un enfant à la famille
    it('Formulaire connecté valide HC avec un seul responsable et l\'email renseigné', () => {
        cy.get('.fa-sign-in').click({
            force: true
        });
        cy.connexionFamilleTest(cfg.familles.dpc.horsCommune.id);
        cy.wait(5000);
        cy.get('.pf-title-sousTheme', {
                timeout: 100000
            })
            .should('be.visible')
            .invoke('text')
            .then((titre) => {
                cy.get('#DPC_8 input')
                    .invoke('val')
                    .as('nomFam');
                cy.get('#DPC_45').click();
                const panels = ['#mat-select-4-panel', '#mat-select-8-panel', '#mat-select-20-panel', '#mat-select-32-panel', '#mat-select-36-panel'];
                // Boucle sur les panels pour trouver celui visible
                cy.wrap(panels).each((selector) => {
                    cy.get('body').then(($body) => {
                        if ($body.find(selector).is(':visible')) {
                            cy.selectRandomOption(selector);
                        }
                    });
                });
                cy.contains('Suivant').click({
                    force: true
                });
                nouvelEnfant(true);
            });
    });

    //Scenario de test pour un formulaire sans connexion avec un seul responsable
    it('Formulaire non-connecté avec uniquement le Responsable 1', () => {
        remplirResponsable1();
        cy.get('#DPC_8 input')
            .invoke('val')
            .as('nomFam');
        sitFam();
        //	cy.adresseIncomplete('#input_DPC_16', '#mat-autocomplete-0');
        gererAdressesIncompletesDPC();
        remplirEnfant();
    });

    //Scenario de test pour un formulaire sans connexion avec deux responsbales
    it('Formulaire non connecté valide avec les deux responsables', () => {
        remplirResponsable1();
        cy.get('#DPC_8 input')
            .invoke('val')
            .as('nomFam');
        remplirResponsable2();
        sitFam();
        gererAdressesIncompletesDPC();
        remplirEnfant();
    });

    // Scénario de test pour un formulaire sans connexion et test des messages d'erreurs
    it('Formulaire non connecté avec erreurs', () => {
        cy.genererUtilisateurs().then((donnees) => {
            const {
                civilite: civiliteR1,
                email: emailR1,
                phone1: phone1R1,
                birthdate: dateR1,
                prenom: prenomR1,
                nom: nomR1
            } = donnees.R1;
            const {
                civilite: civiliteR2,
                email: emailR2,
                phone1: phone1R2,
                birthdate: dateR2,
                prenom: prenomR2,
                nom: nomR2
            } = donnees.R2;
            cy.get('#DPC_7').click(); // Civilité R1
            cy.get('mat-option')
                .contains(civiliteR1) // "Monsieur" ou "Madame"
                .click(); // sélectionne l'option correspondante
            cy.get('#DPC_26').click(); // Civilité R2
            cy.get('mat-option')
                .contains(civiliteR2) // "Monsieur" ou "Madame"
                .click(); // sélectionne l'option correspondante
            cy.contains('Suivant').click({
                force: true
            });
            cy.verifierErreur("Nom");

            cy.get('#DPC_8 input').type(nomR1); // Remplir le nom R1
            cy.contains("Suivant").click({
                force: true
            });
            cy.verifierErreur("Prénom");
            cy.get('#DPC_9 input').type(prenomR1); // Remplir le prénom R1
            cy.contains("Suivant").click({
                force: true
            });
            cy.verifierErreur("Date de naissance");
            cy.get('#DPC_10').dblclick({
                force: true
            }); // Remplir la date de naissance R1
            cy.get('#DPC_10 input').type(dateR1, {
                force: true
            }); // Date naissance pour R1
            cy.get('.cdk-overlay-backdrop').click({
                force: true
            });
            cy.contains("Suivant").click({
                force: true
            });
            cy.verifierErreur("Courriel");
            cy.get('#DPC_14 input').type(emailR1); // Courriel pour R1
            cy.contains("Suivant").click({
                force: true
            });
            cy.verifierErreur("Situation professionnelle");
            cy.get('#DPC_15').click(); // Remplir la CSP du R1
            cy.selectRandomOption('#mat-select-2-panel');
            cy.contains("Suivant").click({
                force: true
            });
            cy.verifierErreur("adresse");
            cy.saisirAdresseAvecControle('#DPC_16', '#mat-autocomplete-0');
            cy.contains("Suivant").click({
                force: true
            });
            cy.verifierErreur("Nom");
            cy.get('#DPC_27 input').type(nomR2); // Remplir le nom R2
            cy.contains("Suivant").click({
                force: true
            });
            cy.verifierErreur("Prénom");
            cy.get('#DPC_28 input').type(prenomR2); // Remplir le prénom R2
            cy.contains('Suivant').click({
                force: true
            });
            cy.verifierErreur("Date de naissance");
            cy.get('#DPC_29').dblclick({
                force: true
            }); // Remplir la date de naissance R2
            cy.get('#DPC_29 input').type(dateR2, {
                force: true
            }); // Date naissance pour R2
            cy.get('.cdk-overlay-backdrop').click({
                force: true
            });
            cy.contains('Suivant').click({
                force: true
            });
            cy.verifierErreur("Courriel");
            cy.get('#DPC_33 input').type(emailR2); // Courriel pour R2
            cy.contains('Suivant').click({
                force: true
            });
            cy.verifierErreur("adresse");
            cy.saisirAdresseAvecControle('#DPC_35', '#mat-autocomplete-1')
            cy.contains('Suivant').click({
                force: true
            });
            cy.verifierErreur("Situation familiale");
            sitFam(); // Remplir la situation familiale
            cy.contains('Suivant').click({
                force: true
            });
            cy.get('#DPC_8 input')
                .invoke('val')
                .as('nomFam');
            cy.verifierErreur("numéro de téléphone");
            cy.get('#DPC_12 input').type(phone1R1); // Remplir un numéro pour R1
            cy.get('#DPC_30 input').type(phone1R2); // Remplir un numéro pour R2
            cy.contains("Suivant").click({
                force: true
            });
            gererAdressesIncompletesDPC();
            remplirEnfant();
        });
    });
}
// ======================
// Paramétrage & Boucle sur formulaires
// ======================

let texteSousTheme;
let libelleStocke;

const formulaires = [/*{
        texteSousTheme: 'crechesJours',
        libelle: 'CRECHES ET JOURS - VILLE'
    },
    {
        texteSousTheme: 'crechesJours',
        libelle: 'CRECHES ET JOURS - SERVICE'
    },*/
    {
        texteSousTheme: 'modesTypes',
        libelle: 'MODES ET TYPES'
    }
];

formulaires.forEach(({
    texteSousTheme: sousTheme,
    libelle
}) => {
    describe(`Demande de place en crèche - ${libelle}`, () => {
        beforeEach(() => {
            cy.naviguerFormulaire(libelle, typeForm);
            cy.get('.pf-title-sousTheme', {
                timeout: 100000
            }).should('be.visible');
            texteSousTheme = sousTheme;
            libelleStocke = libelle;
        });
        scenarios();
    });
  });

    describe('Formulaire connexion obligatoire', () => {
        const libelleAuth = 'Demande de place en crèche MODES ET TYPES - MODE CONNECTÉ'

    beforeEach(() => {
        cy.clearCookies();
        cy.clearLocalStorage();
    });

    it('clic formulaire non connecté → login → accès formulaire après connexion', () => {
        cy.clearCookies();
        cy.clearLocalStorage();
        cy.naviguerFormulaire(libelleAuth, typeForm);
        
        // vérifie le blocage
        cy.location('pathname').should('include', 'login');
        cy.connexionFamilleTest(cfg.familles.dpc.biparentaleHC.id);
        cy.get('.pf-title-sousTheme', { timeout: 100000 })
          .should('be.visible');
    });

    it('affiche le sous thème si connecté', () => {
        cy.visit(cfg.url.portailFamilles);
        cy.get('.fa-sign-in').click({
            force: true
        });
        cy.connexionFamilleTest(cfg.familles.dpc.biparentaleHC.id);
        cy.naviguerFormulaire(libelleAuth, typeForm);
        cy.get('.pf-title-sousTheme', { timeout: 100000 })
        .should('be.visible');
    });
});