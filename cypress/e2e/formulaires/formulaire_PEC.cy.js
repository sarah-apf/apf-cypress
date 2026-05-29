const { cfg } = require('../../support/test_config.js');

const typeForm = 'PEC';

const libelles = [
    "Préinscription à l'école - DERO_ON - NOUV_ENFANT_ON - MASQUE_ECOLE_PROPOSEE",
    "Préinscription à l'école - DERO_ON - NOUV_ENFANT_ON - AFFICHE_HORS_PERI",
    "Préinscription à l'école - DERO_ON - NOUV_ENFANT_ON - COURRIEL_OFF",
    "Préinscription à l'école - DERO_ON - NOUV_ENFANT_ON - NIV_SCO_MASQUE",
    "Préinscription à l'école - DERO_ON - NOUV_ENFANT_OFF - MASQUE_ECOLE_PROPOSEE",
    "Préinscription à l'école - DERO_ON - NOUV_ENFANT_OFF - AFFICHE_HORS_PERI",
    "Préinscription à l'école - DERO_ON - NOUV_ENFANT_OFF - COURRIEL_OFF",
    "Préinscription à l'école - DERO_ON - NOUV_ENFANT_OFF - NIV_SCO_MASQUE",
    "Préinscription à l'école - DERO_OFF - NOUV_ENFANT_ON - MASQUE_ECOLE_PROPOSEE",
    "Préinscription à l'école - DERO_OFF - NOUV_ENFANT_ON - AFFICHE_HORS_PERI",
    "Préinscription à l'école - DERO_OFF - NOUV_ENFANT_ON - COURRIEL_OFF",
    "Préinscription à l'école - DERO_OFF - NOUV_ENFANT_ON - NIV_SCO_MASQUE",
    "Préinscription à l'école - DERO_OFF - NOUV_ENFANT_OFF - MASQUE_ECOLE_PROPOSEE",
    "Préinscription à l'école - DERO_OFF - NOUV_ENFANT_OFF - AFFICHE_HORS_PERI",
    "Préinscription à l'école - DERO_OFF - NOUV_ENFANT_OFF - COURRIEL_OFF",
    "Préinscription à l'école - DERO_OFF - NOUV_ENFANT_OFF - NIV_SCO_MASQUE",
    "Préinscription à l'école - RESTRICTION_CP"
];

function calculerNiveau(birthdate) {
    const [day, month, year] = birthdate.split('/');
    const dob = new Date(+year, month - 1, +day);
    // Référence : 1er septembre 2025
    const ref = new Date(2025, 8, 1); // mois = 8 car 0-indexé
    let ageYears = ref.getFullYear() - dob.getFullYear();
    let ageMonths = ref.getMonth() - dob.getMonth();
    let ageDays = ref.getDate() - dob.getDate();
    // Si le jour n'est pas atteint → le mois n'est pas complet
    if (ageDays < 0) {
        ageMonths--;
    }
    // Si les mois deviennent négatifs → retrait d'une année
    if (ageMonths < 0) {
        ageYears--;
        ageMonths += 12;
    }
    const totalMonths = ageYears * 12 + ageMonths;
        if (totalMonths >= 9 * 12 + 9) return "CM2";
        if (totalMonths >= 8 * 12 + 9) return "CM1";
        if (totalMonths >= 7 * 12 + 9) return "CE2";
        if (totalMonths >= 6 * 12 + 9) return "CE1";
        if (totalMonths >= 5 * 12 + 9) return "CP";
        if (totalMonths >= 4 * 12 + 9) return "Grande section";
        if (totalMonths >= 3 * 12 + 9) return "Moyenne section";
        if (totalMonths >= 2 * 12 + 9) return "Petite section";
        if (totalMonths >= 1 * 12 + 9) return "Toute petite section";   
}

function checkAdressReadOnly() {
        cy.get('#PEC_14 input').each($input => {
        cy.wrap($input)
          .should('be.disabled')
          .and('have.attr', 'readonly');
        });
        cy.get('#PEC_14 mat-form-field')
          .should('have.class', 'mat-form-field-disabled');
}

