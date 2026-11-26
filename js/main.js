/**
 * FajKalkan — Application Controller
 * Integrates presets, SpCas9 CFD & RK4 engine, interactive nucleotide editor,
 * dark microscopy Petri & R-loop canvas, synchronized ecology/sensitivity charts,
 * bilingual i18n, custom sequence modal, and FASTA/CSV/JSON exports.
 */

import { t, applyDomTranslations } from './i18n.js';
import { PRESETS, getPresetById } from './presets.js';
import { DNA_BASES, SEED_START, isValidDna, analyzeState } from './crispr_engine.js';
import { PetriArenaStage } from './canvas_petri.js';
import { EcologyChartRenderer, SensitivityChartRenderer } from './canvas_ecology.js';

const MU_LOG_MIN = -5.0; // 1.0 × 10^-5
const MU_LOG_MAX = Math.log10(0.005); // 5.0 × 10^-3

function sliderToMu(sliderVal) {
  const frac = Math.max(0, Math.min(1, Number(sliderVal) / 100));
  return Math.pow(10, MU_LOG_MIN + frac * (MU_LOG_MAX - MU_LOG_MIN));
}

function muToSlider(mu) {
  const clamped = Math.max(1e-5, Math.min(0.005, Number(mu) || 1e-4));
  const frac = (Math.log10(clamped) - MU_LOG_MIN) / (MU_LOG_MAX - MU_LOG_MIN);
  return Math.max(0, Math.min(100, frac * 100));
}

function formatSci(val) {
  if (val === 0) return '0';
  if (val >= 0.01) return val.toFixed(3);
  const exp = Math.floor(Math.log10(val));
  const mant = val / Math.pow(10, exp);
  const supMap = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const expStr = String(exp).split('').map((c) => supMap[c] || c).join('');
  return `${mant.toFixed(1)}×10${expStr}`;
}

function cycleBase(base, dir = 1) {
  const idx = DNA_BASES.indexOf(base);
  const next = (idx + dir + DNA_BASES.length) % DNA_BASES.length;
  return DNA_BASES[next];
}

function replaceChar(str, index, ch) {
  return str.slice(0, index) + ch + str.slice(index + 1);
}

// Application state
const state = {
  lang: 'tr',
  presetId: PRESETS[0].id,
  isCustom: false,
  activeLocus: 1, // 1 or 2 when Dual-Spacer is enabled
  config: null,
  analysis: null
};

// DOM references
const dom = {
  presetSelect: document.getElementById('presetSelect'),
  btnCustomSeq: document.getElementById('btnCustomSeq'),
  btnExportToggle: document.getElementById('btnExportToggle'),
  exportMenu: document.getElementById('exportMenu'),
  exportFasta: document.getElementById('exportFasta'),
  exportCsv: document.getElementById('exportCsv'),
  exportJson: document.getElementById('exportJson'),
  langToggle: document.getElementById('langToggle'),
  langTr: document.getElementById('langTr'),
  langEn: document.getElementById('langEn'),

  presetDesc: document.getElementById('presetDesc'),
  metaOrganismVal: document.getElementById('metaOrganismVal'),
  metaLocusVal: document.getElementById('metaLocusVal'),
  metaPamVal: document.getElementById('metaPamVal'),
  metaModeVal: document.getElementById('metaModeVal'),

  kpiCleavageVal: document.getElementById('kpiCleavageVal'),
  kpiCleavageBadge: document.getElementById('kpiCleavageBadge'),
  kpiCleavageSub: document.getElementById('kpiCleavageSub'),
  kpiEscapeVal: document.getElementById('kpiEscapeVal'),
  kpiEscapeBadge: document.getElementById('kpiEscapeBadge'),
  kpiEscapeSub: document.getElementById('kpiEscapeSub'),
  kpiEscapeBar: document.getElementById('kpiEscapeBar'),
  kpiSurvivalVal: document.getElementById('kpiSurvivalVal'),
  kpiSurvivalBadge: document.getElementById('kpiSurvivalBadge'),
  kpiSurvivalSub: document.getElementById('kpiSurvivalSub'),
  kpiOutcomeVal: document.getElementById('kpiOutcomeVal'),
  kpiOutcomeBadge: document.getElementById('kpiOutcomeBadge'),
  kpiOutcomeSub: document.getElementById('kpiOutcomeSub'),

  petriCanvas: document.getElementById('petriCanvas'),
  ecologyCanvas: document.getElementById('ecologyCanvas'),
  sensitivityCanvas: document.getElementById('sensitivityCanvas'),
  btnPlayPause: document.getElementById('btnPlayPause'),
  btnRestart: document.getElementById('btnRestart'),
  btnSpeed: document.getElementById('btnSpeed'),
  genReadout: document.getElementById('genReadout'),

  locusTabs: document.getElementById('locusTabs'),
  tabLocus1: document.getElementById('tabLocus1'),
  tabLocus2: document.getElementById('tabLocus2'),
  mmSummaryPill: document.getElementById('mmSummaryPill'),
  seqGrid: document.getElementById('seqGrid'),
  sensLocusBadge: document.getElementById('sensLocusBadge'),

  btnMutatePam: document.getElementById('btnMutatePam'),
  btnMutateSeed: document.getElementById('btnMutateSeed'),
  btnMutateDistal: document.getElementById('btnMutateDistal'),
  btnToggleDual: document.getElementById('btnToggleDual'),
  btnResetPreset: document.getElementById('btnResetPreset'),

  sliderMu: document.getElementById('sliderMu'),
  valMu: document.getElementById('valMu'),
  sliderAcr: document.getElementById('sliderAcr'),
  valAcr: document.getElementById('valAcr'),
  sliderBurst: document.getElementById('sliderBurst'),
  valBurst: document.getElementById('valBurst'),
  sliderAcq: document.getElementById('sliderAcq'),
  valAcq: document.getElementById('valAcq'),

  tooltip: document.getElementById('floatingTooltip'),

  customModal: document.getElementById('customModal'),
  modalClose: document.getElementById('modalClose'),
  modalCancel: document.getElementById('modalCancel'),
  modalForm: document.getElementById('modalForm'),
  inputSpacer1: document.getElementById('inputSpacer1'),
  inputTarget1: document.getElementById('inputTarget1'),
  inputPam1: document.getElementById('inputPam1'),
  inputEnableDual: document.getElementById('inputEnableDual'),
  dualFieldsGroup: document.getElementById('dualFieldsGroup'),
  inputSpacer2: document.getElementById('inputSpacer2'),
  inputTarget2: document.getElementById('inputTarget2'),
  inputPam2: document.getElementById('inputPam2'),
  btnSyncTarget1: document.getElementById('btnSyncTarget1'),
  btnSyncTarget2: document.getElementById('btnSyncTarget2'),
  modalError: document.getElementById('modalError')
};

