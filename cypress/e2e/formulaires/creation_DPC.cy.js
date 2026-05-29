const { cfg } = require('../../support/test_config');

describe('Demande de place en crèche - Création de formulaire', () => {
  const typeForm = 'dpc';
  beforeEach(() => {
    cy.loginAXEL();
    cy.visit(cfg.urlFormulaire(typeForm, 'gererSousThemes.php'));
  });

  const parametrage = (crechesJours = true, selectionType = '', authObligatoire=false) => {
    // Construction du libellé dynamique
    const libelleBase = crechesJours
      ? `Demande de place en crèche CRECHES ET JOURS`
      : `Demande de place en crèche MODES ET TYPES`;

    // Si on a une sélection "Ville" ou "Service", on l’ajoute au libellé
    const libelle = [
        libelleBase,
        selectionType ? selectionType.toUpperCase() : null,
        authObligatoire ? 'MODE CONNECTÉ' : null
      ]
  .filter(Boolean)
  .join(' - ');

    cy.get('[data-bind="textInput:com_detail_lib"]')
      .should('have.value', 'Demande de place en crèche')
      .clear()
      .type(libelle);
    cy.get('#check_integr_auto')
      .check({ force: true })
      .should('be.checked');
    if (authObligatoire) {
        cy.get('#check_auth_oblig')
            .uncheck({ force: true })
            .should('not.be.checked');
          } else {
            cy.get('#check_auth_oblig')
               .should('be.checked');
}
    cy.parametresGeneraux();
    cy.get('#ong_0').click();
    cy.get('.anref').clear().type('2025');
    cy.get('#bloc_0 .coldon10 input.TextBox.text_xl_long[value=""]').type('DPC CYPRESS');
    cy.setTinyMCEContent('mce_12', '<p>DPC CYPRESS </p> <p> [FAMILLE] Identifiant de la famille </p> <p> [IDENTIFIANT] Identifiant du Responsable demandeur </p> <p> [CIVILITE_R1] Civilité du Responsable 1 </p> <p> [PRENOM_R1] Prénom du Responsable 1 </p> <p> [NOM_R1] Nom du Responsable 1 </p> <p> [TELEPHONE_R1] Numéro de téléphone fixe du Responsable 1</p> <p> [EMAIL_R1] Courriel du Responsable 1 </p> <p>[ADRESSE_R1] Adresse du Responsable 1 </p> <p>[CIVILITE_R2] Civilité du Responsable 2 </p> <p>  [PRENOM_R2] Prénom du Responsable 2 </p> <p> [NOM_R2] Nom du Responsable 2 </p> <p> [TELEPHONE_R2] Numéro de téléphone fixe du Responsable 2 </p> <p> [EMAIL_R2] Courriel du Responsable 2 </p> <p> [ADRESSE_R2] Adresse du Responsable 2</p> <p> [CIVILITE] Civilité du Responsable qui s‘est connecté </p> <p>[PRENOM] Prénom du Responsable qui s‘est connecté</p> <p> [NOM] Nom du Responsable qui s‘est connecté </p> <p> [DATE_DEBUT_ENTREE] Date de début de la période d\'entrée souhaitée </p> <p> [DATE_FIN_ENTREE] Date de fin de la période d\'entrée souhaitée</p> <p>  [CRECHES_DEMANDEES] Crèches souhaitées</p> <p>  [ENFANT] Nom et prénom de l\'enfant</p>'); //corps du mail
    cy.get('#ong_1').click();
    cy.checkParametragePJ();
    return cy.wrap(libelle);
  };

  const choixService = () => {
    cy.get('#ong_3').click();
    cy.get('select[typelist="tousservices"]')
      .select(cfg.service)
      .should('contain', cfg.service);
  };

  const scenarios = [
    { crechesJours: true,  label: 'jours de fréquentation (Ville)', selectionType: 'Ville', authObligatoire: false },
    { crechesJours: true,  label: 'jours de fréquentation (Service)', selectionType: 'Service', authObligatoire: false },
    { crechesJours: false, label: 'modes et types', authObligatoire: false  },
    { crechesJours: false, label: 'modes et types mode connecté', authObligatoire: true  },
  ];

  scenarios.forEach(({ crechesJours, label, selectionType, authObligatoire }) => {
    it(`Création du formulaire DPC ${label}`, () => {
      parametrage(crechesJours, selectionType, authObligatoire).then((libelleStocke) => {
      cy.get('#ong_2').click(); // Onglet "Fréquentations"

      if (crechesJours) {
        // CAS CRECHES ET JOURS
        cy.get('input[name="rad_2"]')
          .last()
          .should('have.prop', 'checked', true);

        cy.get('.coldon7.left .fo_checkvisible').then((casesVisibles) => {
          const visibles = casesVisibles.toArray();
          for (let i = 0; i < 5 && i < visibles.length; i++) {
            cy.wrap(visibles[i]).should('be.checked');
          }
        });

        cy.get('.coldon7.left .fo_checkouvert').then((casesOuvertes) => {
          const ouvertes = casesOuvertes.toArray();
          for (let i = 0; i < 5 && i < ouvertes.length; i++) {
            cy.wrap(ouvertes[i]).should('be.checked');
          }
        });

        cy.get('input[name="rad_3"]')
          .first()
          .check({ timeout: 10000 });

          //Sélection du type de liste (Ville ou Service)
          if (selectionType) {
            cy.log(`Sélection du type : ${selectionType}`);
            cy.get('.items .d_ligne').contains(selectionType)
              .parents('.d_ligne')
              .find('input[scanitem="fo_check"]')
              .check({ force: true })
              .should('be.checked');

        cy.get('select[scan="fo_val"][typelist="nbcrechemax"]')
          .select('4')
          .should('have.value', '4');

        cy.get('#div_lstcreches', { timeout: 10000 })
          .should('exist')
          .and('be.visible');

        cy.get('#checkAll[cible="lstcreches"]', { timeout: 10000 })
          .click({ force: true });

        cy.get('#div_lstcreches tbody tr[id^="lstcreches_"] input[type="checkbox"]')
          .each(($checkbox) => {
            cy.wrap($checkbox).should('be.checked');
          });
          // si Service, on appelle la fonction choixService()
          if (selectionType === 'Service') {
            choixService();
          }
        }
      } else {   // CAS MODES ET TYPES
        cy.get('input[name="rad_2"]')
          .first()
          .check({ timeout: 10000 });

        cy.get('#div_modaccueil', { timeout: 10000 })
          .should('exist')
          .and('be.visible');

        cy.get('#checkAll[cible="modaccueil"]', { timeout: 10000 })
          .click({ force: true });

        cy.get('#div_modaccueil #lst_typact tbody tr[id^="modaccueil_"] input[type="checkbox"]')
          .each(($checkbox) => {
            cy.wrap($checkbox).should('be.checked');
          });

        cy.get('input[name="rad_3"]')
          .last()
          .should('have.prop', 'checked', true);

        cy.get('#checkAll[cible="typeactpreinsc"]', { timeout: 10000 })
          .click({ force: true });

        cy.get('#div_typeactpreinsc #lst_typact tbody tr[id^="typeactpreinsc_"] input[type="checkbox"]')
          .each(($checkbox) => {
            cy.wrap($checkbox).should('be.checked');
          });
          //choixService()
      }
      cy.verifierFormulaire(typeForm.toUpperCase(), libelleStocke);
    });
  });
  });
});
