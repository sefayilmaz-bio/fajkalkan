/**
 * FajKalkan — Biophysical SpCas9 Cleavage & Co-Evolutionary Ecology Engine
 *
 * 1. SpCas9 CFD / Seed-Weighted Molecular Cleavage Model (Doench et al., Nat Biotechnol 2016)
 *    - 20-nt protospacer (pos 1..12 distal, pos 13..20 PAM-proximal 8-nt Seed) + 3-nt PAM
 *    - Canonical 5'-NGG-3' PAM = 1.00×; Weak NAG (~0.19×) / NGA (~0.145×); Other PAM = 0.00× (total escape)
 *    - Single seed mismatch cuts efficiency to ~0.08–0.22; distal mismatch retains ~0.60–0.88
 *    - 2+ seed mismatches cooperatively abolish cleavage (<0.02)
 *    - Anti-CRISPR AcrIIA4 scales cleavage by (1 - acrInhibition)
 *    - Dual-Spacer (Multiplex) combined escape: P_escape = (1 - E1) * (1 - E2)
 *
 * 2. Coupled Co-Evolutionary Ecology ODE Simulator (4th-order Runge-Kutta)
 *    - Tracks B_sens, B_crispr, P_wt, P_esc over 120 microbial generations
 */

export const DNA_BASES = ['A', 'C', 'G', 'T'];
export const SEED_START = 13; // 1-based inclusive (positions 13..20 = 8-nt PAM-proximal seed)
export const SEED_END = 20;
export const E_MAX_SPCAS9 = 0.985;

/**
 * Position-specific mismatch retention factors (1-indexed: index 0..19 -> pos 1..20)
 * Inspired by Doench et al. (2016) SpCas9 CFD matrix.
 * Pos 1..12 (Distal): 0.60–0.90 tolerant decay toward seed boundary.
 * Pos 13..20 (Seed): 0.09–0.22 sharp drop in PAM-proximal R-loop initiation zone.
 */
export const POSITION_RETENTION = [
  0.90, // Pos 1 (5' distal)
  0.88, // Pos 2
  0.86, // Pos 3
  0.83, // Pos 4
  0.80, // Pos 5
  0.77, // Pos 6
  0.74, // Pos 7
  0.71, // Pos 8
  0.68, // Pos 9
  0.65, // Pos 10
  0.62, // Pos 11
  0.59, // Pos 12
  0.22, // Pos 13 (Seed start — 8 bp upstream of PAM)
  0.19, // Pos 14
  0.17, // Pos 15
  0.15, // Pos 16
  0.14, // Pos 17 (just 5' of cut site 17|18)
  0.13, // Pos 18 (3 bp upstream of PAM, 3' of cut site)
  0.11, // Pos 19
  0.09  // Pos 20 (1 bp upstream of PAM)
];

/**
 * Validate DNA sequence strictly against [ACGT] and exact length.
 */
export function isValidDna(seq, expectedLen) {
  if (typeof seq !== 'string') return false;
  const clean = seq.trim().toUpperCase();
  return clean.length === expectedLen && /^[ACGT]+$/.test(clean);
}

/**
 * Score 3-nt PAM sequence for SpCas9 recognition.
 */
export function scorePam(pamRaw) {
  const pam = String(pamRaw || '').toUpperCase().trim();
  if (pam.length !== 3 || !/^[ACGT]{3}$/.test(pam)) {
    return { factor: 0, category: 'escaped', label: 'INVALID' };
  }
  const b2 = pam[1];
  const b3 = pam[2];

  // Canonical 5'-NGG-3'
  if (b2 === 'G' && b3 === 'G') {
    return { factor: 1.0, category: 'canonical', label: 'NGG' };
  }
  // Weak non-canonical PAMs (~0.14–0.20x per Doench 2016 / Hsu 2013)
  if (b2 === 'A' && b3 === 'G') {
    return { factor: 0.195, category: 'weak', label: 'NAG' };
  }
  if (b2 === 'G' && b3 === 'A') {
    return { factor: 0.145, category: 'weak', label: 'NGA' };
  }
  // All other PAMs abolish SpCas9 PAM-interacting domain docking
  return { factor: 0.0, category: 'escaped', label: pam };
}