// Instantiate Canvas visualizers
const petriStage = new PetriArenaStage(dom.petriCanvas, {
  onHover: (info, cx, cy) => renderTooltip(info, cx, cy),
  onGenChange: (gen) => {
    const g = Math.round(gen);
    dom.genReadout.textContent = `${t('genLabel', state.lang)} ${g} / 120`;
    ecologyChart.setCurrentGen(gen);
  }
});

const ecologyChart = new EcologyChartRenderer(dom.ecologyCanvas, {
  onSeek: (gen) => petriStage.setGeneration(gen),
  onHover: (info, cx, cy) => renderTooltip(info, cx, cy)
});

const sensitivityChart = new SensitivityChartRenderer(dom.sensitivityCanvas, {
  onHover: (info, cx, cy) => renderTooltip(info, cx, cy)
});

/* ==========================================================================
   Preset Population & State Loading
   ========================================================================== */
function populatePresetDropdown() {
  const prev = state.presetId;
  dom.presetSelect.innerHTML = '';
  for (const p of PRESETS) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name[state.lang];
    dom.presetSelect.appendChild(opt);
  }
  dom.presetSelect.value = prev;
}

function loadPreset(presetId, resetTimeline = true) {
  const preset = getPresetById(presetId);
  state.presetId = preset.id;
  state.isCustom = false;
  state.activeLocus = 1;
  state.config = {
    spacer1: preset.spacer1,
    target1: preset.target1,
    pam1: preset.pam1,
    spacer2: preset.spacer2,
    target2: preset.target2,
    pam2: preset.pam2,
    dualSpacer: preset.dualSpacer,
    mutationRate: preset.mutationRate,
    acrInhibition: preset.acrInhibition,
    burstSize: preset.burstSize,
    spacerAcqRate: preset.spacerAcqRate
  };
  syncSlidersFromConfig();
  recomputeAndRender(resetTimeline);
}

function syncSlidersFromConfig() {
  const c = state.config;
  dom.sliderMu.value = muToSlider(c.mutationRate).toFixed(1);
  dom.valMu.textContent = formatSci(c.mutationRate);

  const acrPct = Math.round(c.acrInhibition * 100);
  dom.sliderAcr.value = String(acrPct);
  dom.valAcr.textContent = `${acrPct}%`;

  dom.sliderBurst.value = String(c.burstSize);
  dom.valBurst.textContent = String(c.burstSize);

  dom.sliderAcq.value = String(c.spacerAcqRate);
  dom.valAcq.textContent = Number(c.spacerAcqRate).toFixed(3);
}

/* ==========================================================================
   Core Recalculation & UI Synchronization
   ========================================================================== */
