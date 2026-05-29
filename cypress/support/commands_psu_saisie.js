const { cfg } = require('./test_config');

const IFRAME = '#FDA_FRAME1';

const parseFrDate = (str) => {
  if (!str || typeof str !== 'string') return null;
  const [d, m, y] = str.split('/');
  return new Date(Number(y), Number(m) - 1, Number(d));
};

const parseIsoDate = (str) => {
  const [y, m, d] = str.split('-');
  return new Date(Number(y), Number(m) - 1, Number(d));
};

function getModePrevisionnel(dateStr, isRegul, hasPrevu) {
  const date = parseIsoDate(dateStr);

  const mois = date.getMonth() + 1;
  const jour = date.getDate();

  if (mois === 1) {
    if (isRegul) return 'verify';
    return hasPrevu ? 'fill' : 'none';
  }

  if (mois === 2 && jour <= 14) {
    return 'verify';
  }

  if (mois === 2 && jour >= 15) {
    return hasPrevu ? 'fill' : 'none';
  }

  return 'none';
}

Cypress.Commands.add(
  'ouvrirHorairesMensuels',
  (idEnfant, periode, activite = null, opts = {}) => {

    const { isRegul = false } = opts;

    cy.getIframeBody(IFRAME).find('#groupe_activite')
      .should('not.be.disabled')
      .select(String(cfg.psu.grpActi.id));

    if (activite) {
      cy.getIframeBody(IFRAME).find('#activite')
        .select(String(activite));
    }

    cy.getIframeBody(IFRAME).find('#periode')
      .select(periode);

    cy.getIframeBody(IFRAME).find('#individu')
      .select(String(idEnfant));

    cy.getIframeBody(IFRAME).find('#CMD_CHERCHE').click();
    cy.getIframeBody(IFRAME).find('#TBL').should('be.visible');
  }
);

Cypress.Commands.add('saisirPointagesMensuels', (jours, opts = {}) => {

  const { isRegul = false } = opts;

  cy.getIframeBody(IFRAME).find('#TBL').then($tbl => {

    const dateToIndex = {};

    $tbl.find('tr[id^="_tr"]').each((_, tr) => {
      const n = tr.id.replace('_tr', '');
      if (isNaN(parseInt(n))) return;

      const tdDate = tr.querySelector(`#TD7_${n}`);
      if (tdDate) {
        dateToIndex[tdDate.textContent.trim()] = parseInt(n);
      }
    });

    const parDate = new Map();

    jours.forEach(j => {
      const hasPrevu = !!(j.debut_prevu || j.fin_prevue);

      const [y, m, d] = j.date.split('-');
      const dateFr = `${d}/${m}/${y}`;

      if (!parDate.has(dateFr)) parDate.set(dateFr, []);
      parDate.get(dateFr).push({ ...j, hasPrevu });
    });

    parDate.forEach((plages, dateFr) => {

      const n = dateToIndex[dateFr];
      if (n === undefined) return;

      plages.forEach((j, idx) => {

        if (idx > 0) {
          cy.getIframeBody(IFRAME).find(`#ADD_${n}`).should('not.be.disabled').click({ force: true });
        }

        const mode = getModePrevisionnel(j.date, isRegul, j.hasPrevu);

        if (mode === 'fill') {

          if (j.debut_prevu) {
            cy.getIframeBody(IFRAME)
              .find(`#HDP_${n}_${idx}`)
              .should('not.be.disabled')
              .clear().type(j.debut_prevu);
          }

          if (j.fin_prevue) {
            cy.getIframeBody(IFRAME)
              .find(`#HFP_${n}_${idx}`)
              .should('not.be.disabled')
              .clear().type(j.fin_prevue);
              
          }
        }

        if (j.debut_reel) {
          cy.getIframeBody(IFRAME).find(`#HDR_${n}_${idx}`).clear().type(j.debut_reel);
        }

        if (j.fin_reelle) {
          cy.getIframeBody(IFRAME).find(`#HFR_${n}_${idx}`).clear().type(j.fin_reelle)
            .should('have.value', j.fin_reelle) // attendre que la valeur soit bien là
            .trigger('blur');   
        }
      });
    });
  });
});

Cypress.Commands.add('verifierPrevisionnels', (horairesAttendus, isRegul, dateMax = null) => {

  cy.getIframeBody(IFRAME).find('#TBL').should('not.be.disabled').then($tbl => {
    const nToJour = {};
    const nToDate = {};
    const dateLimite = dateMax ? parseFrDate(dateMax) : null;
    $tbl.find('tr[id^="_tr"]').each((_, tr) => {
      const n = tr.id.replace('_tr', '');
      if (isNaN(parseInt(n))) return;
      const jour = tr.querySelector(`#TD6_${n}`)?.textContent?.trim();
      const date = tr.querySelector(`#TD7_${n}`)?.textContent?.trim();

      if (jour) nToJour[n] = jour;
      if (date) nToDate[n] = date;
    });

    Object.entries(nToJour).forEach(([n, jour]) => {

      const dateStr = nToDate[n];
      if (!dateStr) return;

      const dateRow = parseFrDate(dateStr);
      if (dateLimite && dateRow > dateLimite) return;

      const plages = horairesAttendus[jour];
      if (!plages) return;

      const [d, m, y] = dateStr.split('/');
      const iso = `${y}-${m}-${d}`;

      const hasPrevu =
        !!$tbl.find(`#HDP_${n}_0`).val()?.trim() ||
        !!$tbl.find(`#HFP_${n}_0`).val()?.trim();

      const mode = getModePrevisionnel(iso, isRegul, hasPrevu);

      if (mode !== 'verify') return;

      plages.forEach((p, idx) => {

        const hdp = $tbl.find(`#HDP_${n}_${idx}`).val()?.trim() || '';
        const hfp = $tbl.find(`#HFP_${n}_${idx}`).val()?.trim() || '';

        expect(hdp).to.eq(p.debut);
        expect(hfp).to.eq(p.fin);
      });
    });
  });
});