/**
 * Subtle base-pair chemistry modifier for RNA:DNA heteroduplex mismatches.
 * rG:dT (spacer G vs target A -> template T) and rU:dG (spacer T vs target C -> template G)
 * are wobble-tolerated slightly better than bulky purine-purine clashes.
 */
function mismatchTypeModifier(spacerBase, targetBase, isSeed) {
  const pair = `${spacerBase}>${targetBase}`;
  // Wobble pairs in RNA:template-DNA heteroduplex
  if (pair === 'G>A' || pair === 'T>C') {
    return isSeed ? 1.12 : 1.06;
  }
  // Bulky purine:purine steric clash (spacer A/G vs target T/C -> template A/G)
  if (pair === 'A>T' || pair === 'G>C' || pair === 'A>C' || pair === 'G>T') {
    return isSeed ? 0.90 : 0.94;
  }
  return 1.0;
}

/**
 * GC content modulation for sgRNA-DNA R-loop stability (optimal 35–75% GC).
 */
function gcStabilityFactor(spacer) {
  let gc = 0;
  for (let i = 0; i < spacer.length; i++) {
    if (spacer[i] === 'G' || spacer[i] === 'C') gc++;
  }
  const gcFrac = gc / Math.max(1, spacer.length);
  if (gcFrac >= 0.35 && gcFrac <= 0.75) return 1.0;
  if (gcFrac < 0.35) return 0.90 + (gcFrac / 0.35) * 0.10;
  return 1.0 - ((gcFrac - 0.75) / 0.25) * 0.10;
}

/**
 * Evaluate a single 20-nt spacer against a 20-nt phage protospacer + 3-nt PAM.
 */
export function evaluateSingleTarget(spacerRaw, targetRaw, pamRaw, acrInhibition = 0) {
  const spacer = String(spacerRaw || '').toUpperCase().trim();
  const target = String(targetRaw || '').toUpperCase().trim();
  const pam = String(pamRaw || '').toUpperCase().trim();
  const acr = Math.max(0, Math.min(0.95, Number(acrInhibition) || 0));

  const pamResult = scorePam(pam);
  const gcFactor = gcStabilityFactor(spacer);

  let cfdProduct = 1.0;
  let totalMismatches = 0;
  let seedMismatches = 0;
  let distalMismatches = 0;
  const positions = [];

  for (let i = 0; i < 20; i++) {
    const pos = i + 1;
    const sBase = spacer[i] || 'A';
    const tBase = target[i] || 'A';
    const isSeed = pos >= SEED_START;
    const isMatch = sBase === tBase;

    let retention = 1.0;
    if (!isMatch) {
      totalMismatches++;
      if (isSeed) seedMismatches++;
      else distalMismatches++;

      const baseRet = POSITION_RETENTION[i];
      const mod = mismatchTypeModifier(sBase, tBase, isSeed);
      retention = Math.max(0.05, Math.min(isSeed ? 0.24 : 0.93, baseRet * mod));
      cfdProduct *= retention;
    }

    positions.push({
      pos,
      spacerBase: sBase,
      targetBase: tBase,
      isSeed,
      isMatch,
      retention
    });
  }

  // Cooperative R-loop stalling when 2+ mismatches occur inside the PAM-proximal 8-nt Seed
  if (seedMismatches >= 2) {
    cfdProduct = Math.min(0.018, cfdProduct * 0.32);
  } else if (totalMismatches >= 4) {
    // Cumulative destabilization across duplex
    cfdProduct *= Math.pow(0.75, totalMismatches - 3);
  }

  const rawEfficiency = Math.max(0, Math.min(0.99, E_MAX_SPCAS9 * gcFactor * pamResult.factor * cfdProduct));
  const efficiency = Math.max(0, Math.min(0.99, rawEfficiency * (1 - acr)));

  return {
    spacer,
    target,
    pam,
    pamResult,
    gcFactor,
    cfdProduct,
    rawEfficiency,
    efficiency,
    acrFactor: 1 - acr,
    totalMismatches,
    seedMismatches,
    distalMismatches,
    positions
  };
}

/**
 * Evaluate full CRISPR defense configuration (Single-Spacer or Dual-Spacer Multiplex).
 */