function recomputeAndRender(resetTimeline = false) {
  if (!state.config.dualSpacer) {
    state.activeLocus = 1;
  }

  state.analysis = analyzeState(state.config);

  // Sync canvas stages
  petriStage.setActiveLocus(state.activeLocus);
  petriStage.setAnalysis(state.analysis, resetTimeline);
  ecologyChart.setAnalysis(state.analysis);

  const activeSens = state.activeLocus === 2 && state.config.dualSpacer
    ? state.analysis.sensitivity2
    : state.analysis.sensitivity1;
  sensitivityChart.setData(activeSens);

  renderContextStrip();
  renderKpiCards();
  renderNucleotideEditor();
  updateDualToggleUI();
}

function renderContextStrip() {
  const preset = getPresetById(state.presetId);
  const lang = state.lang;
  const def = state.analysis.defense;
  const activeLocusObj = state.activeLocus === 2 && def.dualSpacer ? def.locus2 : def.locus1;

  if (state.isCustom) {
    dom.presetDesc.textContent = `${t('customPresetTag', lang)}: 5′-${state.config.target1}-[${state.config.pam1}]-3′`;
    dom.metaOrganismVal.textContent = 'SpCas9 (Custom)';
    dom.metaLocusVal.textContent = t('customPresetTag', lang);
  } else {
    dom.presetDesc.textContent = preset.description[lang];
    dom.metaOrganismVal.textContent = preset.organism[lang];
    dom.metaLocusVal.textContent = preset.targetLocus[lang];
  }

  const pamCat = activeLocusObj.pamResult.category;
  const pamKey = pamCat === 'canonical' ? 'pamCanonical' : pamCat === 'weak' ? 'pamWeak' : 'pamEscaped';
  dom.metaPamVal.textContent = `${activeLocusObj.pam} • ${t(pamKey, lang)}`;
  dom.metaModeVal.textContent = def.dualSpacer ? t('modeDual', lang) : t('modeSingle', lang);
}

function setBadge(el, text, variant) {
  el.textContent = text;
  el.className = `status-badge badge-${variant}`;
}

function renderKpiCards() {
  const lang = state.lang;
  const def = state.analysis.defense;
  const eco = state.analysis.ecology;

  // 1. Cas9 Cleavage Efficiency (%)
  const effPct = def.combinedEfficiency * 100;
  dom.kpiCleavageVal.textContent = `${effPct.toFixed(1)}%`;
  if (effPct >= 75) setBadge(dom.kpiCleavageBadge, t('badgeHigh', lang), 'emerald');
  else if (effPct >= 35) setBadge(dom.kpiCleavageBadge, t('badgePartial', lang), 'amber');
  else setBadge(dom.kpiCleavageBadge, t('badgeCollapsed', lang), 'crimson');

  if (def.dualSpacer) {
    dom.kpiCleavageSub.textContent = t('subDualFormula', lang, {
      e1: (def.locus1.efficiency * 100).toFixed(1),
      e2: (def.locus2.efficiency * 100).toFixed(1)
    });
  } else {
    dom.kpiCleavageSub.textContent = t('subSingleFormula', lang, {
      pam: def.locus1.pamResult.factor.toFixed(2),
      mm: def.locus1.totalMismatches,
      seedMm: def.locus1.seedMismatches
    });
  }

  // 2. Phage Escape Risk (0–100)
  const risk = eco.escapeRisk;
  dom.kpiEscapeVal.innerHTML = `${risk}<span class="kpi-unit">/100</span>`;
  dom.kpiEscapeBar.style.width = `${Math.max(4, risk)}%`;
  if (risk < 28) {
    setBadge(dom.kpiEscapeBadge, t('badgeRiskLow', lang), 'emerald');
    dom.kpiEscapeBar.style.backgroundColor = '#047857';
  } else if (risk < 62) {
    setBadge(dom.kpiEscapeBadge, t('badgeRiskMod', lang), 'amber');
    dom.kpiEscapeBar.style.backgroundColor = '#EA580C';
  } else {
    setBadge(dom.kpiEscapeBadge, t('badgeRiskCrit', lang), 'crimson');
    dom.kpiEscapeBar.style.backgroundColor = '#DC2626';
  }

  if (def.acrInhibition > 0.15) {
    dom.kpiEscapeSub.textContent = t('subEscapeAcr', lang, {
      acr: Math.round(def.acrInhibition * 100),
      mu: formatSci(eco.muEff)
    });
  } else {
    dom.kpiEscapeSub.textContent = t('subEscapeDetail', lang, {
      pesc: eco.peakPesc.toFixed(1),
      mu: formatSci(eco.muEff)
    });
  }

  // 3. Bacterial Survival Rate (%)
  const surv = eco.survivalPct;
  dom.kpiSurvivalVal.textContent = `${surv.toFixed(1)}%`;
  if (surv >= 65) setBadge(dom.kpiSurvivalBadge, t('badgeSurvHigh', lang), 'emerald');
  else if (surv >= 28) setBadge(dom.kpiSurvivalBadge, t('badgeSurvMod', lang), 'amber');
  else setBadge(dom.kpiSurvivalBadge, t('badgeSurvLow', lang), 'crimson');

  dom.kpiSurvivalSub.textContent = t('subSurvDetail', lang, {
    share: Math.round(eco.crisprSharePct),
    cfu: eco.avgBTotal.toFixed(1)
  });

  // 4. Ecological Outcome
  if (eco.outcome === 'CRISPR_VICTORY') {
    dom.kpiOutcomeVal.textContent = t('outcomeVictory', lang);
    setBadge(dom.kpiOutcomeBadge, t('outcomeVictoryBadge', lang), 'emerald');
    dom.kpiOutcomeSub.textContent = t('subOutcomeVictory', lang, { gen: eco.clearedGen ?? '—' });
  } else if (eco.outcome === 'RED_QUEEN') {
    dom.kpiOutcomeVal.textContent = t('outcomeRedQueen', lang);
    setBadge(dom.kpiOutcomeBadge, t('outcomeRedQueenBadge', lang), 'violet');
    dom.kpiOutcomeSub.textContent = t('subOutcomeRedQueen', lang);
  } else {
    dom.kpiOutcomeVal.textContent = t('outcomeCollapse', lang);
    setBadge(dom.kpiOutcomeBadge, t('outcomeCollapseBadge', lang), 'crimson');
    dom.kpiOutcomeSub.textContent = eco.dominantThreat === 'ESC'
      ? t('subOutcomeCollapseEsc', lang)
      : t('subOutcomeCollapseWT', lang);
  }
}

