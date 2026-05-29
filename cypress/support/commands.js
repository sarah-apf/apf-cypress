// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

const { cfg } = require('./test_config');

Cypress.Commands.add('loginAXEL', () => {
  cy.session('axelnet', () => {
    // Exécuté UNE SEULE FOIS, puis cookie mis en cache
    cy.visit(cfg.url.axelnetLogin);
    if(cfg.env.bdd==='recette4') {
      cy.get('#LIST_BDD').select('Recette4');
    }    
      else if(cfg.env.bdd==='beziers5') {
      cy.get('#LIST_BDD').select('BZ5_Miroir5');
    } 
    cy.get('#login').type(cfg.axelnet.login);
    cy.get('#passwd').type(cfg.axelnet.mdp);
    cy.contains('Connexion').click();
    cy.url().should('not.include', 'mod_login'); // validation que la connexion a réussi
  });
  // Toujours exécuté après restauration de session → recharge l'état JS du menu
  cy.visit(`${cfg.url.axelnetBase}/lib/pagetype.php?MOD=menu#`);
});

// Fonction pour récupérer le contenu de l'iframe
Cypress.Commands.add('getIframeBody', (iframeSelector) => {
    return cy.get(iframeSelector).then($iframe => {
        const innerDoc = $iframe[0].contentDocument || $iframe[0].contentWindow.document;
        // Trouver l'iframe à l'intérieur de la première iframe
        const innerIframe = innerDoc.querySelector('iframe');
        if (innerIframe) {
            const nestedDoc = innerIframe.contentDocument || innerIframe.contentWindow.document;
            return cy.wrap(nestedDoc.body);
        } else {
            return cy.wrap(innerDoc.body);
        }
    });
});

Cypress.Commands.add('getNestedIframeBody', (parentSelector, childSelector) => {
  return cy.get(parentSelector, { timeout: 30000 })
    .then($iframe => {
      const parentDoc = $iframe[0].contentDocument || $iframe[0].contentWindow.document;
      const childIframe = parentDoc.querySelector(childSelector);

      if (!childIframe) {
        throw new Error(`Iframe "${childSelector}" introuvable dans "${parentSelector}"`);
      }

      // Attendre que l'iframe enfant soit complètement chargée
      return new Cypress.Promise((resolve) => {
        if (childIframe.contentDocument?.readyState === 'complete') {
          resolve(childIframe.contentDocument.body);
        } else {
          childIframe.addEventListener('load', () => {
            resolve(childIframe.contentDocument.body);
          });
        }
      });
    });
});

Cypress.Commands.add('parametresGeneraux', () => {
    cy.get('#com_detail_datedeb').type('01/01/2025');
    cy.get('#com_detail_datefin').type('01/01/2030');
    cy.get('#com_detail_dateaff').type('01/01/2025');
    cy.get('[data-bind="textInput:com_detail_msgeaff"]').should('have.value', 'Le formulaire n\'est pas encore accessible');
    cy.get('[data-bind="textInput:com_urlredirection"]').should('have.value', '');
});

Cypress.Commands.add('setTinyMCEContent', (editorId, content) => {
    cy.window().then((win) => {
        const tinyMCE = win.tinymce;
        const editor = tinyMCE.get(editorId); // Identifie l'éditeur avec l'ID
        cy.wrap(editor).invoke('setContent', content); // Modifie le contenu de l'éditeur
    });
});

Cypress.Commands.add('checkParametragePJ', () => {
    let cacherPJ
    cy.get('body').then(($body) => {
        if ($body.find('#BLCPJ').length) {
            cacherPJ = '#BLCPJ';
        } else if ($body.find('#BLOCPJ').length) {
            cacherPJ = '#BLOCPJ';
        } else if ($body.find('#HIDEPJ').length) {
          cacherPJ = '#HIDEPJ';
        }
        // Maintenant utiliser la variable cacherPJ pour effectuer l'action
        cy.get(cacherPJ).then(($checkbox) => {
            if ($checkbox.prop('checked')) {
                cy.wrap($checkbox).uncheck();
            }
        });
        cy.get('.fo_ajoutpj').click({force:true});
        cy.get('select[scanitem="fo_oblig"]').select('true');
        cy.get('.fo_ajoutpj').click({force:true});
        cy.get('select[scanitem="fo_oblig"]').last().should('have.value', 'false');
        cy.get('.coldon10 input[maxlength="1"]')
          .clear()
          .invoke('val', '9');
        });
})