export function evaluateDefense(config) {
  const acr = Math.max(0, Math.min(0.95, Number(config.acrInhibition) || 0));
  const dualSpacer = Boolean(config.dualSpacer);

  const locus1 = evaluateSingleTarget(config.spacer1, config.target1, config.pam1, acr);
  const locus2 = evaluateSingleTarget(
    config.spacer2 || config.spacer1,
    config.target2 || config.target1,
    config.pam2 || config.pam1,
    acr
  );

  const escapeProb = dualSpacer
    ? (1 - locus1.efficiency) * (1 - locus2.efficiency)
    : (1 - locus1.efficiency);

  const combinedEfficiency = Math.max(0, Math.min(0.9999, 1 - escapeProb));

  return {
    dualSpacer,
    acrInhibition: acr,
    locus1,
    locus2,
    combinedEfficiency,
    molecularEscapeProb: escapeProb
  };
}

/**
 * Compute Per-Position Cleavage Sensitivity Profile for the active locus (1..20 + PAM).
 * Shows residual Cas9 cleavage efficiency (%) if a single point mutation strikes each position
 * on an intact target, while flagging positions currently mutated in the user's phage target.
 */
export function computePositionSensitivity(spacerRaw, targetRaw, pamRaw, acrInhibition = 0) {
  const spacer = String(spacerRaw || '').toUpperCase().trim();
  const target = String(targetRaw || '').toUpperCase().trim();
  const pam = String(pamRaw || '').toUpperCase().trim();
  const acr = Math.max(0, Math.min(0.95, Number(acrInhibition) || 0));
  const gcFactor = gcStabilityFactor(spacer);
  const items = [];

  for (let i = 0; i < 20; i++) {
    const pos = i + 1;
    const isSeed = pos >= SEED_START;
    const sBase = spacer[i] || 'A';
    const tBase = target[i] || 'A';
    const isCurrentlyMutated = sBase !== tBase;

    // Average residual cleavage across the 3 possible single-base substitutions at position `pos`
    let sumEff = 0;
    let count = 0;
    for (const alt of DNA_BASES) {
      if (alt === sBase) continue;
      const mod = mismatchTypeModifier(sBase, alt, isSeed);
      const ret = Math.max(0.05, Math.min(isSeed ? 0.24 : 0.93, POSITION_RETENTION[i] * mod));
      sumEff += E_MAX_SPCAS9 * gcFactor * ret * (1 - acr);
      count++;
    }
    const meanResidual = (sumEff / Math.max(1, count)) * 100;

    // If currently mutated, also store exact retention at this position
    const currentRet = isCurrentlyMutated
      ? Math.max(0.05, Math.min(isSeed ? 0.24 : 0.93, POSITION_RETENTION[i] * mismatchTypeModifier(sBase, tBase, isSeed)))
      : 1.0;

    items.push({
      index: i,
      label: String(pos),
      pos,
      zone: isSeed ? 'seed' : 'distal',
      residualPct: meanResidual,
      isMutated: isCurrentlyMutated,
      spacerBase: sBase,
      targetBase: tBase,
      currentRetention: currentRet
    });
  }

  // Add PAM sensitivity bar (pos 21): average residual cleavage if either G in NGG mutates
  const pamScoreNow = scorePam(pam);
  const pamMutated = pamScoreNow.category !== 'canonical';
  // Mutating either position 2 or 3 of NGG -> 1/6 chance NAG (0.195), 1/6 chance NGA (0.145), 4/6 chance 0.00
  const meanPamResidual = E_MAX_SPCAS9 * gcFactor * ((0.195 + 0.145) / 6) * (1 - acr) * 100;

  items.push({
    index: 20,
    label: 'PAM',
    pos: 21,
    zone: 'pam',
    residualPct: meanPamResidual,
    isMutated: pamMutated,
    spacerBase: 'NGG',
    targetBase: pam,
    currentRetention: pamScoreNow.factor
  });

  return items;
}

/**
 * Coupled 4-Compartment Co-Evolutionary Ecology Simulator (RK4 ODE)
 *
 * State:
 *   Bs = Naive / CRISPR-off bacteria (×10^7 CFU/mL)
 *   Bc = CRISPR-immune bacteria carrying active spacer(s) (×10^7 CFU/mL)
 *   Pw = Wild-type phage carrying the currently edited sequence (×10^7 PFU/mL)
 *   Pe = De novo PAM/Seed escape mutant phage (×10^7 PFU/mL)
 */