/* ==========================================================================
   Interactive Protospacer & PAM Nucleotide Editor
   ========================================================================== */
function renderNucleotideEditor() {
  const def = state.analysis.defense;
  const dual = def.dualSpacer;
  const useLocus2 = dual && state.activeLocus === 2;
  const locus = useLocus2 ? def.locus2 : def.locus1;
  const lang = state.lang;

  dom.locusTabs.hidden = !dual;
  dom.tabLocus1.classList.toggle('active', !useLocus2);
  dom.tabLocus2.classList.toggle('active', useLocus2);
  const locusPrefix = lang === 'en' ? 'Locus' : 'Lokus';
  dom.sensLocusBadge.textContent = useLocus2 ? `${locusPrefix} 2` : `${locusPrefix} 1`;

  // Mismatch summary pill
  if (locus.totalMismatches === 0) {
    dom.mmSummaryPill.textContent = t('mmSummaryZero', lang);
    dom.mmSummaryPill.classList.remove('has-mm');
  } else {
    dom.mmSummaryPill.textContent = t('mmSummaryCount', lang, {
      total: locus.totalMismatches,
      seed: locus.seedMismatches,
      distal: locus.distalMismatches
    });
    dom.mmSummaryPill.classList.add('has-mm');
  }

  const grid = dom.seqGrid;
  grid.innerHTML = '';

  // Row 1: Position numbers (1..20 + PAM 1..3)
  grid.appendChild(makeEl('div', 'seq-row-label', 'Pos'));
  for (let i = 1; i <= 20; i++) {
    const cls = i >= SEED_START ? 'seq-pos-num is-seed' : 'seq-pos-num';
    grid.appendChild(makeEl('div', cls, String(i)));
  }
  grid.appendChild(makeEl('div', 'seq-gap', ''));
  for (let p = 1; p <= 3; p++) {
    grid.appendChild(makeEl('div', 'seq-pos-num is-pam', `P${p}`));
  }

  // Row 2: sgRNA Spacer reference bases
  grid.appendChild(makeEl('div', 'seq-row-label', t('editorSpacerRow', lang)));
  for (let i = 0; i < 20; i++) {
    const p = locus.positions[i];
    const rnaChar = p.spacerBase === 'T' ? 'U' : p.spacerBase;
    const cls = p.isSeed ? 'seq-spacer-tile is-seed' : 'seq-spacer-tile';
    grid.appendChild(makeEl('div', cls, rnaChar));
  }
  grid.appendChild(makeEl('div', 'seq-gap', ''));
  for (const ref of ['N', 'G', 'G']) {
    grid.appendChild(makeEl('div', 'seq-spacer-tile is-pam-ref', ref));
  }

  // Row 3: Interactive clickable Phage DNA Target + 3-nt PAM
  grid.appendChild(makeEl('div', 'seq-row-label', t('editorTargetRow', lang)));
  for (let i = 0; i < 20; i++) {
    const p = locus.positions[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = p.targetBase;
    let cls = 'seq-target-btn';
    if (p.isSeed) cls += ' is-seed';
    if (!p.isMatch) cls += ' is-mismatch';
    if (p.pos === 17) cls += ' cut-left';
    btn.className = cls;
    btn.title = `${t('tipPos', lang, { pos: p.pos })} • ${p.spacerBase} → ${p.targetBase}`;

    btn.addEventListener('click', () => mutateProtospacer(i, 1));
    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      mutateProtospacer(i, -1);
    });
    grid.appendChild(btn);
  }

  grid.appendChild(makeEl('div', 'seq-gap', ''));

  const pamCat = locus.pamResult.category;
  const pamCls = pamCat === 'canonical' ? 'is-pam-ok' : pamCat === 'weak' ? 'is-pam-weak' : 'is-pam-bad';
  for (let j = 0; j < 3; j++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = locus.pam[j];
    btn.className = `seq-target-btn ${pamCls}`;
    btn.title = `PAM ${j + 1}: ${locus.pam}`;
    btn.addEventListener('click', () => mutatePam(j, 1));
    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      mutatePam(j, -1);
    });
    grid.appendChild(btn);
  }
}