// Vérifie qu'un formulaire est bien visible sur le portail après création
//     Note : cy.origin() exige une URL en dur comme 1er argument (contrainte Cypress).
//     On passe donc cfg.url.portailFamilles en argument pour l'utiliser à l'intérieur.
Cypress.Commands.add('verifierFormulaire', (typeForm, libelleStocke) => {
  Cypress.on('uncaught:exception', (err, runnable) => {
    if (err.message.includes('fda is null')) {
      return false;
    }
    return true;
  });
  cy.get('.bouton_img[title="Valider"]')
    .should('exist')
    .click({ force: true, timeout: 100000 });
  // On passe l'URL portail depuis la config car cy.origin() ne peut pas accéder à cfg directement
  cy.visit(cfg.url.portailFamilles, { timeout: 100000 });
  cy.origin(
    cfg.url.portailFamilles.replace(/\/$/, ''), // supprime le slash final si présent
    { args: { typeForm, libelleStocke } },
    ({ typeForm, libelleStocke }) => {
      const theme = `SBE AUTO - ${typeForm}`;
      cy.contains('Test auto', { timeout: 100000 }).should('be.visible').click();
      cy.get('div')
        .contains(theme, { timeout: 15000 })
        .closest('.pfac_containerCadre')
        .within(() => {
          cy.get('.pfac_detailInfo', { timeout: 15000 }).contains(libelleStocke).should('exist');
        });
    }
  );
});

// Paramétrage Préinscription à une activité périscolaire
// ── Sélection de l'année dans AXELnet ────────────────────────
// Clique sur "moins" jusqu'à atteindre cfg.annee.scolaire
Cypress.Commands.add('selectionnerAnnee', () => {
  const anneeVoulue = String(cfg.annee.scolaire);

  const clickJusquAnnee = () => {
    cy.get('#annee_liste').invoke('val').then((valeurActuelle) => {
      if (valeurActuelle === anneeVoulue) return; // condition d'arrêt propre
      cy.get('.param_annee_list #bouton_moins').click();
      cy.get('#swal2-html-container').should('be.visible'); // attente explicite
      cy.get('.swal2-confirm').click();
      cy.get('#swal2-html-container').should('not.exist'); // modal fermé avant de relire
      clickJusquAnnee();
    });
  };

  clickJusquAnnee();
});
// PORTAIL FAMILLES
// ── Navigation vers un formulaire (portail familles) ──────────
Cypress.Commands.add('naviguerFormulaire', (libelle, typeForm) => {
  const theme = `SBE AUTO - ${typeForm}`;
  cy.visit(cfg.url.portailFamilles);
  cy.contains('Test auto').click();
  cy.get('div')
    .contains(theme)
    .closest('.pfac_containerCadre')
    .within(() => {
      cy.get('.pfac_detailInfo')
        .contains(libelle)
        .should('exist')
        .click();
    });
});

// ── Connexion famille ─────────────────────────────────────────
Cypress.Commands.add('connexionFamilleTest', (idFam) => {
  cy.get('input[name="email"]').invoke('val', idFam).trigger('input', { force: true });
  cy.get('input[name="password"]').invoke('val', cfg.famille.mdp).trigger('input', { force: true });
  cy.pause();
  cy.contains('Connexion').click({ force: true }, { timeout: 100000 });
});

// ── Choix aléatoires ────────────────────────────────────────
Cypress.Commands.add('generateRandomEmail', () => {
  const timestamp = Date.now(); // nombre unique basé sur la date
  return `APF6+${timestamp}@yopmail.com`;
});

Cypress.Commands.add('generateRandomPhone', () => {
    return `0${Math.floor(100000000 + Math.random() * 900000000)}`;
});