describe("Formulaire Préinscription à l’école", () => {
  Object.values(cfg.familles.pec).forEach((famille) => {
        libelles.forEach(libelle => {
            it(`Famille ${famille.type} - ${libelle}`, () => {
                const derogOn = libelle.includes('DERO_ON');
                const newChild = libelle.includes('NOUV_ENFANT_ON');
                const options = {
                    MASQUERECOLE: libelle.includes('MASQUE_ECOLE_PROPOSEE'),
                    SELETABAFF: libelle.includes('AFFICHE_HORS_PERI'),
                    COURRIEL: libelle.includes('COURRIEL_OFF'),
                    MASQUERNIV: libelle.includes('NIV_SCO_MASQUE'),
                    RESTRICTCP: libelle.includes('RESTRICTION_CP')
                };
                
                cy.naviguerFormulaire(libelle, typeForm);
                cy.connexionFamilleTest(famille.id);
                
                // RESTRICTION CP
                if (options.RESTRICTCP) {
                    if (famille.type === 'HC') {
                        cy.get('i.iconAccessDenied', { timeout: 100000 }).should('be.visible');
                        return;
                    } else {
                        cy.get('.pf-title-sousTheme', { timeout: 100000 }).should('be.visible');
                        return;
                    }
                }
                
                cy.get('.pf-title-sousTheme', { timeout: 100000 }).should('be.visible');
                
                // NOUVEL ENFANT
                if (newChild) {
                    cy.contains('button', 'Ajouter un enfant').should('be.visible').click({timeout: 10000});
                    cy.get('#PEC_75 mat-select').should('be.visible', { delay: 500 });
                    cy.wait(2000);
                    cy.get('#PEC_28').should('be.visible', {timeout:5000}).click();
                    cy.verifierErreur("Sexe");
                    cy.get('#PEC_75 mat-select').filter(':visible').click({ force: true });
                    cy.genererUtilisateurs().then(({ Scolarise }) => {
                        const { sexe, birthdate, prenom, nom } = Scolarise;
                        checkAdressReadOnly();
                        cy.contains('mat-option', sexe).click({ force: true, timeout: 50000 });
                        cy.get('#PEC_28').click();
                        cy.verifierErreur("pièces jointes obligatoires");
                        cy.uploadRandomFile();
                        cy.get('#PEC_28').click();
                        if (!options.MASQUERECOLE) {
                            if (options.MASQUERNIV) {
                                cy.verifierErreur("Merci de vérifier la validité du champ 'Votre école d'affectation est'");
                                cy.get('#PEC_13').dblclick({ force: true });
                                cy.get('#input_PEC_13').type(birthdate, { force: true });
                                cy.get('.cdk-overlay-backdrop').click({ force: true });
                                cy.get('#PEC_28').click();
                                if (famille.type === 'HC' && !options.SELETABAFF) {
                                    cy.verifierErreur("Merci de vérifier la validité du champ 'Votre école d'affectation est'");
                                    return;
                                }
                            }
                        }
                        if (!options.MASQUERNIV) {
                            cy.verifierErreur("niveau scolaire");
                            cy.get('#PEC_25 mat-select').click({ force: true });
                            cy.get('#mat-select-0-panel mat-option')
                              .contains('CP')
                              .click({ force: true });
                            cy.get('#PEC_28').click();
                        }
                        if (famille.type === 'HC' && !options.SELETABAFF && options.MASQUERECOLE) {
                          cy.verifierErreur("nom");
                          cy.get('#PEC_11 input').type(nom, { force: true });
                          cy.get('#PEC_28').click();
                          cy.verifierErreur("prénom");
                          cy.get('#PEC_12 input').type(prenom, { force: true });
                          cy.get('#PEC_28').click();
                          cy.verifierErreur("date de naissance");
                          cy.get('#PEC_13').dblclick({ force: true });
                          cy.get('#input_PEC_13').type(birthdate, { force: true });
                          cy.get('.cdk-overlay-backdrop').click({ force: true });
                          cy.get('#PEC_28').click();
                          cy.verifierErreur("La validation est impossible sans école d'affectation");
                          return;
                        }
                        if (famille.type === 'HC' && !options.SELETABAFF && !options.MASQUERECOLE) {
                          cy.verifierErreur("Merci de vérifier la validité du champ 'Votre école d'affectation est'");
                            return;
                        }
                        cy.verifierErreur("nom");
                        cy.get('#PEC_11 input').type(nom, { force: true });
                        cy.get('#PEC_28').click();
                        cy.verifierErreur("prénom");
                        cy.get('#PEC_12 input').type(prenom, { force: true });
                        if (!options.MASQUERNIV) {
                            cy.get('#PEC_28').click();
                            cy.verifierErreur("date de naissance");
                            cy.get('#PEC_13').dblclick({ force: true });
                            cy.get('#input_PEC_13').type(birthdate, { force: true });
                            cy.get('.cdk-overlay-backdrop').click({ force: true });
                            cy.wait(1000);
                            cy.get('#PEC_25 mat-select span.mat-mdc-select-min-line')
                                .should('be.visible', {timeout:10000})
                                .invoke('text')
                                .then(selectedLevel => {
                                    const expectedLevel = calculerNiveau(birthdate);
                                    cy.log("Niveau affiché  :", selectedLevel.trim());
                                    cy.log("Niveau attendu :", expectedLevel);
                                    expect(selectedLevel.trim()).to.eq(expectedLevel);
                                });
                        }
                    });
                } else {
                    cy.contains('button', 'Inscrire').click({ force: true });
                    checkAdressReadOnly();                  
                    if (famille.type === 'HC') {
                        cy.get('button#PEC_28').should('be.visible').click({ force: true });                                                    
                        cy.verifierErreur("pièces jointes obligatoires");
                        cy.uploadRandomFile();
                    } else if (!options.MASQUERECOLE) {//Les vérifications des familles HC se fait dans le bloc isDerog
                        cy.get('#PEC_26 mat-select', { timeout: 20000 })
                            .should('be.visible')
                            .should('not.be.disabled')
                            .then($select => {
                                const selectId = $select.attr('id');
                                const panelId = `#${selectId}-panel`;
                                cy.wrap($select)
                                .scrollIntoView()
                                .click();
                                cy.get(panelId, { timeout: 20000 })
                                  .should('be.visible');
                                if (options.SELETABAFF) {
                                    cy.selectRandomOption(panelId);
                                }
                            });
                    }
                }
                cy.wait(500);
                
                // DEROGATION
                if (derogOn) {
                    cy.get('button#PEC_29').should('be.visible', {timeout:10000}).click({ force: true });
                    if (!newChild && famille.type !== 'HC') {
                        cy.verifierErreur("pièces jointes obligatoires");
                        cy.uploadRandomFile();
                        cy.get('button#PEC_29').should('be.visible').click({ force: true });
                    }
                    if (famille.type === 'HC' && !options.MASQUERECOLE && !options.SELETABAFF) {
                        cy.verifierErreur("Merci de vérifier la validité du champ 'Votre école d'affectation est'");
                        return;
                    }
                    if (famille.type === 'HC' && !options.SELETABAFF) {
                        cy.verifierErreur("La dérogation est impossible sans école d'affectation");
                        return;
                    }
                    cy.get('#PEC_33').should('be.visible', {timeout:5000});
                    cy.get('button#PEC_55').click({ force: true });
                    cy.verifierErreur("Ecole demandée");
                    cy.get('#PEC_36 #mat-select-value-7').click({ force: true });
                    cy.selectRandomOption('#mat-select-6-panel');
                    cy.get('#PEC_37 mat-select').click({ force: true });
                    cy.selectRandomOption('#mat-select-8-panel');
                    cy.get('button#PEC_55').click({ force: true });
                    cy.verifierErreur("Motif de votre dérogation");
                    cy.get('#PEC_38 mat-select').click({ force: true });
                    cy.selectRandomOption('#mat-select-10-panel');
                    cy.get('#PEC_39 input').click({ force: true }).clear()
                        .type('test cypress éàçé&c', { force: true });
                    cy.get('button#PEC_55').click({ force: true });
                } else { // PAS DE DEROGATION
                    cy.get('button#PEC_28').click({ force: true });
                    if (!newChild && famille.type !== 'HC') {
                        cy.verifierErreur("pièces jointes obligatoires");
                        cy.uploadRandomFile();
                        cy.get('button#PEC_28').should('be.visible').click({ force: true });
                    }
                    if (famille.type === 'HC') {
                        if (!options.MASQUERECOLE && !options.SELETABAFF) {
                            cy.verifierErreur("Merci de vérifier la validité du champ 'Votre école d'affectation est'");
                            return;
                        }
                        if (options.MASQUERECOLE || !options.SELETABAFF) {
                            cy.verifierErreur("La validation est impossible sans école d'affectation");
                            return;
                        }
                    }
                  }
                        cy.wait(5000);
                        cy.get('button#PEC_53').click({ force: true });
                        cy.get('.toast-success').should('be.visible', { timeout: 50000 });
            });
        });
    });
});