function makeEl(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

function mutateProtospacer(index, dir) {
  const key = state.config.dualSpacer && state.activeLocus === 2 ? 'target2' : 'target1';
  const cur = state.config[key];
  state.config[key] = replaceChar(cur, index, cycleBase(cur[index], dir));
  recomputeAndRender(false);
}

function mutatePam(index, dir) {
  const key = state.config.dualSpacer && state.activeLocus === 2 ? 'pam2' : 'pam1';
  const cur = state.config[key];
  state.config[key] = replaceChar(cur, index, cycleBase(cur[index], dir));
  recomputeAndRender(false);
}

function updateDualToggleUI() {
  const isOn = Boolean(state.config.dualSpacer);
  dom.btnToggleDual.classList.toggle('active', isOn);
  dom.btnToggleDual.textContent = t(isOn ? 'btnToggleDualOn' : 'btnToggleDualOff', state.lang);
}

/* ==========================================================================
   Tooltip Renderer (Shared across Petri Arena, R-Loop, Ecology & Sensitivity)
   ========================================================================== */
function renderTooltip(info, clientX, clientY) {
  const tip = dom.tooltip;
  if (!info) {
    tip.hidden = true;
    return;
  }

  const lang = state.lang;
  let html = '';

  if (info.kind === 'rloop') {
    const d = info.data;
    if (d.type === 'pam') {
      html = `
        <div class="tt-title">${t('tipZonePam', lang)} (${d.pam})</div>
        <div class="tt-row"><span>SpCas9 PAM:</span><span>×${d.pamResult.factor.toFixed(2)}</span></div>
        <div class="tt-row"><span>Motif:</span><span>${d.pamResult.label}</span></div>
      `;
    } else {
      const p = d.posInfo;
      const zone = p.isSeed ? t('tipZoneSeed', lang) : t('tipZoneDistal', lang);
      const status = p.isMatch
        ? t('tipMatch', lang, { s: p.spacerBase === 'T' ? 'U' : p.spacerBase, t: p.targetBase })
        : t('tipMismatch', lang, { s: p.spacerBase === 'T' ? 'U' : p.spacerBase, t: p.targetBase });
      html = `
        <div class="tt-title">${t('tipPos', lang, { pos: p.pos })} • ${zone}</div>
        <div>${status}</div>
        <div class="tt-row"><span>${t('tipRetention', lang, { val: p.retention.toFixed(2) })}</span></div>
      `;
    }
  } else if (info.kind === 'bacterium') {
    const isCrispr = info.data.type === 'crispr';
    const effPct = (state.analysis.defense.combinedEfficiency * 100).toFixed(1);
    html = `
      <div class="tt-title">${t(isCrispr ? 'tipCellCrispr' : 'tipCellSens', lang)}</div>
      <div>${isCrispr ? t('tipDefenseStatus', lang, { eff: effPct }) : t('tipNaiveStatus', lang)}</div>
    `;
  } else if (info.kind === 'phage') {
    const isEsc = info.data.type === 'esc';
    const effPct = (state.analysis.defense.combinedEfficiency * 100).toFixed(1);
    html = `
      <div class="tt-title">${t(isEsc ? 'tipPhageEsc' : 'tipPhageWt', lang)}</div>
      <div>${isEsc ? t('tipEvadedStatus', lang) : t('tipDefenseStatus', lang, { eff: effPct })}</div>
    `;
  } else if (info.kind === 'ecology') {
    const f = info.frame;
    html = `
      <div class="tt-title">${t('tipGenHeader', lang, { gen: f.gen })}</div>
      <div class="tt-row"><span style="color:#34D399">B_crispr</span><span>${f.B_crispr.toFixed(1)}</span></div>
      <div class="tt-row"><span style="color:#94A3B8">B_sens</span><span>${f.B_sens.toFixed(1)}</span></div>
      <div class="tt-row"><span style="color:#FB923C">P_wt</span><span>${f.P_wt.toFixed(1)}</span></div>
      <div class="tt-row"><span style="color:#F87171">P_esc</span><span>${f.P_esc.toFixed(1)}</span></div>
    `;
  } else if (info.kind === 'sensitivity') {
    const it = info.item;
    const zone = it.zone === 'pam'
      ? t('tipZonePam', lang)
      : it.zone === 'seed'
        ? t('tipZoneSeed', lang)
        : t('tipZoneDistal', lang);
    const title = it.zone === 'pam' ? 'PAM (5′-NGG-3′)' : t('tipPos', lang, { pos: it.pos });
    html = `
      <div class="tt-title">${title} • ${zone}</div>
      <div>${t('tipResidualIfMut', lang, { val: it.residualPct.toFixed(1) })}</div>
      ${it.isMutated ? `<div class="tt-warn">◆ ${t('tipActiveMut', lang)} (${it.spacerBase} → ${it.targetBase})</div>` : ''}
    `;
  }

  tip.innerHTML = html;
  tip.hidden = false;

  const pad = 14;
  const tw = tip.offsetWidth || 220;
  const th = tip.offsetHeight || 70;
  let left = clientX + pad;
  let top = clientY + pad;
  if (left + tw > window.innerWidth - 10) left = clientX - tw - pad;
  if (top + th > window.innerHeight - 10) top = clientY - th - pad;
  tip.style.left = `${Math.max(8, left)}px`;
  tip.style.top = `${Math.max(8, top)}px`;
}

/* ==========================================================================
   Export Utilities (.fasta, .csv, .json)
   ========================================================================== */
function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportFastaFile() {
  const c = state.config;
  const def = state.analysis.defense;
  const lines = [
    `>FajKalkan_Spacer1_sgRNA | efficiency=${(def.locus1.efficiency * 100).toFixed(1)}% | mismatches=${def.locus1.totalMismatches}`,
    c.spacer1,
    `>FajKalkan_PhageTarget1_plus_PAM | PAM=${c.pam1} | pam_category=${def.locus1.pamResult.category}`,
    `${c.target1}${c.pam1}`
  ];
  if (c.dualSpacer) {
    lines.push(
      `>FajKalkan_Spacer2_sgRNA | efficiency=${(def.locus2.efficiency * 100).toFixed(1)}% | mismatches=${def.locus2.totalMismatches}`,
      c.spacer2,
      `>FajKalkan_PhageTarget2_plus_PAM | PAM=${c.pam2} | pam_category=${def.locus2.pamResult.category}`,
      `${c.target2}${c.pam2}`
    );
  }
  triggerDownload(`fajkalkan_${state.presetId}.fasta`, lines.join('\n') + '\n', 'text/plain;charset=utf-8');
}

function exportCsvFile() {
  const traj = state.analysis.ecology.trajectory;
  const rows = ['generation,B_crispr,B_sens,B_total,P_wt,P_esc,P_total'];
  for (const r of traj) {
    rows.push(`${r.gen},${r.B_crispr},${r.B_sens},${r.B_total},${r.P_wt},${r.P_esc},${r.P_total}`);
  }
  triggerDownload(`fajkalkan_${state.presetId}_trajectory.csv`, rows.join('\n') + '\n', 'text/csv;charset=utf-8');
}

function exportJsonFile() {
  const report = {
    tool: 'FajKalkan',
    timestamp: new Date().toISOString(),
    presetId: state.isCustom ? 'custom' : state.presetId,
    parameters: state.config,
    summary: {
      combinedCleavageEfficiencyPct: Number((state.analysis.defense.combinedEfficiency * 100).toFixed(2)),
      locus1EfficiencyPct: Number((state.analysis.defense.locus1.efficiency * 100).toFixed(2)),
      locus2EfficiencyPct: Number((state.analysis.defense.locus2.efficiency * 100).toFixed(2)),
      escapeRiskIndex: state.analysis.ecology.escapeRisk,
      bacterialSurvivalPct: Number(state.analysis.ecology.survivalPct.toFixed(2)),
      ecologicalOutcome: state.analysis.ecology.outcome,
      effectiveEscapeMutationRate: state.analysis.ecology.muEff
    },
    trajectory: state.analysis.ecology.trajectory
  };
  triggerDownload(`fajkalkan_${state.presetId}_report.json`, JSON.stringify(report, null, 2), 'application/json;charset=utf-8');
}

/* ==========================================================================
   Custom Sequence Modal Logic
   ========================================================================== */
function openCustomModal() {
  const c = state.config;
  dom.inputSpacer1.value = c.spacer1;
  dom.inputTarget1.value = c.target1;
  dom.inputPam1.value = c.pam1;
  dom.inputEnableDual.checked = Boolean(c.dualSpacer);
  dom.dualFieldsGroup.hidden = !c.dualSpacer;
  dom.inputSpacer2.value = c.spacer2;
  dom.inputTarget2.value = c.target2;
  dom.inputPam2.value = c.pam2;
  dom.modalError.hidden = true;
  dom.customModal.hidden = false;
  dom.inputSpacer1.focus();
}

function closeCustomModal() {
  dom.customModal.hidden = true;
}

function handleCustomSubmit(e) {
  e.preventDefault();
  const s1 = dom.inputSpacer1.value.trim().toUpperCase();
  const t1 = dom.inputTarget1.value.trim().toUpperCase();
  const p1 = dom.inputPam1.value.trim().toUpperCase();
  const dual = dom.inputEnableDual.checked;
  const s2 = dom.inputSpacer2.value.trim().toUpperCase();
  const t2 = dom.inputTarget2.value.trim().toUpperCase();
  const p2 = dom.inputPam2.value.trim().toUpperCase();

  let errKey = null;
  if (!isValidDna(s1, 20)) errKey = 'errInvalidSpacer1';
  else if (!isValidDna(t1, 20)) errKey = 'errInvalidTarget1';
  else if (!isValidDna(p1, 3)) errKey = 'errInvalidPam1';
  else if (dual && !isValidDna(s2, 20)) errKey = 'errInvalidSpacer2';
  else if (dual && !isValidDna(t2, 20)) errKey = 'errInvalidTarget2';
  else if (dual && !isValidDna(p2, 3)) errKey = 'errInvalidPam2';

  if (errKey) {
    dom.modalError.textContent = t(errKey, state.lang);
    dom.modalError.hidden = false;
    return;
  }

  state.isCustom = true;
  state.config.spacer1 = s1;
  state.config.target1 = t1;
  state.config.pam1 = p1;
  state.config.dualSpacer = dual;
  if (dual) {
    state.config.spacer2 = s2;
    state.config.target2 = t2;
    state.config.pam2 = p2;
  }
  closeCustomModal();
  recomputeAndRender(true);
}

/* ==========================================================================
   Language Switching
   ========================================================================== */
function setLanguage(lang) {
  state.lang = lang === 'en' ? 'en' : 'tr';
  dom.langTr.classList.toggle('active', state.lang === 'tr');
  dom.langEn.classList.toggle('active', state.lang === 'en');

  applyDomTranslations(state.lang);
  populatePresetDropdown();
  petriStage.setLanguage(state.lang);
  ecologyChart.setLanguage(state.lang);
  sensitivityChart.setLanguage(state.lang);

  dom.btnPlayPause.textContent = t(petriStage.playing ? 'btnPause' : 'btnPlay', state.lang);
  dom.genReadout.textContent = `${t('genLabel', state.lang)} ${Math.round(petriStage.currentGen)} / 120`;

  renderContextStrip();
  renderKpiCards();
  renderNucleotideEditor();
  updateDualToggleUI();
}

/* ==========================================================================
   Event Wiring & Initialization
   ========================================================================== */
function bindEvents() {
  dom.presetSelect.addEventListener('change', (e) => {
    loadPreset(e.target.value, true);
  });

  dom.langToggle.addEventListener('click', () => {
    setLanguage(state.lang === 'tr' ? 'en' : 'tr');
  });

  // Export menu
  dom.btnExportToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = dom.exportMenu.hidden;
    dom.exportMenu.hidden = !isHidden;
    dom.btnExportToggle.setAttribute('aria-expanded', String(isHidden));
  });
  document.addEventListener('click', () => {
    if (!dom.exportMenu.hidden) {
      dom.exportMenu.hidden = true;
      dom.btnExportToggle.setAttribute('aria-expanded', 'false');
    }
  });
  dom.exportFasta.addEventListener('click', exportFastaFile);
  dom.exportCsv.addEventListener('click', exportCsvFile);
  dom.exportJson.addEventListener('click', exportJsonFile);

  // Playback transport
  dom.btnPlayPause.addEventListener('click', () => {
    const next = !petriStage.playing;
    petriStage.setPlaying(next);
    dom.btnPlayPause.textContent = t(next ? 'btnPause' : 'btnPlay', state.lang);
  });
  dom.btnRestart.addEventListener('click', () => {
    petriStage.restart();
    dom.btnPlayPause.textContent = t('btnPause', state.lang);
  });
  dom.btnSpeed.addEventListener('click', () => {
    const nextSpd = petriStage.speed === 1 ? 2 : 1;
    petriStage.setSpeed(nextSpd);
    dom.btnSpeed.textContent = `${nextSpd}×`;
  });

  // Locus tabs (Dual-Spacer)
  dom.tabLocus1.addEventListener('click', () => {
    state.activeLocus = 1;
    recomputeAndRender(false);
  });
  dom.tabLocus2.addEventListener('click', () => {
    if (!state.config.dualSpacer) return;
    state.activeLocus = 2;
    recomputeAndRender(false);
  });

  // Quick Mutation Actions
  dom.btnMutatePam.addEventListener('click', () => {
    const key = state.config.dualSpacer && state.activeLocus === 2 ? 'pam2' : 'pam1';
    const cur = state.config[key];
    // Cycle NGG -> TGA (weak) -> TAA (complete escape) -> TGG (restore)
    if (cur[1] === 'G' && cur[2] === 'G') state.config[key] = `${cur[0]}GA`;
    else if (cur[1] === 'G' && cur[2] === 'A') state.config[key] = `${cur[0]}AA`;
    else state.config[key] = `${cur[0]}GG`;
    recomputeAndRender(false);
  });

  dom.btnMutateSeed.addEventListener('click', () => {
    const tKey = state.config.dualSpacer && state.activeLocus === 2 ? 'target2' : 'target1';
    const sKey = state.config.dualSpacer && state.activeLocus === 2 ? 'spacer2' : 'spacer1';
    const idx = 17; // 1-based Position 18 (3 bp upstream of PAM, inside Seed)
    const sBase = state.config[sKey][idx];
    const curBase = state.config[tKey][idx];
    const nextBase = curBase === sBase ? (sBase === 'A' ? 'C' : 'A') : sBase;
    state.config[tKey] = replaceChar(state.config[tKey], idx, nextBase);
    recomputeAndRender(false);
  });

  dom.btnMutateDistal.addEventListener('click', () => {
    const tKey = state.config.dualSpacer && state.activeLocus === 2 ? 'target2' : 'target1';
    const sKey = state.config.dualSpacer && state.activeLocus === 2 ? 'spacer2' : 'spacer1';
    const idx = 2; // 1-based Position 3 (Distal tolerant zone)
    const sBase = state.config[sKey][idx];
    const curBase = state.config[tKey][idx];
    const nextBase = curBase === sBase ? (sBase === 'T' ? 'G' : 'T') : sBase;
    state.config[tKey] = replaceChar(state.config[tKey], idx, nextBase);
    recomputeAndRender(false);
  });

  dom.btnToggleDual.addEventListener('click', () => {
    state.config.dualSpacer = !state.config.dualSpacer;
    if (!state.config.dualSpacer) state.activeLocus = 1;
    recomputeAndRender(false);
  });

  dom.btnResetPreset.addEventListener('click', () => {
    loadPreset(state.presetId, true);
  });

  // Biophysical parameter sliders
  dom.sliderMu.addEventListener('input', (e) => {
    const mu = sliderToMu(e.target.value);
    state.config.mutationRate = mu;
    dom.valMu.textContent = formatSci(mu);
    recomputeAndRender(false);
  });

  dom.sliderAcr.addEventListener('input', (e) => {
    const pct = Number(e.target.value);
    state.config.acrInhibition = pct / 100;
    dom.valAcr.textContent = `${pct}%`;
    recomputeAndRender(false);
  });

  dom.sliderBurst.addEventListener('input', (e) => {
    const burst = Number(e.target.value);
    state.config.burstSize = burst;
    dom.valBurst.textContent = String(burst);
    recomputeAndRender(false);
  });

  dom.sliderAcq.addEventListener('input', (e) => {
    const acq = Number(e.target.value);
    state.config.spacerAcqRate = acq;
    dom.valAcq.textContent = acq.toFixed(3);
    recomputeAndRender(false);
  });

  // Custom sequence modal
  dom.btnCustomSeq.addEventListener('click', openCustomModal);
  dom.modalClose.addEventListener('click', closeCustomModal);
  dom.modalCancel.addEventListener('click', closeCustomModal);
  dom.customModal.addEventListener('click', (e) => {
    if (e.target === dom.customModal) closeCustomModal();
  });
  dom.inputEnableDual.addEventListener('change', (e) => {
    dom.dualFieldsGroup.hidden = !e.target.checked;
  });
  dom.btnSyncTarget1.addEventListener('click', () => {
    dom.inputTarget1.value = dom.inputSpacer1.value.trim().toUpperCase();
  });
  dom.btnSyncTarget2.addEventListener('click', () => {
    dom.inputTarget2.value = dom.inputSpacer2.value.trim().toUpperCase();
  });
  dom.modalForm.addEventListener('submit', handleCustomSubmit);

  // Responsive canvas resize
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      petriStage.resize();
      ecologyChart.resize();
      sensitivityChart.resize();
    }, 80);
  });
}

// Boot application
function init() {
  populatePresetDropdown();
  applyDomTranslations(state.lang);
  bindEvents();
  loadPreset(PRESETS[0].id, true);
  petriStage.start();
}

init();