Cypress.Commands.add('selectRandomOption', (selector) => {
    cy.get(selector, {
        timeout: 60000
    }).then(($optionsContainer) => {
        const $options = $optionsContainer.find('mat-option'); // Récupère les options
        if ($options.length > 0) {
            const randomIndex = Cypress._.random(0, $options.length - 1); // Index aléatoire
            cy.wrap($options.eq(randomIndex)).click({
                force: true
            }); // Clique sur l'option
        } else {
            cy.log(`Aucune option trouvée pour ${selector}`);
        }
    });
});

Cypress.Commands.add('selectRandomCheckboxes', (selector) => {
    cy.get(selector).then(($checkboxes) => {
        const checkboxesArray = $checkboxes.toArray();
        const numberOfCheckboxes = checkboxesArray.length;

        if (numberOfCheckboxes === 0) {
            throw new Error('Aucune checkbox trouvée.');
        }
        // Sélectionne un nombre aléatoire de checkboxes (au moins 1)
        const randomCount = Cypress._.random(1, numberOfCheckboxes);
        const randomCheckboxes = Cypress._.shuffle(checkboxesArray).slice(0, randomCount);
        // Coche chaque checkbox sélectionnée
        cy.wrap(randomCheckboxes).each(($checkbox) => {
            cy.wrap($checkbox).click({
                force: true
            });
        });
    });
});

Cypress.Commands.add('selectRandomRadio', (selector = 'input[type="radio"]') => {
    cy.get(selector).then($radios => {
        const randomIndex = Math.floor(Math.random() * $radios.length);
        cy.wrap($radios[randomIndex]).check({
            force: true
        });
    });
});

// ── Génération des données à partir des commands random ─────────────────────────────────────────
Cypress.Commands.add('genererUtilisateurs', () => {
  const genererDateNaissance = (type = 'adulte') => {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const month = Math.floor(Math.random() * 12) + 1;
    const day = Math.floor(Math.random() * 28) + 1;

    let year;
    switch (type) {
      case 'enfant': year = currentYear - Math.floor(Math.random() * 6); break;       // 0 à 5 ans
      case 'sco':    year = currentYear - (4 + Math.floor(Math.random() * 8)); break; // 3 à 10 ans
      default:       year = currentYear - (18 + Math.floor(Math.random() * 42));      // 18 à 59 ans
    }

    const generatedDate = new Date(year, month - 1, day);
    if (generatedDate > currentDate) return genererDateNaissance(type); // Relance si date future

    return `${day.toString().padStart(2, '0')}/${month.toString().padStart(2, '0')}/${year}`;
  };

  const fetchUser = (type = 'adulte') => {
    return cy.request(cfg.url.fakerApi).then((response) => {
      const result = response.body.data[0];
      const { gender, lastname: nom, firstname: prenom } = result;

      // Rejette les noms avec caractères spéciaux non alphabétiques
      if (!/^[a-zA-ZÀ-ÖØ-öø-ÿ\s-]+$/.test(nom) || !/^[a-zA-ZÀ-ÖØ-öø-ÿ\s-]+$/.test(prenom)) {
        cy.log(`Nom/prénom rejeté : ${prenom} ${nom}`);
        return fetchUser(type);
      }

      const civilite  = gender === 'male' ? 'Monsieur' : 'Madame';
      const sexe      = gender === 'male' ? 'Garçon'   : 'Fille';
      const birthdate = genererDateNaissance(type);

      return cy.generateRandomEmail().then((email) =>
        cy.generateRandomPhone().then((phone1) =>
          cy.generateRandomPhone().then((phone2) =>
            cy.generateRandomPhone().then((phone3) => ({
              gender, civilite, sexe, nom, prenom,
              phone1, phone2, phone3, email, birthdate
            }))
          )
        )
      );
    });
  };

  // Génère les 4 profils en parallèle (enchaîné)
  return fetchUser('adulte').then((R1) =>
    fetchUser('adulte').then((R2) =>
      fetchUser('enfant').then((Enfant) =>
        fetchUser('sco').then((Scolarise) => ({ R1, R2, Enfant, Scolarise }))
      )
    )
  );
});

// ── Vérification des erreurs de saisie et messages de succès ──────────────────────
Cypress.Commands.add('verifierErreur', (message) => {
    cy.contains('#toast-container .toast-error', message, {timeout: 15000})
        .should('be.visible')
});

