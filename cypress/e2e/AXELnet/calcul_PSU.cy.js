/**
 * calcul_factures_psu.cy.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Tests automatisés – Calcul factures PSU Petite Enfance
 *
 * SOURCES DE DONNÉES :
 *   fixture psu_calcul_factures.json  → profils : params + h_facturer_total attendu
 *   test_config.js                    → IDs familles, IDs GA, mode, type_contrat
 *
 * LOGIQUE PAR PROFIL :
 *   profil.cfg_familles_key  → cfg.psu.familles[key].id      → famille standard
 *   profil.cfg_ga_keys[]     → cfg.psu.gardeAlternee[key]    → paires GA
 *
 */

import testData from '../../fixtures/psu_calcul_factures.json';

const { cfg, PARAMCRECHE } = require('../../support/test_config');

const IFRAME = '#FDA_FRAME1';

const MOIS_FR = {
  'janvier':1,'février':2,'mars':3,'avril':4,'mai':5,'juin':6,
  'juillet':7,'août':8,'septembre':9,'octobre':10,'novembre':11,'décembre':12,
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS NAVIGATION
// ─────────────────────────────────────────────────────────────────────────────

function naviguerCalculFactures() {
  cy.visit(`${cfg.url.axelnetMenu}`);
  cy.contains('ul li', 'Factures').trigger('mouseover', { force: true });
  cy.get('a[onclick*="f_factures.calcul_factures"]').click({ force: true });
}

function lancerCalculFamille(idFamille, periodeFacturation) {
  cy.wait(2000);
  cy.getIframeBody(IFRAME).find('#direction').should('not.be.disabled').select(cfg.psu.direction);
  cy.getIframeBody(IFRAME).find('#regie').select(cfg.psu.regie);
  cy.getIframeBody(IFRAME).find('#facturation').select(periodeFacturation);
  cy.getIframeBody(IFRAME).find('#_IDENT_FAMILLLE').clear().type(idFamille);
  cy.getIframeBody(IFRAME).find('#_NOM_FAMILLE').click();
  cy.getIframeBody(IFRAME).find('#famille').should('have.value', idFamille);
  cy.wait(500);
  cy.getIframeBody(IFRAME).find('#_CALCUL').click();
  cy.getIframeBody(IFRAME).find('#_MESSAGE_BRUT', { timeout: 1000000 }).should(($input) => {
    expect($input.val()).to.include('Fin du calcul des factures de la famille');
  }, { timeout: 1000000 });
}

function periodeToLabel(periode) {
  const [prefix, moisStr, annee] = periode.split(' ');
  const moisNum = String(MOIS_FR[moisStr.toLowerCase()] ?? 1).padStart(2, '0');
  return `${prefix}-${moisNum}/${annee.slice(-2)}`;
}

function ouvrirDetailFactureApresCalcul(idFamille, periodeFacturation) {
  cy.getIframeBody(IFRAME).find('#_EDITER').click();
  cy.wait(5000);
  cy.ouvrirDetailFacture(idFamille, periodeToLabel(periodeFacturation));
}

function lireLignesFacture() {
  return cy.get('body').find('#DIV_LISTE_FACTURE_ARBO').then(($arbo) => {
    let unitesPositives = 0;
    let unitesNegatives = 0;
    $arbo.find('tr[id^="trstructure_"]').each((_, tr) => {
      const $tds    = Cypress.$(tr).find('td.labelfor');
      const couleur = $tds.eq(0).find('div').css('background-color') ?? '';
      const unites  = parseFloat($tds.eq(3).text().trim().replace(',', '.')) || 0;
      const prix    = parseFloat($tds.eq(4).text().trim().replace(',', '.').replace(/[€\s]/g, '')) || 0;
      if (couleur.includes('255, 0, 0') || couleur === 'red' || prix < 0) {
        unitesNegatives += Math.abs(unites);
      } else {
        unitesPositives += unites;
      }
    });
    return {
      unites_nettes:    Math.round((unitesPositives - unitesNegatives) * 100) / 100,
      unites_positives: Math.round(unitesPositives  * 100) / 100,
      unites_negatives: Math.round(unitesNegatives  * 100) / 100,
    };
  });
}

function validerTotalFacture(hAttendu, label) {
  cy.log(`Validation – ${label} [PARAMCRECHE=${PARAMCRECHE}]`);

  lireLignesFacture().then(({ unites_nettes, unites_positives, unites_negatives }) => {
  cy.log(`${label} – ${unites_nettes}h (attendu ${hAttendu}h)`);
    expect(unites_nettes).to.be.closeTo(
      hAttendu, 0.01,
      `${label} – Unités nettes attendues : ${hAttendu}h`,
    );
  });

  cy.get('body').find('span#montant').invoke('text').then((txt) => {
    const montant = parseFloat(txt.trim().replace(',', '.'));
    expect(montant).to.be.a('number').and.not.be.NaN;
    cy.log(`   Montant : ${montant}€`);
  });
}

function executerScenario(idFamille, scenario, periodeKey) {
  const dataPeriode = scenario[periodeKey];
  const { h_facturer, periode_facturation, params_override } = dataPeriode;

  const hAttendu = h_facturer[PARAMCRECHE];
  if (hAttendu === null) return;

  // Fusion params de base + override de la période
  const paramsEffectifs = { ...scenario.params, ...(params_override ?? {}) };
  cy.configurerOptionsScenario(paramsEffectifs);

  naviguerCalculFactures();
  lancerCalculFamille(idFamille, periode_facturation);
  ouvrirDetailFactureApresCalcul(idFamille, periode_facturation);
  validerTotalFacture(hAttendu, `${scenario._label} [${periodeKey}]`);
}

function lireUnitesFamille(idFamille, periode) {
  naviguerCalculFactures();
  lancerCalculFamille(idFamille, periode);
  ouvrirDetailFactureApresCalcul(idFamille, periode);
  return lireLignesFacture();
}

function validerGardeAlternee(idA, idB, mode, totalSource, label, periode) {
  cy.log(`GA – ${label} – mode ${mode.toUpperCase()} – source ${totalSource}h`);

  let unitesA;
  lireUnitesFamille(idA, periode).then(({ unites_nettes: unitesA }) => {
  lireUnitesFamille(idB, periode).then(({ unites_nettes: unitesB }) => {
    cy.log(`B (${idB}) : ${unitesB}h`);
    const somme = Math.round((unitesA + unitesB) * 100) / 100;
    if (mode === 'pourcent') {
      const attendu = Math.round(totalSource * 2 * 100) / 100;
      expect(somme).to.be.closeTo(
        attendu, 0.01,
        `${label} – POURCENT : A(${unitesA}) + B(${unitesB}) doit = total×2 (${attendu}h)`
      );
    } else {
      expect(unitesA).to.be.greaterThan(0,
        `${label} – AGENDA BUG-01 : famille A (${idA}) doit avoir des unités > 0`);
      expect(unitesB).to.be.greaterThan(0,
        `${label} – AGENDA BUG-01 : famille B (${idB}) doit avoir des unités > 0`);
      expect(somme).to.be.closeTo(
        totalSource, 0.01,
        `${label} – AGENDA : A(${unitesA}) + B(${unitesB}) doit = total_source (${totalSource}h)`
      );
    }
  });
    });
};

// ─────────────────────────────────────────────────────────────────────────────
// CONSTRUCTION DES CAS DE TEST DEPUIS cfg + fixture
//
// Pour chaque profil du fixture :
//   1. Famille standard  → cfg.psu.familles[cfg_familles_key]
//   2. Paires GA         → cfg.psu.gardeAlternee[cfg_ga_keys[i]]
// ─────────────────────────────────────────────────────────────────────────────

const CAS_FAMILLES = Object.entries(testData.profils)
  .filter(([, profil]) => profil.cfg_familles_key)
  .map(([nomProfil, profil]) => ({
    nomProfil,
    profil,
    id:    cfg.psu.familles[profil.cfg_familles_key]?.id,
    label: cfg.psu.familles[profil.cfg_familles_key]?.label ?? nomProfil,
  }));

const CAS_GA = Object.entries(testData.profils)
  .flatMap(([nomProfil, profil]) =>
    (profil.cfg_ga_keys ?? []).map((gaKey) => {
      const ga = cfg.psu.gardeAlternee[gaKey];
      if (!ga) return null;
      const scenarios = profil.scenarios;
      return { nomProfil, profil, ga, gaKey, scenarios };
    }).filter(Boolean)
  );

  describe('Calcul Factures PSU – Petite Enfance', () => {

  beforeEach(() => {
    cy.loginAXEL();
  });

  // ── Familles standard (F1 / F2 / F3 / F4) ───────────────────────────
  CAS_FAMILLES.forEach(({ label, id, profil }) => {
    describe(label, () => {
      if (!id || id === 'A_DEFINIR') {
        it('⚠️ ID non configuré – test ignoré', () => {
          cy.log(`${label} : ID absent de test_config.js pour cet environnement`);
        });
        return;
      }
profil.scenarios.forEach((scenario) => {

const periodes = Object.keys(scenario)
  .filter(key => !['_label', 'params'].includes(key));

  periodes.forEach((periodeKey) => {

    const periodeFacturation =
      scenario[periodeKey]?.periode_facturation;

    it(`${scenario._label} [${periodeFacturation}]`, () => {

      executerScenario(
        id,
        scenario,
        periodeKey
      );

    });

  });

});
      
    });
  });

});
// ── Garde alternée – Validation croisée A + B ─────────────────────────────
describe('Garde alternée – Validation croisée factures A + B', () => {
  beforeEach(() => {
    cy.loginAXEL();
  });
  CAS_GA.forEach(({ profil, ga, scenarios }) => {

    const [idA, idB] = ga.ids;

    describe(`${ga.label} [${ga.mode.toUpperCase()}]`, () => {

      if (!idA || !idB || idA === 'A_DEFINIR' || idB === 'A_DEFINIR') {
        it('⚠️ IDs non configurés – test ignoré', () => {
          cy.log(`${ga.label} : IDs absents de test_config.js pour cet environnement`);
        });
        return;
      }

profil.scenarios.forEach((scenario) => {

  const periodes = Object.keys(scenario)
    .filter(key => !['_label', 'params'].includes(key));

  periodes.forEach((periodeKey) => {
const dataPeriode = scenario[periodeKey];

const {
  h_facturer,
  periode_facturation,
  params_override
} = dataPeriode;

it(`${scenario._label} [${periode_facturation}]`, () => {

  const totalSource = h_facturer?.[PARAMCRECHE];

  if (totalSource === null) {
    cy.log('Combinaison non applicable');
    return;
  }

  // Même logique que executerScenario()
  const paramsEffectifs = {
    ...scenario.params,
    ...(params_override ?? {})
  };

  const typeArrondi = paramsEffectifs?.type_arrondi;

  cy.configurerOptionsScenario(paramsEffectifs);

  validerGardeAlternee(
    idA,
    idB,
    ga.mode,
    totalSource,
    `${ga.label} – ${typeArrondi}`,
    periode_facturation
  );
});
  });
});     
    });
  });
});
