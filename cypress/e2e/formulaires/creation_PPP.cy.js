const { cfg } = require('../../support/test_config');
const typeForm = 'ppp';

describe('Préinscription à une activité périscolaire et paiement - ', () => {
  beforeEach(() => {
    cy.loginAXEL();
  });

  function parametrage(
    blocageDUI = false,
    limiteActJour = false,
    limiteDejaInscrit = false,
    restrictionCP = false
  ) {
    const params = [];
    params.push(blocageDUI ? 'BLOCDUI_ON' : 'BLOCDUI_OFF');
    if (limiteActJour) params.push('LIM_ACT_JOUR');
    if (limiteDejaInscrit) params.push('LIM_DEJA_INSCRIT');
    if (restrictionCP) params.push('RESTR_CP');

    const libelle = `SBE AUTO - Préinscription à une activité périscolaire et paiement - ${params.join(' - ')}`;
    cy.visit(cfg.urlFormulaire(typeForm, 'gererSousThemes.php'));
    cy.get('[data-bind="textInput:com_detail_lib"]')
      .should('have.value', 'Préinscription à une activité périscolaire et paiement')
      .clear().type(libelle);
    cy.get('#check_integr_auto').should('have.prop', 'checked', true);
    cy.parametresGeneraux();



// Onglet Facturation
    cy.get('#ong_0').click();
    cy.setTinyMCEContent('mce_0', 'Mode d\'emploi de la facture TEST');
    cy.get('select[typelist="reg"]').select(cfg.ppp.libelleRegie);
    cy.get('select[typelist="factreg"]').select(cfg.ppp.libelleFacturation);
    cy.get('#DSP2').should('not.be.checked')
    cy.get('#RESTFACTPREC').should('not.be.checked').check();

 // Onglet Paramètres d'inscriptions
    cy.get('#ong_1').click();
    cy.get('#div_SPE input.TextBox.text_xl_long').should('have.value', 'Voulez-vous abandonner cette démarche ?');
    cy.get('input.anref').clear().type(cfg.annee.scolaire);
    cy.contains('span', 'Début de fréquentation') // Début de fréquentation
      .closest('.d_ligne')
      .find('input[type="text"]')
      .type(cfg.annee.debutFrequentation);
    cy.contains('span', 'Fin de fréquentation')    // Fin de fréquentation
      .closest('.d_ligne')
      .find('input[type="text"]')
      .type(cfg.annee.finFrequentation);
      if (blocageDUI) {
    cy.get('#BLOCDUI').uncheck(); //paramétrer une limite d'accès selon le DUI
    cy.get('#bloc_1 .coldon10 input[scan="fo_val"].num:visible').should('have.value', 12);
}
if (limiteActJour) {
  cy.get('#INTMULJOU').check();
}
// Onglet Choix de la personne
    cy.get('#ong_2').click();
    cy.setTinyMCEContent('mce_8', 'Texte de présentation personne TEST');
    cy.get('#HIDEENF').should('not.be.checked');
    cy.get('#HIDEAD').should('be.checked');
    cy.get('#FILTERSCOL').should('not.be.checked').check();
if (restrictionCP) {
    // Ajouter un code postal
    cy.get('#CONDCP').uncheck();
    cy.get('.fo_ajoutcp').click();
    cy.get('input.codepost')
      .invoke('val', cfg.commune.codePostal)  // remplir le code postal
      .click({ force: true })
      .type(' ');              // déclencher la liste déroulante
    // Sélectionner le code postal proposé
    cy.get('.choix_cp[cpnum="1"]').click({ timeout: 5000 });
    // Vérifier que la ville correspond
    cy.get('input[listitem="ville"]').should('have.value', cfg.commune.nomMajuscule);
}
// Onglet Régime alimentaire
    cy.get('#ong_3').click();
    cy.get('#HIDEREG').should('be.checked');

    // Onglet Choix de l'activité
    cy.get('#ong_4').click();
    if (limiteDejaInscrit) {
    cy.get('#AFFINSC').uncheck();
  }
  cy.setTinyMCEContent('mce_9', 'Texte de gestion des réservations sans inscription de l\'enfant');

  cy.selectionnerAnnee()
  cy.get(`#groupeact_${cfg.ppp.idGroupeAct} input[type="checkbox"]`).check();
  cy.get(`input#grpbtn_${cfg.ppp.idGroupeAct}_${cfg.annee.scolaire}`).click();
    // Toujours tout décocher d'abord
  cy.get('#lst_act input[type="checkbox"]').uncheck({ force: true });
  if (limiteActJour || limiteDejaInscrit) {
    cy.get(`#actgrp_${cfg.ppp.idActiviteGroupe1} input[type="checkbox"]`).check({ force: true });
    cy.get(`#actgrp_${cfg.ppp.idActiviteGroupe2} input[type="checkbox"]`).check({ force: true });
  } else {
    cy.get(`#actgrp_${cfg.ppp.idActiviteGroupe1} input[type="checkbox"]`).check({ force: true });
  }
  cy.get('#valider_pop').click();

//Onglet Pièce jointe
cy.get('#ong_5').click();
cy.checkParametragePJ();

//Onglet Agenda

//Onglet récapitulatif
cy.get('#ong_7').click();
    cy.get('#RECAP').uncheck();
    cy.get('#MAILCONF').uncheck();
    cy.get('#bloc_7 .coldon10 input.TextBox.text_xl_long[value=""]').type('PPP CYPRESS');
    cy.setTinyMCEContent('mce_11', '<p>Vous pouvez utiliser des mots réservés qui seront remplacés par les données de la famille lors de l‘envoi d’un courriel.</p>  <p>Voici la liste des mots clés :</p>    <p>[FAMILLE] Identifiant de la famille</p>    <p>[IDENTIFIANT] Identifiant du Responsable demandeur</p>    <p>[CIVILITE_R1] Civilité du Responsable 1</p>    <p>[PRENOM_R1] Prénom du Responsable 1</p>    <p>[NOM_R1] Nom du Responsable 1</p>    <p>[TELEPHONE_R1] Numéro de téléphone fixe du Responsable 1</p>    <p>[EMAIL_R1] Courriel du Responsable 1</p>    <p>[ADRESSE_R1] Adresse du Responsable 1</p>    <p>[CIVILITE_R2] Civilité du Responsable 2</p>    <p>[PRENOM_R2] Prénom du Responsable 2</p>    <p>[NOM_R2] Nom du Responsable 2</p>    <p>[TELEPHONE_R2] Numéro de téléphone fixe du Responsable 2</p>    <p>[EMAIL_R2] Courriel du Responsable 2</p>    <p>[ADRESSE_R2] Adresse du Responsable 2</p>    <p>[CIVILITE] Civilité du Responsable qui s‘est connecté</p>    <p>[PRENOM] Prénom du Responsable qui s‘est connecté</p>    <p>[NOM] Nom du Responsable qui s‘est connecté</p>'); //corps du mail
    return cy.wrap(libelle);
};

const variantes = [
  { blocageDUI: false, limiteActJour: false, limiteDejaInscrit: false, restrictionCP: false },
  { blocageDUI: true,  limiteActJour: false, limiteDejaInscrit: false, restrictionCP: false },
  { blocageDUI: false, limiteActJour: true,  limiteDejaInscrit: false, restrictionCP: false },
  { blocageDUI: false, limiteActJour: false, limiteDejaInscrit: true,  restrictionCP: false },
  { blocageDUI: false, limiteActJour: false, limiteDejaInscrit: false, restrictionCP: true }
];
variantes.forEach(({ blocageDUI, limiteActJour, limiteDejaInscrit, restrictionCP }) => {

  it(`PPP - BLOCDUI:${blocageDUI} - LIMJOUR:${limiteActJour} - LIMINS:${limiteDejaInscrit} - CP:${restrictionCP}`, () => {
    parametrage(
      blocageDUI,
      limiteActJour,
      limiteDejaInscrit,
      restrictionCP
    ).then((libelleStocke) => {
            cy.verifierFormulaire(typeForm.toUpperCase(), libelleStocke);
    });
  });
});
});