Cypress.Commands.add('validerFormulaire', () => {
  cy.contains('Valider').click({ force: true });
  cy.contains('.toast-success', 'SUCCES', { timeout: 50000 }).should('be.visible');
});

Cypress.Commands.add('uploadRandomFile', () => {
  cy.task('readdir', 'cypress/fixtures').then((files) => {
    // Filtrer uniquement les fichiers PDF, JPG ou PNG (insensible à la casse)
    const fichiersAutorises = files.filter((fichier) =>
      fichier.match(/\.(pdf|jpg|jpeg|png)$/i)
    );

    // Vérifier qu'il y a bien au moins un fichier valide
    if (fichiersAutorises.length === 0) {
      throw new Error('Aucun fichier .pdf, .jpg ou .png trouvé dans cypress/fixtures');
    }

    // Sélectionner un fichier aléatoire parmi ceux autorisés
    const fichier = fichiersAutorises[Math.floor(Math.random() * fichiersAutorises.length)];

    // Ouvrir le sélecteur de fichier
    cy.contains('note_add').click({ force: true });

    // Charger le fichier choisi
    cy.get('input[type="file"]').selectFile(`cypress/fixtures/${fichier}`, { force: true });

    // Vérifier que le nom du fichier apparaît dans la liste des pièces jointes
    cy.get('.mat-mdc-list-item')
      .filter(':contains("Document justificatif")')
      .should('have.length.greaterThan', 0);
  });
});

// Saisit une adresse et sélectionne une option dans la liste déroulante
Cypress.Commands.add('saisirAdresseAvecControle', (selector, listeOptions) => {
  cy.get(selector).scrollIntoView().type(`10 ${cfg.commune.codePostal}`);
  cy.get(`${listeOptions} mat-option`, { timeout: 10000 }).should('have.length.greaterThan',1);
  cy.selectRandomOption(listeOptions);
});

// Corrige une adresse mal saisie en filtrant sur les options commençant par "10"
Cypress.Commands.add('corrigerAdresse', (selector, listeOptions) => {
  cy.log('Correction adresse avec filtre ^10');
  cy.get(selector).scrollIntoView().clear().type(`10 ${cfg.commune.codePostal}`, { force: true });
  cy.get(`${listeOptions} mat-option`, { timeout: 10000 }).should('have.length.greaterThan', 1);
  cy.get(`${listeOptions} mat-option`).then($options => {
    const $optionsFiltrees = $options.filter((i, el) => /^10/.test(el.innerText.trim()));
    if ($optionsFiltrees.length) {
      const index = Cypress._.random(0, $optionsFiltrees.length - 1);
      cy.wrap($optionsFiltrees.eq(index)).click({ force: true });
    }
  });
});

// Démarche Demande de place en crèche (DPC)
// ── Vérification libellés selon la ville ──────────────────────
Cypress.Commands.add('verifierLibellesVille', (valeur) => {
cy.get('div[role="listbox"]:visible span.mdc-list-item__primary-text', { timeout: 5000 })
  .then($options => {
    const optionsText = [...$options].map(opt => opt.textContent.trim().toLowerCase());
    const villeConfig  = cfg.commune.nom.toLowerCase();
    const valeurSaisie = valeur.trim().toLowerCase();
    if (valeurSaisie.includes(villeConfig)) {
      expect(optionsText).to.include(cfg.commune.libellePresent);
      expect(optionsText).not.to.include(cfg.commune.libelleAbsent);
    }
  });
});

//pour la date d'admission
Cypress.Commands.add('generateRandomFutureDate', () => {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 1); // demain
    const endDate = new Date(startDate);
    endDate.setFullYear(endDate.getFullYear() + 3); // 3 ans dans le futur
    const randomDate = new Date(startDate.getTime() + Math.random() * (endDate - startDate));
    // Retourne directement la date formatée en jj/mm/aaaa
    return `${String(randomDate.getDate()).padStart(2, '0')}/${String(randomDate.getMonth() + 1).padStart(2, '0')}/${randomDate.getFullYear()}`;
});


import './commands_psu';
import './commands_psu_famille';
import './commands_psu_saisie';

