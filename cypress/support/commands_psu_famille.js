// commands_psu_famille.js

const { cfg } = require('./test_config');
const DATE_NAISSANCE_DEFAUT = '01/01/1990';
const NORUE_FIXE            = '1';
const RUE_FIXE              = 'ALLEE ALBERT GOBAT';
const PRENOM_ENFANT_FIXE    = 'Cypress';
const DATE_ENFANT_DEFAUT    = '01/01/2026';

function selectRandom($select) {
  const options = [...$select[0].options].filter((o) => o.value !== '');
  const pick    = options[Math.floor(Math.random() * options.length)];
  $select[0].value = pick.value;
  $select[0].dispatchEvent(new Event('change', { bubbles: true }));
}

Cypress.Commands.add('creerFamille', (opts) => {
  const {
    nom,
    prenom,
    naissance         = DATE_NAISSANCE_DEFAUT,
    creerEnfant       = true,
    dateEnfant        = DATE_ENFANT_DEFAUT,
    typeActivite,
    } = opts;
const typeContrat       = nom.includes('REGUL') ? 'regulier' : 'occasionnel';

  cy.log(`Création famille : ${nom} ${prenom}`);
  cy.visit(
    `${cfg.url.axelnetBase}/dossiers/frm_detail.php`
    + `?famille=0&nouveau_dossier=O&creation=O&NOMRESP1=`
  );
  cy.wait(800);
  cy.getIframeBody('#ex_frm_detail').find('#DDL_CIVI1').then(($sel) => selectRandom($sel));
  cy.wait(200);
  cy.getIframeBody('#ex_frm_detail').find('#TXT_NOM1').clear().type(nom,       { delay: 30 });
  cy.getIframeBody('#ex_frm_detail').find('#TXT_PRENOM1').clear().type(prenom, { delay: 30 });
  cy.getIframeBody('#ex_frm_detail').find('#TXT_NAISSANCE1').clear().type(naissance, { delay: 30 });
  cy.getIframeBody('#ex_frm_detail').find('#TXT_ADR11').clear().type(RUE_FIXE,    { delay: 30 });
  cy.getIframeBody('#ex_frm_detail').find('#TXT_NORUE1').clear().type(NORUE_FIXE, { delay: 30 });
  cy.getIframeBody('#ex_frm_detail').find('#TXT_CP1').clear().type(cfg.commune.codePostal, { delay: 30 });
  cy.getIframeBody('#ex_frm_detail').find('#TXT_VILLE1').click().should('have.value', cfg.commune.nomMajuscule, { timeout: 50000 });
  cy.wait(200);
  cy.getIframeBody('#ex_frm_detail').find('#bt_enregistrer_on').click();
  cy.wait(2000);

  cy.get('#ident_famille')
    .invoke('text')
    .then((rawId) => {
      const idFamille = String(rawId).trim();
      cy.log(`Famille créée – ID : ${idFamille}`);
      cy.wrap(idFamille).as('idFamilleEnCours');
      cy.wrap({ nom, prenom }).as('infosFamille');
    });

    if (!creerEnfant) {
      return cy.get('@idFamilleEnCours').then((idFamille) => {
        cy.log(`Pas d'enfant pour famille B (${nom})`);
        return cy.wrap({ id: idFamille, nom, prenom, idEnfant: null });
      });
    }

  return cy.get('@idFamilleEnCours').then((idFamille) => {
    cy.log(`Création enfant – famille ${idFamille}`);
    cy.visit(`${cfg.url.axelnetBase}/dossiers/frm_detail.php?famille=${idFamille}`);
    cy.get('#btn_ajout_enf_popup').click();
    cy.get('#btn_ajout_enf').click();
    cy.wait(10000);
    cy.getIframeBody('#ex_frm_detail').find('#DDL_SEXE').then(($sel) => selectRandom($sel));
    cy.wait(200);
    cy.getIframeBody('#ex_frm_detail').find('#TXT_PRENOM').type(PRENOM_ENFANT_FIXE, { force: true });
    cy.wait(200);
    cy.getIframeBody('#ex_frm_detail').find('#TXT_NAISSANCE').type(dateEnfant, { force: true });
    cy.wait(200);
    cy.getIframeBody('#ex_frm_detail').find('#DDL_TYPECONSO').then(($sel) => selectRandom($sel));
    cy.wait(200);
    cy.getIframeBody('#ex_frm_detail').find('#bt_enregistrer_on').click();
    cy.wait(200);

    cy.getIframeBody('#ex_frm_detail').find('#SPAN_ID')
      .invoke('text')
      .then((rawEnfant) => {
        const idEnfant = String(rawEnfant).trim();
        cy.log(`Enfant créé – ID : ${idEnfant}`);
        cy.wrap(idEnfant).as('idEnfantEnCours');
      });

    cy.get('#barre_enfants .logo_add').click({ force: true });
    cy.get('@idEnfantEnCours').then((idEnf) => {
      cy.get(`#btn_ajout_adm${idEnf}`).click({ force: true });
    });
    cy.wait(1000);

    cy.get('#ex_frm_detail').then($iframe => {
      const body = $iframe[0].contentDocument.body;
      const activite = cfg.psu.activites[typeActivite] || cfg.psu.activites.hpa;
      cy.wait(1000);
      cy.wrap(body).find('select[name="DDL_GROUPACTI"]').select(cfg.psu.grpActi.id, { force: true });
      cy.wrap(body)
        .find('select[name="DDL_ACTIVITE"]')
        .should('contain', activite.label)
        .select(activite.id, { force: true });
      cy.wrap(body).find('input#TXT_ADM_DATEENTREE').type(dateEnfant, { force: true });
      cy.wait(200);
      cy.wrap(body).find('#bt_enregistrer_on').click({ force: true });
    });

    cy.wait(10000);

    if (typeContrat === 'regulier') {
      cy.get('#ex_frm_detail').then($iframe => {
        const body = $iframe[0].contentDocument.body;
        cy.wrap(body).find('#FRAME_HABITUDES').then($frameHab => {
          const bh = $frameHab[0].contentDocument.body;

          cy.wrap(bh).find('#period_plus').click();
          cy.wait(5000);

          if (typeActivite === 'hpa') {
            // Lundi 08:00 – 18:00
            cy.wrap(bh).find('#s1_lundi .cocher_jour').click();
            cy.wait(200);
            cy.wrap(bh).find('#s1_lundi .addTime').click();
            cy.wait(500);
            cy.wrap(bh).find('#s1_lundi #de input.TextTime').clear().type('08:00', { force: true });
            cy.wrap(bh).find('#s1_lundi #a input.TextTime').clear().type('18:00', { force: true });
            cy.wait(200);

            // Mercredi 08:30 – 17:30
            cy.wrap(bh).find('#s1_mercredi .cocher_jour').click();
            cy.wait(200);
            cy.wrap(bh).find('#s1_mercredi #de input.TextTime').clear().type('08:30', { force: true });
            cy.wrap(bh).find('#s1_mercredi #a input.TextTime').clear().type('17:30', { force: true });
            cy.wait(200);

            // Jeudi 08:30 – 17:30
            cy.wrap(bh).find('#s1_jeudi .cocher_jour').click();
            cy.wait(200);
            cy.wrap(bh).find('#s1_jeudi #de input.TextTime').clear().type('08:30', { force: true });
            cy.wrap(bh).find('#s1_jeudi #a input.TextTime').clear().type('17:30', { force: true });
            cy.wait(200);

          } else {
            // ── Crèche coupée ──────────────────────────────────────────────
            // jeudi (1 tranche après midi)
            cy.wrap(bh).find('#s1_jeudi .cocher_jour').click();
            cy.wait(200);
            cy.wrap(bh).find('#s1_jeudi .addTime').click();
            cy.wait(500);
            cy.wrap(bh).find('#s1_jeudi #de input.TextTime').clear().type('13:45', { force: true });
            cy.wrap(bh).find('#s1_jeudi #a input.TextTime').clear().type('18:45', { force: true });
            cy.wait(200);
            // Mercredi (1 tranche matin)
            cy.wrap(bh).find('#s1_mercredi .cocher_jour').click();
            cy.wait(500);
            cy.wrap(bh).find('#s1_mercredi #de input.TextTime').clear().type('08:45', { force: true });
            cy.wrap(bh).find('#s1_mercredi #a input.TextTime').clear().type('11:45', { force: true });
            cy.wait(500);

            // Lundi en dernier : 2 tranches
            cy.wrap(bh).find('#s1_lundi .cocher_jour').click();
            cy.wait(500);
            // Lundi tranche 1
            cy.wrap(bh).find('#s1_lundi #de input.TextTime').clear().type('09:00', { force: true });
            cy.wrap(bh).find('#s1_lundi #a input.TextTime').clear().type('11:00', { force: true });
            cy.wait(200);
            // Lundi tranche 2
            cy.wrap(bh).find('#s1_lundi .addTime').click();
            cy.wait(500);
            cy.wrap(bh).find('#s1_lundi #de input.TextTime').eq(1).clear().type('14:00', { force: true });
            cy.wrap(bh).find('#s1_lundi #a input.TextTime').eq(1).clear().type('16:00', { force: true });
          }
          cy.wrap(bh).find('#horaire_valider .periode_btn').click();
          cy.wait(1000);
        });
      });
    }

    // ── Nouveau dossier ───────────────────────────────────────────────────
    cy.get('#ex_frm_detail').then($iframe => {
      const body = $iframe[0].contentDocument.body;
      cy.wrap(body).find('#FRAME_CONTRAT').then($frameContrat => {
        const bodyContrat = $frameContrat[0].contentDocument.body;
        cy.wrap(bodyContrat).find('#IMG_AJOUTER_ND').click({ force: true });
        cy.wait(500);
      cy.wrap(body).find('#bt_enregistrer_on').click({ force: true });
    cy.wait(2000);

    return cy.get('@idEnfantEnCours').then((idEnfant) => {
      return cy.get('@idFamilleEnCours').then((idFamille) => {
        return { id: idFamille, nom, prenom, idEnfant };
      });
    });
  });
});
  });
  });

  Cypress.Commands.add('modifierLignesContrat', (opts) => {
  const { idEnfant, idAdmission, lignes } = opts;
  cy.log(`Modification contrat – enfant ${idEnfant}, admission ${idAdmission}`);

  const formatPourId     = (date) => date;                    // '01/02/2026'
  const formatPourSaisie = (date) => date.replace(/\//g, ''); // '01022026'

  // ── 2. Passage en mode modification
  cy.getIframeBody('#ex_frm_detail')
    .find('#bt_set_profil_on', { timeout: 20000 })
    .should('exist')
    .and('be.visible')
    .click({ force: true });

  cy.wait(5000);

  // ── 3a. Modification de la ligne originale
  cy.getNestedIframeBody('#ex_frm_detail', '#FRAME_CONTRAT').then((bodyEl) => {
    const bodyContrat     = bodyEl[0] || bodyEl;
    const ligneOriginale = lignes[0];

    const entreeInput  = bodyContrat.querySelector(`[id="entree-${formatPourId(ligneOriginale.entreeOriginale)}"]`);
    const sortieInput  = bodyContrat.querySelector(`[id="sortie-${formatPourId(ligneOriginale.entreeOriginale)}"]`);

    cy.log('entreeInput :', entreeInput?.id);
    cy.log('sortieInput :', sortieInput?.id);

    cy.wrap(entreeInput)
      .clear({ force: true })
      .type(formatPourSaisie(ligneOriginale.entree), { force: true, delay: 50 })
      .trigger('blur',   { force: true })
      .trigger('change', { force: true });

    cy.wait(300);

    cy.wrap(sortieInput)
      .clear({ force: true })
      .type(formatPourSaisie(ligneOriginale.sortie), { force: true, delay: 50 })
      .trigger('blur',   { force: true })
      .trigger('change', { force: true });

    cy.wait(500);

    cy.wait(1000);
  });

  // ── Sauvegarde après ligne originale
  cy.get('#ex_frm_detail').then($iframe => {
    const win = $iframe[0].contentWindow;
    win.alert = () => {}; // neutraliser l'alerte navigateur
    const doc = $iframe[0].contentDocument || win.document;
    cy.wrap(doc.querySelector('#bt_enregistrer_on')).click({ force: true });
  });
    cy.pause();


  // ── 3b. Ajout des lignes supplémentaires
  for (let i = 1; i < lignes.length; i++) {
    
    const ligne = lignes[i];
  cy.wait(5000);

    cy.getNestedIframeBody('#ex_frm_detail', '#FRAME_CONTRAT').then((freshBodyEl) => {
      const bodyContrat = freshBodyEl[0] || freshBodyEl;

      cy.wrap(bodyContrat)
        .find('#IMG_AJOUTER_ND', { timeout: 15000 })
        .should('exist')
        .click({ force: true });

      // Attendre que la nouvelle ligne soit dans le DOM
      cy.wrap(bodyContrat)
        .find(`[id="sortie-${formatPourId(ligne.entree)}"]`, { timeout: 15000 })
        .should('exist')
        .then(() => {
          const sortieInput  = bodyContrat.querySelector(`[id="sortie-${formatPourId(ligne.entree)}"]`);

          cy.log('sortieInput :', sortieInput?.id);

          cy.wrap(sortieInput)
            .clear({ force: true })
            .type(formatPourSaisie(ligne.sortie), { force: true, delay: 50 })
            .trigger('blur',   { force: true })
            .trigger('change', { force: true });

          cy.wait(500);

          cy.wait(1000);
        });
    });

    // ── Sauvegarde après chaque ligne
    cy.get('#ex_frm_detail').then($iframe => {
      const win = $iframe[0].contentWindow;
      win.alert = () => {}; // neutraliser l'alerte navigateur
      const doc = $iframe[0].contentDocument || win.document;
      cy.wrap(doc.querySelector('#bt_enregistrer_on')).click({ force: true });
    });

    cy.pause();
  }
});

Cypress.Commands.add('saisirHabitudes', (opts) => {
  const {typeActivite,  typeContrat } = opts;

  const saisirJours = (bodyHoraires) => {
          if (typeActivite === 'hpa') {
      cy.wrap(bodyHoraires).find('#s1_lundi .cocher_jour').last().click();
      cy.wait(200);
      cy.wrap(bodyHoraires).find('#s1_lundi .addTime').last().click();
      cy.wait(500);
      cy.wrap(bodyHoraires).find('#s1_lundi #de input.TextTime').last().clear().type('08:00', { force: true });
      cy.wrap(bodyHoraires).find('#s1_lundi #a input.TextTime').last().clear().type('18:00', { force: true });
      cy.wait(200);
      cy.wrap(bodyHoraires).find('#s1_mercredi .cocher_jour').last().click();
      cy.wait(200);
      cy.wrap(bodyHoraires).find('#s1_mercredi #de input.TextTime').last().clear().type('08:30', { force: true });
      cy.wrap(bodyHoraires).find('#s1_mercredi #a input.TextTime').last().clear().type('17:30', { force: true });
      cy.wait(200);
      cy.wrap(bodyHoraires).find('#s1_jeudi .cocher_jour').last().click();
      cy.wait(200);
      cy.wrap(bodyHoraires).find('#s1_jeudi #de input.TextTime').last().clear().type('08:30', { force: true });
      cy.wrap(bodyHoraires).find('#s1_jeudi #a input.TextTime').last().clear().type('17:30', { force: true });
      cy.wait(200);
    } else {
      cy.wrap(bodyHoraires).find('#s1_jeudi .cocher_jour').last().click();
      cy.wait(200);
      cy.wrap(bodyHoraires).find('#s1_jeudi .addTime').last().click();
      cy.wait(500);
      cy.wrap(bodyHoraires).find('#s1_jeudi #de input.TextTime').last().clear().type('13:45', { force: true });
      cy.wrap(bodyHoraires).find('#s1_jeudi #a input.TextTime').last().clear().type('18:45', { force: true });
      cy.wait(200);
      cy.wrap(bodyHoraires).find('#s1_mercredi .cocher_jour').last().click();
      cy.wait(500);
      cy.wrap(bodyHoraires).find('#s1_mercredi .addTime').last().click();      
      cy.wrap(bodyHoraires).find('#s1_mercredi #de input.TextTime').last().clear().type('08:45', { force: true });
      cy.wrap(bodyHoraires).find('#s1_mercredi #a input.TextTime').last().clear().type('11:45', { force: true });
      cy.wait(500);
      cy.wrap(bodyHoraires).find('#s1_lundi .cocher_jour').last().click();
      cy.wait(500);
      cy.wrap(bodyHoraires).find('#s1_lundi .addTime').last().click();      
      cy.wrap(bodyHoraires).find('#s1_lundi #de input.TextTime').last().clear().type('09:00', { force: true });
      cy.wrap(bodyHoraires).find('#s1_lundi #a input.TextTime').last().clear().type('11:00', { force: true });
      cy.wait(200);
      cy.wrap(bodyHoraires).find('#s1_lundi .addTime').last().click();
      cy.wait(500);
      cy.wrap(bodyHoraires).find('#s1_lundi #de input.TextTime').last().clear().type('14:00', { force: true });
      cy.wrap(bodyHoraires).find('#s1_lundi #a input.TextTime').last().clear().type('16:00', { force: true });
    }
  };

  const saisirPeriode = (bodyHoraires, entree, sortie) => {
    cy.wrap(bodyHoraires)
      .find('.periode_item', { timeout: 15000 })
      .last()
      .within(() => {
        cy.get('.dd_periode input.du')
          .clear({ force: true })
          .type(entree.replace(/\//g, ''), { force: true });
        cy.get('.df_periode input.au')
          .clear({ force: true })
          .type(sortie.replace(/\//g, ''), { force: true });
      });
  };

  // ── Passage en mode modification
  cy.getIframeBody('#ex_frm_detail')
    .find('#bt_set_profil_on', { timeout: 20000 })
    .should('exist')
    .and('be.visible')
    .click({ force: true });

  cy.wait(5000);

  cy.getNestedIframeBody('#ex_frm_detail', '#FRAME_HABITUDES').then((habBodyEl) => {
    const bodyHoraires = habBodyEl[0] || habBodyEl;

    if (typeContrat !== 'occasionnel') {
      cy.wrap(bodyHoraires).find('#period_plus').click({ force: true });
      cy.wait(500);

      cy.wrap(bodyHoraires)
        .find('.periode_item', { timeout: 15000 })
        .should('have.length.greaterThan', 0);

      saisirPeriode(bodyHoraires, '01/01/2026', '31/01/2026');
      saisirJours(bodyHoraires);
      cy.wait(1000);  
        cy.get('#ex_frm_detail').then($iframe => {
    const win = $iframe[0].contentWindow;
    win.alert = () => {};
    const doc = $iframe[0].contentDocument || win.document;
    cy.wrap(doc.querySelector('#bt_enregistrer_on')).click({ force: true });
    cy.pause();
  });
    }
});
      cy.getNestedIframeBody('#ex_frm_detail', '#FRAME_HABITUDES').then((habBodyEl) => {
    const bodyHoraires = habBodyEl[0] || habBodyEl;

    cy.wait(500);
    // ── Occasionnel : ajouter directement 01/02 → 14/02
      cy.wrap(bodyHoraires).find('#period_plus').click({ force: true });
      cy.wait(500);

      cy.wrap(bodyHoraires)
        .find('.periode_item', { timeout: 15000 })
        .should('have.length.greaterThan', 0);

      saisirPeriode(bodyHoraires, '01/02/2026', '14/02/2026');
      saisirJours(bodyHoraires);
      cy.wait(1000);
    });

  // ── Sauvegarde
  cy.get('#ex_frm_detail').then($iframe => {
    const win = $iframe[0].contentWindow;
    win.alert = () => {};
    const doc = $iframe[0].contentDocument || win.document;
    cy.wrap(doc.querySelector('#bt_enregistrer_on')).click({ force: true });
  });

  cy.wait(3000);
});