export function runEcologySimulation(config, defense) {
  const generations = 120;
  const subSteps = 4;
  const dt = 1 / subSteps;

  const K = 100.0; // Carrying capacity (10^9 CFU/mL = 100 × 10^7)
  const rBase = 0.44; // Intrinsic bacterial growth rate per generation
  const costCrispr = defense.dualSpacer ? 0.030 : 0.016; // Mild Cas9/crRNA metabolic cost
  const phi = 0.0052; // Phage adsorption rate constant
  const beta = Math.max(15, Math.min(160, Number(config.burstSize) || 60));
  const mu = Math.max(1e-6, Math.min(0.01, Number(config.mutationRate) || 1.2e-4));
  const alphaAcq = Math.max(0, Math.min(0.12, Number(config.spacerAcqRate) || 0.02));
  const decayPhage = 0.18; // Natural virion decay / washout
  const decayBact = 0.025; // Basal bacterial washout

  const E = defense.combinedEfficiency;
  const E1 = defense.locus1.efficiency;
  const E2 = defense.locus2.efficiency;
  const acr = defense.acrInhibition;

  // Effective escape mutation rate per phage replication event:
  // ~10-12 critical PAM/Seed sites produce escape mutants for a single active spacer.
  // In Dual-Spacer mode with BOTH loci actively cleaving, simultaneous double-escape is exponentially suppressed.
  const singleTargetEscapeProb = Math.min(0.18, 12.0 * mu);
  let muEff = 0;

  if (E > 0.35) {
    if (defense.dualSpacer && E1 > 0.45 && E2 > 0.45) {
      // Exponential multiplex suppression: requires concurrent mutations at both independent loci
      muEff = Math.min(0.01, singleTargetEscapeProb * singleTargetEscapeProb * 1.2);
    } else {
      muEff = singleTargetEscapeProb;
    }
  } else {
    // Phage sequence ALREADY evades Cas9 (e.g., PAM escape, Seed mutation, or strong AcrIIA4);
    // wild-type P_wt itself acts as the escaping invader.
    muEff = 0;
  }

  // Allee demographic establishment threshold for de novo escape mutants
  // (prevents fractional sub-virion "atto-fox" blowups when wild-type phage is cleared swiftly)
  const K_allee = 0.28;

  // Residual host adaptation / primed spacer acquisition against P_esc
  // Enables Red Queen oscillations when escape mutants establish at high mutation pressure
  const E_esc_base = (defense.dualSpacer ? 0.12 : 0.04) * (1 - acr);
  const primingFeedback = alphaAcq * 3.8 * (1 - acr);

  // Initial populations
  let Bs = 22.0;
  let Bc = 58.0;
  let Pw = 24.0;
  let Pe = 0.0;
  let adaptMemory = 0.0; // Tracks bacterial primed adaptation to P_esc (0..0.78)

  function derivatives(s) {
    const { bs, bc, pw, pe, mem } = s;
    const bTot = Math.max(0, bs + bc);
    const logistic = Math.max(0, 1 - bTot / K);

    // Effective CRISPR clearance against P_esc improves slowly with primed spacer acquisition
    const effEsc = Math.min(0.82, E_esc_base + mem * (1 - acr));

    // Adsorption fluxes
    const ads_bs_pw = phi * bs * pw;
    const ads_bs_pe = phi * bs * pe;
    const ads_bc_pw = phi * bc * pw;
    const ads_bc_pe = phi * bc * pe;

    // Infections that succeed (escape Cas9 cleavage)
    const inf_bc_pw = ads_bc_pw * (1 - E);
    const inf_bc_pe = ads_bc_pe * (1 - effEsc);

    // Phage lysed out of B_sens (with spacer acquisition fraction converting B_sens -> B_crispr)
    const acq_pw = alphaAcq * ads_bs_pw * (1 - acr * 0.7);
    const acq_pe = alphaAcq * 0.55 * ads_bs_pe * (1 - acr * 0.7);
    const inf_bs_pw = Math.max(0, ads_bs_pw - acq_pw);
    const inf_bs_pe = Math.max(0, ads_bs_pe - acq_pe);

    // Newly produced virions scaled to biological density units (beta / 15)
    const burstScale = beta / 15.0;
    const rawWtProgeny = burstScale * (inf_bs_pw + inf_bc_pw);
    const newEscFromMut = rawWtProgeny * muEff;
    const newWtProgeny = rawWtProgeny * (1 - muEff);
    const alleeEsc = pe > 0 ? pe / (pe + K_allee) : 0;
    const newEscProgeny = burstScale * (inf_bs_pe + inf_bc_pe) * alleeEsc;

    // Bacterial dynamics
    const dBs = rBase * bs * logistic - inf_bs_pw - inf_bs_pe - acq_pw - acq_pe - decayBact * bs;
    const dBc = (rBase - costCrispr) * bc * logistic + acq_pw + acq_pe - inf_bc_pw - inf_bc_pe - decayBact * bc;

    // Phage dynamics (adsorption onto B_crispr removes virions even when cleaved by Cas9)
    const dPw = newWtProgeny - ads_bs_pw - ads_bc_pw - decayPhage * pw;
    const dPe = newEscProgeny + newEscFromMut - ads_bs_pe - ads_bc_pe - decayPhage * pe;

    // Primed adaptation dynamics: builds when P_esc challenges surviving B_crispr
    const dMem = primingFeedback * (pe / (pe + 14)) * (bc / (bc + 18)) * (0.78 - mem) - 0.012 * mem;

    return { dBs, dBc, dPw, dPe, dMem };
  }

  const trajectory = [];
  let peakPwt = Pw;
  let peakPesc = 0;
  let clearedGen = null;

  for (let gen = 0; gen <= generations; gen++) {
    const bTotal = Bs + Bc;
    const pTotal = Pw + Pe;
    if (Pw > peakPwt) peakPwt = Pw;
    if (Pe > peakPesc) peakPesc = Pe;
    if (clearedGen === null && gen > 2 && pTotal < 0.8 && bTotal > 45) {
      clearedGen = gen;
    }

    trajectory.push({
      gen,
      B_sens: Number(Bs.toFixed(3)),
      B_crispr: Number(Bc.toFixed(3)),
      P_wt: Number(Pw.toFixed(3)),
      P_esc: Number(Pe.toFixed(3)),
      B_total: Number(bTotal.toFixed(3)),
      P_total: Number(pTotal.toFixed(3))
    });

    if (gen === generations) break;

    // 4th-order Runge-Kutta integration
    for (let step = 0; step < subSteps; step++) {
      const s0 = { bs: Bs, bc: Bc, pw: Pw, pe: Pe, mem: adaptMemory };
      const k1 = derivatives(s0);

      const s1 = {
        bs: Math.max(0, Bs + 0.5 * dt * k1.dBs),
        bc: Math.max(0, Bc + 0.5 * dt * k1.dBc),
        pw: Math.max(0, Pw + 0.5 * dt * k1.dPw),
        pe: Math.max(0, Pe + 0.5 * dt * k1.dPe),
        mem: Math.max(0, Math.min(0.75, adaptMemory + 0.5 * dt * k1.dMem))
      };
      const k2 = derivatives(s1);

      const s2 = {
        bs: Math.max(0, Bs + 0.5 * dt * k2.dBs),
        bc: Math.max(0, Bc + 0.5 * dt * k2.dBc),
        pw: Math.max(0, Pw + 0.5 * dt * k2.dPw),
        pe: Math.max(0, Pe + 0.5 * dt * k2.dPe),
        mem: Math.max(0, Math.min(0.75, adaptMemory + 0.5 * dt * k2.dMem))
      };
      const k3 = derivatives(s2);

      const s3 = {
        bs: Math.max(0, Bs + dt * k3.dBs),
        bc: Math.max(0, Bc + dt * k3.dBc),
        pw: Math.max(0, Pw + dt * k3.dPw),
        pe: Math.max(0, Pe + dt * k3.dPe),
        mem: Math.max(0, Math.min(0.75, adaptMemory + dt * k3.dMem))
      };
      const k4 = derivatives(s3);

      Bs = Math.max(0, Math.min(K * 1.1, Bs + (dt / 6) * (k1.dBs + 2 * k2.dBs + 2 * k3.dBs + k4.dBs)));
      Bc = Math.max(0, Math.min(K * 1.1, Bc + (dt / 6) * (k1.dBc + 2 * k2.dBc + 2 * k3.dBc + k4.dBc)));
      Pw = Math.max(0, Math.min(450, Pw + (dt / 6) * (k1.dPw + 2 * k2.dPw + 2 * k3.dPw + k4.dPw)));
      Pe = Math.max(0, Math.min(450, Pe + (dt / 6) * (k1.dPe + 2 * k2.dPe + 2 * k3.dPe + k4.dPe)));
      adaptMemory = Math.max(0, Math.min(0.80, adaptMemory + (dt / 6) * (k1.dMem + 2 * k2.dMem + 2 * k3.dMem + k4.dMem)));

      // Extinction floor to prevent sub-1e-4 numerical ghosts
      if (Pw < 1e-4) Pw = 0;
      if (Pe < 1e-4 && Pw < 1e-3) Pe = 0;
      if (Bs < 1e-4) Bs = 0;
      if (Bc < 1e-4) Bc = 0;
    }
  }

  // Late-phase summary (last 16 generations to smooth Red Queen waves)
  const tail = trajectory.slice(-16);
  const avgBTotal = tail.reduce((a, x) => a + x.B_total, 0) / tail.length;
  const avgBCrispr = tail.reduce((a, x) => a + x.B_crispr, 0) / tail.length;
  const avgPwt = tail.reduce((a, x) => a + x.P_wt, 0) / tail.length;
  const avgPesc = tail.reduce((a, x) => a + x.P_esc, 0) / tail.length;
  const avgPTotal = avgPwt + avgPesc;

  // Check oscillatory amplitude in second half (generations 50..120)
  const secondHalf = trajectory.slice(50);
  const minB2 = Math.min(...secondHalf.map((x) => x.B_total));
  const maxB2 = Math.max(...secondHalf.map((x) => x.B_total));
  const bAmplitude = maxB2 - minB2;

  const survivalPct = Math.max(0, Math.min(100, (avgBTotal / K) * 100));
  const crisprSharePct = avgBTotal > 0.1 ? Math.max(0, Math.min(100, (avgBCrispr / avgBTotal) * 100)) : 0;

  // Outcome classification
  let outcome = 'CRISPR_VICTORY';
  let dominantThreat = 'NONE';
  if (survivalPct >= 62 && avgPTotal < 10) {
    outcome = 'CRISPR_VICTORY';
    dominantThreat = 'NONE';
  } else if (survivalPct < 28 || (avgPTotal > 55 && survivalPct < 38)) {
    outcome = 'PHAGE_COLLAPSE';
    dominantThreat = avgPesc > avgPwt ? 'ESC' : 'WT';
  } else if (avgPTotal >= 8 || bAmplitude > 12 || (survivalPct >= 28 && survivalPct < 62)) {
    outcome = 'RED_QUEEN';
    dominantThreat = avgPesc > avgPwt ? 'ESC' : 'WT';
  } else {
    outcome = 'CRISPR_VICTORY';
  }

  // Composite Phage Escape Risk (0..100) grounded strictly in molecular + ecological outcomes
  const molecularRisk = 1 - E;
  const evoEscapeSurge = Math.min(1, peakPesc / 55);
  const survivalLoss = Math.max(0, 1 - survivalPct / 95);
  const lateEscapePenalty = E > 0.7 && evoEscapeSurge > 0.3 ? 0.28 * evoEscapeSurge : 0;
  const rawRisk = 100 * Math.max(0, Math.min(1, 0.48 * molecularRisk + 0.42 * survivalLoss + 0.10 * evoEscapeSurge + lateEscapePenalty));
  const escapeRisk = Math.max(0, Math.min(100, Math.round(rawRisk)));

  return {
    trajectory,
    muEff,
    peakPwt,
    peakPesc,
    clearedGen,
    survivalPct,
    crisprSharePct,
    avgBTotal,
    avgPTotal,
    avgPwt,
    avgPesc,
    outcome,
    dominantThreat,
    escapeRisk
  };
}

/**
 * Full end-to-end analysis pipeline invoked whenever any sequence or slider changes.
 */
export function analyzeState(config) {
  const defense = evaluateDefense(config);
  const ecology = runEcologySimulation(config, defense);
  const sensitivity1 = computePositionSensitivity(
    config.spacer1,
    config.target1,
    config.pam1,
    config.acrInhibition
  );
  const sensitivity2 = computePositionSensitivity(
    config.spacer2 || config.spacer1,
    config.target2 || config.target1,
    config.pam2 || config.pam1,
    config.acrInhibition
  );

  return {
    config: { ...config },
    defense,
    ecology,
    sensitivity1,
    sensitivity2
  };
}
