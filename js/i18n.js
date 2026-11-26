/**
 * FajKalkan — Bilingual Dictionary (Turkish default + English)
 * Complete localization for UI, KPIs, controls, presets, canvas tooltips, and methodology.
 */

export const I18N = {
  tr: {
    // Header & Meta
    appTitle: 'FajKalkan',
    appSubtitle: 'CRISPR-Cas9 vs. Bakteriyofaj Evrimsel Silahlanma & Kaçış Dinamikleri Stüdyosu',
    presetLabel: 'Senaryo',
    btnCustomSeq: 'Özel Sekans',
    btnExport: 'Dışa Aktar',
    exportFasta: 'FASTA Sekansı (.fasta)',
    exportCsv: 'Popülasyon Tablosu (.csv)',
    exportJson: 'Tam Analiz Raporu (.json)',
    langToggleLabel: 'Dil değiştir',

    // Context strip metadata
    metaOrganism: 'Sistem',
    metaTargetLocus: 'Hedef Lokus',
    metaPamStatus: 'PAM Durumu',
    metaDefenseMode: 'Savunma Modu',
    modeSingle: 'Tek Spacer',
    modeDual: 'Çift Spacer (Multiplex)',
    pamCanonical: 'Kanonik 5′-NGG-3′',
    pamWeak: 'Zayıf PAM (NAG/NGA)',
    pamEscaped: 'PAM Kaçışı (Kesim Yok)',

    // KPI Cards
    kpiCleavageTitle: 'Cas9 Kesim Etkinliği',
    kpiCleavageTooltip: 'SpCas9 CFD tohum-ağırlıklı eşleşme, PAM tanıma ve AcrIIA4 inhibisyonu sonrası net DNA kesim olasılığı.',
    kpiEscapeTitle: 'Faj Kaçış Riski',
    kpiEscapeTooltip: 'Moleküler kesim kaybı ile evrimsel kaçış mutantı (P_esc) çıkış potansiyelini birleştiren bileşik risk endeksi (0–100).',
    kpiSurvivalTitle: 'Bakteri Sağkalım Oranı',
    kpiSurvivalTooltip: '120 nesil sonunda taşıma kapasitesine (K) oranla hayatta kalan toplam bakteri popülasyonu (B_crispr + B_sens).',
    kpiOutcomeTitle: 'Ekoloji Sonucu',
    kpiOutcomeTooltip: '4-kompartmanlı RK4 eş-evrimsel popülasyon modeli sonucunda ortaya çıkan kararlı ekolojik rejim.',

    // KPI Sub-labels & Badges
    badgeHigh: 'Yüksek',
    badgePartial: 'Kısmi',
    badgeCollapsed: 'Kritik Düşüş',
    badgeRiskLow: 'Düşük Risk',
    badgeRiskMod: 'Orta Risk',
    badgeRiskCrit: 'Kritik Risk',
    badgeSurvHigh: 'Stabil Koloni',
    badgeSurvMod: 'Baskı Altında',
    badgeSurvLow: 'Lizis Çöküşü',

    outcomeVictory: 'CRISPR Zaferi',
    outcomeRedQueen: 'Kızıl Kraliçe Dengesi',
    outcomeCollapse: 'Faj Çöküşü',
    outcomeVictoryBadge: 'Bağışıklık Hakim',
    outcomeRedQueenBadge: 'Eş-Evrim Salınımı',
    outcomeCollapseBadge: 'Faj Salgını',

    subDualFormula: 'Multiplex: E₁={e1}% • E₂={e2}%',
    subSingleFormula: 'PAM×{pam} • Uyumsuzluk: {mm} ({seedMm} Seed)',
    subEscapeAcr: 'AcrIIA4 engeli: %{acr} • μ_eff: {mu}',
    subEscapeDetail: 'Pik Kaçış Fajı: {pesc} • μ_eff: {mu}',
    subSurvDetail: 'CRISPR payı: %{share} • {cfu}×10⁷ CFU/mL',
    subOutcomeVictory: 'Faj {gen}. nesilde temizlendi',
    subOutcomeRedQueen: 'Bakteri ve faj dinamik dengede',
    subOutcomeCollapseWT: 'WT faj koloni savunmasını aştı',
    subOutcomeCollapseEsc: 'Kaçış mutantı (P_esc) koloniyi çökertti',

    // Petri & R-Loop Canvas Stage
    stageTitle: 'Canlı Mikroskopi Petri Arenası & Moleküler R-Loop Kompleksi',
    stageSubtitle: '60 FPS uzamsal bakteri-faj etkileşimi ve SpCas9 hedef hizalaması',
    btnPlay: 'Oynat',
    btnPause: 'Duraklat',
    btnRestart: 'Başa Sar',
    genLabel: 'Nesil',
    legendCrispr: 'B_crispr (Korumalı)',
    legendSens: 'B_sens (Duyarlı)',
    legendPwt: 'P_wt (Yabanıl Faj)',
    legendPesc: 'P_esc (Kaçış Mutantı)',
    legendAcr: 'AcrIIA4 Proteini',
    rloopHeader: 'SpCas9 R-Loop Kompleksi',
    rloopSeedLabel: 'SEED BÖLGESİ (13–20)',
    rloopDistalLabel: 'DİSTAL BÖLGE (1–12)',
    rloopCutLabel: 'Kesim (17|18)',
    rloopCutBlocked: 'Kesim Engellendi',
    rloopSgRna: 'sgRNA 5′→3′',
    rloopPhageDna: 'Faj DNA 5′→3′',
    rloopPam: 'PAM',
    rloopSpacer2Badge: 'Spacer 2: %{e2}',
    rloopAcrBadge: 'AcrIIA4 %{acr} Blok',
    petriClearedStamp: 'FAJ TEMİZLENDİ',
    petriOutbreakStamp: 'LİTİK ÇÖKÜŞ',

    // Interactive Nucleotide Editor
    editorTitle: 'Etkileşimli Protospacer & PAM Mutasyon Editörü',
    editorHint: 'Nokta mutasyonu oluşturmak için herhangi bir Faj DNA veya PAM bazına tıklayın (sağ tık geri döndürür).',
    editorSpacerRow: 'sgRNA Spacer',
    editorTargetRow: 'Faj DNA Hedefi',
    editorDistalBadge: 'Distal (1–12) • Toleranslı',
    editorSeedBadge: 'Seed (13–20) • Kritik',
    editorPamBadge: 'PAM (5′-NGG-3′)',
    tabSpacer1: 'Lokus 1 (Spacer 1)',
    tabSpacer2: 'Lokus 2 (Spacer 2)',
    btnMutatePam: 'PAM Mutasyonu Yap',
    btnMutateSeed: 'Seed Mutasyonu (Poz. 18)',
    btnMutateDistal: 'Distal Mutasyon (Poz. 3)',
    btnToggleDualOn: 'Çift Spacer: AÇIK',
    btnToggleDualOff: 'Çift Spacer: KAPALI',
    btnResetPreset: 'Sıfırla',
    mmSummaryZero: '0 uyumsuzluk — Tam Watson-Crick eşleşmesi',
    mmSummaryCount: '{total} uyumsuzluk ({seed} Seed, {distal} Distal)',

    // Parameter Sliders
    paramsTitle: 'Eş-Evrim & Biyofizik Parametreleri',
    paramMutation: 'Faj Mutasyon Hızı (μ)',
    paramMutationHint: 'Replikasyon başına PAM/Seed kaçış mutasyonu oranı',
    paramAcr: 'Anti-CRISPR (AcrIIA4) İnhibisyonu',
    paramAcrHint: 'SpCas9 PAM-bağlanma bölgesini bloke eden faj proteini',
    paramBurst: 'Faj Patlama Boyutu (Burst Size, β)',
    paramBurstHint: 'Tek bakteri lizisi başına salınan yeni faj sayısı',
    paramSpacerAcq: 'Spacer Edinme Hızı (Cas1–Cas2)',
    paramSpacerAcqHint: 'Duyarlı bakterilerin yeni spacer kazanma oranı',

    // Charts
    chartEcologyTitle: 'Popülasyon Dinamiği Zaman Serisi (RK4 ODE)',
    chartEcologySub: 'Nesil seçmek için grafiğe tıklayın veya fare ile inceleyin',
    chartAxisGen: 'Nesil (t)',
    chartAxisDensity: 'Yoğunluk (×10⁷ / mL)',
    chartSensTitle: 'Pozisyon Bazlı Kesim Duyarlılığı Profili',
    chartSensSub: 'Tek nokta mutasyonu sonrası kalan Cas9 kesim etkinliği (%)',
    chartAxisPos: 'Protospacer Pozisyonu (5′→3′) + PAM',
    chartAxisResidual: 'Kalan Etkinlik (%)',
    chartMutatedLegend: 'Mevcut Mutasyon',
    chartDistalLegend: 'Distal (1–12)',
    chartSeedLegend: 'Seed (13–20)',
    chartPamLegend: 'PAM',

    // Hover Tooltips
    tipPos: 'Pozisyon {pos}',
    tipZoneDistal: 'Distal Bölge',
    tipZoneSeed: 'Seed Bölgesi (PAM-proksimal)',
    tipZonePam: 'PAM Tanıma Motifi',
    tipMatch: 'Eşleşme ({s} : {t})',
    tipMismatch: 'Uyumsuzluk ({s} ≠ {t})',
    tipRetention: 'CFD Korunma Katsayısı: ×{val}',
    tipResidualIfMut: 'Tek mutasyon sonrası kalan etkinlik: %{val}',
    tipActiveMut: 'Bu pozisyonda aktif mutasyon var!',
    tipGenHeader: 'Nesil {gen}',
    tipCellCrispr: 'CRISPR-Bağışık Bakteri (B_crispr)',
    tipCellSens: 'Duyarlı Bakteri (B_sens)',
    tipPhageWt: 'Yabanıl Faj (P_wt)',
    tipPhageEsc: 'Kaçış Mutantı Faj (P_esc)',
    tipDefenseStatus: 'Cas9 Kesim Olasılığı: %{eff}',
    tipEvadedStatus: 'Spacer savunmasından kaçış mutantı',
    tipNaiveStatus: 'Aktif CRISPR kalkanı yok',

    // Custom Sequence Modal
    modalTitle: 'Özel Protospacer & PAM Sekansı Gir',
    modalDesc: 'Kendi 20-nt sgRNA spacer, 20-nt faj hedef DNA ve 3-nt PAM sekansınızı tanımlayın (yalnızca A, C, G, T).',
    modalSpacer1: 'Spacer 1 (20 nt, 5′→3′)',
    modalTarget1: 'Faj Hedef DNA 1 (20 nt, 5′→3′)',
    modalPam1: 'PAM 1 (3 nt)',
    modalEnableDual: 'İkinci Spacer (Multiplex Lokus 2) ekle',
    modalSpacer2: 'Spacer 2 (20 nt, 5′→3′)',
    modalTarget2: 'Faj Hedef DNA 2 (20 nt, 5′→3′)',
    modalPam2: 'PAM 2 (3 nt)',
    modalSyncBtn: 'Hedefi Spacer ile Eşle',
    modalCancel: 'İptal',
    modalApply: 'Analizi Uygula',
    errInvalidSpacer1: 'Spacer 1 tam olarak 20 adet A/C/G/T bazından oluşmalıdır.',
    errInvalidTarget1: 'Faj Hedef DNA 1 tam olarak 20 adet A/C/G/T bazından oluşmalıdır.',
    errInvalidPam1: 'PAM 1 tam olarak 3 adet A/C/G/T bazından oluşmalıdır.',
    errInvalidSpacer2: 'Spacer 2 tam olarak 20 adet A/C/G/T bazından oluşmalıdır.',
    errInvalidTarget2: 'Faj Hedef DNA 2 tam olarak 20 adet A/C/G/T bazından oluşmalıdır.',
    errInvalidPam2: 'PAM 2 tam olarak 3 adet A/C/G/T bazından oluşmalıdır.',
    customPresetTag: 'Özel Sekans',

    // Methodology & References
    methodTitle: 'Bilimsel Metodoloji & Biyofiziksel Model',
    methodLead: 'FajKalkan, moleküler düzeyde SpCas9 R-loop kesim kinetiğini popülasyon düzeyinde eş-evrimsel bakteri-faj ekolojisiyle birleştirir.',
    methodCard1Title: '1. SpCas9 CFD & Seed-Ağırlıklı Kesim Modeli',
    methodCard1Body: 'Streptococcus pyogenes Cas9, hedef DNA üzerinde önce 5′-NGG-3′ PAM motifini tanır (NAG/NGA zayıf ~0.14–0.20× aktivite verir; diğer PAM mutasyonları kesimi tamamen durdurur). Ardından PAM-proksimal 8-nt Seed bölgesinde (pozisyon 13–20) Watson-Crick baz eşleşmesi test edilir; tek bir seed uyumsuzluğu R-loop oluşumunu engelleyerek etkinliği %8–22 bandına düşürürken, distal bölge (1–12) mutasyonları %60–88 oranında tolere edilir. Çift zincir kırığı 17. ve 18. nükleotid arasında oluşur.',
    methodCard2Title: '2. Anti-CRISPR (AcrIIA4) & Çift Spacer Sinerjisi',
    methodCard2Body: 'Faj kodlu AcrIIA4 proteini, çift zincirli DNA mimikrisi ile Cas9’un PAM-etkileşim cebine bağlanarak kesim etkinliğini (1 − I_Acr) oranında baskılar. Buna karşılık bakteriler iki bağımsız spacer (Multiplex CRISPR) taşıdığında, fajın hayatta kalabilmesi için her iki hedeften de eşzamanlı kaçması gerekir: P_kaçış = (1 − E₁)(1 − E₂). Bu durum kaçış mutantı çıkış olasılığını üssel olarak düşürür.',
    methodCard3Title: '3. Eş-Evrimsel Popülasyon Dinamiği (RK4 ODE)',
    methodCard3Body: '4. derece Runge-Kutta (RK4) çözücüsü; duyarlı bakteri (B_sens), CRISPR-bağışık bakteri (B_crispr), yabanıl faj (P_wt) ve PAM/Seed kaçış mutantı (P_esc) popülasyonlarını 120 nesil boyunca simüle eder. Adsorpsiyon, patlama boyutu (β), mutasyon hızı (μ) ve Cas1-Cas2 spacer edinimi etkileşerek CRISPR Zaferi, Kızıl Kraliçe Dengesi veya Faj Çöküşü rejimlerini doğurur.',
    refsTitle: 'Temel Literatür Kaynakları',
    footerNote: 'FajKalkan — Açık Kaynak Hesaplamalı Mikrobiyoloji & CRISPR Biyofizik Stüdyosu'
  },

  en: {
    // Header & Meta
    appTitle: 'FajKalkan',
    appSubtitle: 'CRISPR-Cas9 vs. Bacteriophage Co-Evolutionary Arms Race & Escape Dynamics Studio',
    presetLabel: 'Scenario',
    btnCustomSeq: 'Custom Sequence',
    btnExport: 'Export',
    exportFasta: 'FASTA Sequences (.fasta)',
    exportCsv: 'Population Trajectory (.csv)',
    exportJson: 'Full Analysis Report (.json)',
    langToggleLabel: 'Switch language',

    // Context strip metadata
    metaOrganism: 'System',
    metaTargetLocus: 'Target Locus',
    metaPamStatus: 'PAM Status',
    metaDefenseMode: 'Defense Mode',
    modeSingle: 'Single Spacer',
    modeDual: 'Dual-Spacer (Multiplex)',
    pamCanonical: 'Canonical 5′-NGG-3′',
    pamWeak: 'Weak PAM (NAG/NGA)',
    pamEscaped: 'PAM Escape (No Cut)',

    // KPI Cards
    kpiCleavageTitle: 'Cas9 Cleavage Efficiency',
    kpiCleavageTooltip: 'Net SpCas9 DNA cleavage probability integrating CFD seed-weighted matching, PAM recognition, and AcrIIA4 inhibition.',
    kpiEscapeTitle: 'Phage Escape Risk',
    kpiEscapeTooltip: 'Composite risk index (0–100) combining molecular cleavage loss with evolutionary escape mutant (P_esc) takeover potential.',
    kpiSurvivalTitle: 'Bacterial Survival Rate',
    kpiSurvivalTooltip: 'Fraction of total bacterial population (B_crispr + B_sens) relative to carrying capacity (K) surviving after 120 generations.',
    kpiOutcomeTitle: 'Ecological Outcome',
    kpiOutcomeTooltip: 'Dominant co-evolutionary regime predicted by the 4-compartment RK4 population dynamics model.',

    // KPI Sub-labels & Badges
    badgeHigh: 'High',
    badgePartial: 'Partial',
    badgeCollapsed: 'Collapsed',
    badgeRiskLow: 'Low Risk',
    badgeRiskMod: 'Moderate Risk',
    badgeRiskCrit: 'Critical Risk',
    badgeSurvHigh: 'Thriving Colony',
    badgeSurvMod: 'Under Pressure',
    badgeSurvLow: 'Lytic Collapse',

    outcomeVictory: 'CRISPR Victory',
    outcomeRedQueen: 'Red Queen Equilibrium',
    outcomeCollapse: 'Phage Takeover',
    outcomeVictoryBadge: 'Immunity Holds',
    outcomeRedQueenBadge: 'Co-Evolutionary Waves',
    outcomeCollapseBadge: 'Lytic Outbreak',

    subDualFormula: 'Multiplex: E₁={e1}% • E₂={e2}%',
    subSingleFormula: 'PAM×{pam} • Mismatches: {mm} ({seedMm} Seed)',
    subEscapeAcr: 'AcrIIA4 block: {acr}% • μ_eff: {mu}',
    subEscapeDetail: 'Peak Escape Phage: {pesc} • μ_eff: {mu}',
    subSurvDetail: 'CRISPR share: {share}% • {cfu}×10⁷ CFU/mL',
    subOutcomeVictory: 'Phage cleared by generation {gen}',
    subOutcomeRedQueen: 'Bacteria & phage locked in dynamic arms race',
    subOutcomeCollapseWT: 'WT phage overwhelmed host defense',
    subOutcomeCollapseEsc: 'Escape mutant (P_esc) collapsed colony',

    // Petri & R-Loop Canvas Stage
    stageTitle: 'Live Microscopy Petri Arena & Molecular R-Loop Complex',
    stageSubtitle: '60 FPS spatial bacteria–phage dynamics with live SpCas9 duplex alignment',
    btnPlay: 'Play',
    btnPause: 'Pause',
    btnRestart: 'Restart',
    genLabel: 'Gen',
    legendCrispr: 'B_crispr (Immune)',
    legendSens: 'B_sens (Naive)',
    legendPwt: 'P_wt (Wild-Type)',
    legendPesc: 'P_esc (Escape Mutant)',
    legendAcr: 'AcrIIA4 Protein',
    rloopHeader: 'SpCas9 R-Loop Complex',
    rloopSeedLabel: 'SEED REGION (13–20)',
    rloopDistalLabel: 'DISTAL REGION (1–12)',
    rloopCutLabel: 'Cut Site (17|18)',
    rloopCutBlocked: 'Cleavage Blocked',
    rloopSgRna: 'sgRNA 5′→3′',
    rloopPhageDna: 'Phage DNA 5′→3′',
    rloopPam: 'PAM',
    rloopSpacer2Badge: 'Spacer 2: {e2}%',
    rloopAcrBadge: 'AcrIIA4 {acr}% Block',
    petriClearedStamp: 'PHAGE CLEARED',
    petriOutbreakStamp: 'LYTIC COLLAPSE',

    // Interactive Nucleotide Editor
    editorTitle: 'Interactive Protospacer & PAM Mutation Editor',
    editorHint: 'Click any Phage DNA or PAM nucleotide to introduce live point mutations (right-click cycles backward).',
    editorSpacerRow: 'sgRNA Spacer',
    editorTargetRow: 'Phage DNA Target',
    editorDistalBadge: 'Distal (1–12) • Tolerant',
    editorSeedBadge: 'Seed (13–20) • Stringent',
    editorPamBadge: 'PAM (5′-NGG-3′)',
    tabSpacer1: 'Locus 1 (Spacer 1)',
    tabSpacer2: 'Locus 2 (Spacer 2)',
    btnMutatePam: 'Mutate PAM',
    btnMutateSeed: 'Seed Mutation (Pos. 18)',
    btnMutateDistal: 'Distal Mutation (Pos. 3)',
    btnToggleDualOn: 'Dual-Spacer: ON',
    btnToggleDualOff: 'Dual-Spacer: OFF',
    btnResetPreset: 'Reset',
    mmSummaryZero: '0 mismatches — Exact Watson-Crick duplex',
    mmSummaryCount: '{total} mismatch(es) ({seed} Seed, {distal} Distal)',

    // Parameter Sliders
    paramsTitle: 'Co-Evolution & Biophysical Parameters',
    paramMutation: 'Phage Mutation Rate (μ)',
    paramMutationHint: 'PAM/Seed escape mutation rate per replication cycle',
    paramAcr: 'Anti-CRISPR (AcrIIA4) Inhibition',
    paramAcrHint: 'Phage protein blocking the SpCas9 PAM-interacting cleft',
    paramBurst: 'Phage Burst Size (β)',
    paramBurstHint: 'Number of progeny virions released per lysed bacterium',
    paramSpacerAcq: 'Spacer Acquisition Rate (Cas1–Cas2)',
    paramSpacerAcqHint: 'Rate at which naive hosts acquire new immune spacers',

    // Charts
    chartEcologyTitle: 'Population Dynamics Time-Series (RK4 ODE)',
    chartEcologySub: 'Click to scrub generation or hover to inspect exact densities',
    chartAxisGen: 'Generation (t)',
    chartAxisDensity: 'Density (×10⁷ / mL)',
    chartSensTitle: 'Per-Position Cleavage Sensitivity Profile',
    chartSensSub: 'Residual Cas9 cleavage efficiency (%) after a single mutation at each locus',
    chartAxisPos: 'Protospacer Position (5′→3′) + PAM',
    chartAxisResidual: 'Residual Efficiency (%)',
    chartMutatedLegend: 'Active Mutation',
    chartDistalLegend: 'Distal (1–12)',
    chartSeedLegend: 'Seed (13–20)',
    chartPamLegend: 'PAM',

    // Hover Tooltips
    tipPos: 'Position {pos}',
    tipZoneDistal: 'Distal Region',
    tipZoneSeed: 'Seed Region (PAM-proximal)',
    tipZonePam: 'PAM Recognition Motif',
    tipMatch: 'Match ({s} : {t})',
    tipMismatch: 'Mismatch ({s} ≠ {t})',
    tipRetention: 'CFD Retention Factor: ×{val}',
    tipResidualIfMut: 'Residual efficiency if mutated: {val}%',
    tipActiveMut: 'Active mutation present at this locus!',
    tipGenHeader: 'Generation {gen}',
    tipCellCrispr: 'CRISPR-Immune Bacterium (B_crispr)',
    tipCellSens: 'Naive Bacterium (B_sens)',
    tipPhageWt: 'Wild-Type Phage (P_wt)',
    tipPhageEsc: 'Escape Mutant Phage (P_esc)',
    tipDefenseStatus: 'Cas9 Cleavage Probability: {eff}%',
    tipEvadedStatus: 'Spacer-evading escape mutant',
    tipNaiveStatus: 'No active CRISPR immunity',

    // Custom Sequence Modal
    modalTitle: 'Enter Custom Protospacer & PAM Sequence',
    modalDesc: 'Specify your own 20-nt sgRNA spacer, 20-nt phage DNA target, and 3-nt PAM (valid DNA alphabet: A, C, G, T).',
    modalSpacer1: 'Spacer 1 (20 nt, 5′→3′)',
    modalTarget1: 'Phage Target DNA 1 (20 nt, 5′→3′)',
    modalPam1: 'PAM 1 (3 nt)',
    modalEnableDual: 'Enable Second Spacer (Multiplex Locus 2)',
    modalSpacer2: 'Spacer 2 (20 nt, 5′→3′)',
    modalTarget2: 'Phage Target DNA 2 (20 nt, 5′→3′)',
    modalPam2: 'PAM 2 (3 nt)',
    modalSyncBtn: 'Match Target to Spacer',
    modalCancel: 'Cancel',
    modalApply: 'Run Analysis',
    errInvalidSpacer1: 'Spacer 1 must contain exactly 20 A/C/G/T bases.',
    errInvalidTarget1: 'Phage Target DNA 1 must contain exactly 20 A/C/G/T bases.',
    errInvalidPam1: 'PAM 1 must contain exactly 3 A/C/G/T bases.',
    errInvalidSpacer2: 'Spacer 2 must contain exactly 20 A/C/G/T bases.',
    errInvalidTarget2: 'Phage Target DNA 2 must contain exactly 20 A/C/G/T bases.',
    errInvalidPam2: 'PAM 2 must contain exactly 3 A/C/G/T bases.',
    customPresetTag: 'Custom Sequence',

    // Methodology & References
    methodTitle: 'Scientific Methodology & Biophysical Model',
    methodLead: 'FajKalkan couples molecular-scale SpCas9 R-loop cleavage biophysics with population-scale bacteria–phage co-evolutionary ecology.',
    methodCard1Title: '1. SpCas9 CFD & Seed-Weighted Cleavage Model',
    methodCard1Body: 'Streptococcus pyogenes Cas9 first interrogates the 5′-NGG-3′ PAM motif (non-canonical NAG/NGA yield weak ~0.14–0.20× activity; other PAM mutations cause complete escape). Directional R-loop zipping then tests Watson-Crick pairing across the 8-nt PAM-proximal Seed region (pos 13–20): a single seed mismatch cuts cleavage to ~8–22%, whereas distal mismatches (pos 1–12) retain ~60–88% activity. Blunt double-strand cleavage occurs between nucleotides 17 and 18.',
    methodCard2Title: '2. Anti-CRISPR (AcrIIA4) & Multiplex Spacer Synergy',
    methodCard2Body: 'Phage-encoded AcrIIA4 mimics double-stranded DNA to plug the SpCas9 PAM-interacting domain, scaling cleavage by (1 − I_Acr). Conversely, equipping bacteria with two independent spacers (Dual-Spacer Multiplex) forces phages to evade both targets simultaneously: P_escape = (1 − E₁)(1 − E₂), exponentially suppressing de novo escape mutants.',
    methodCard3Title: '3. Co-Evolutionary Population Dynamics (RK4 ODE)',
    methodCard3Body: 'A 4th-order Runge-Kutta (RK4) integrator tracks naive hosts (B_sens), CRISPR-immune hosts (B_crispr), wild-type phage (P_wt), and PAM/Seed escape mutants (P_esc) across 120 generations. Adsorption, burst size (β), mutation rate (μ), and Cas1–Cas2 spacer acquisition drive transitions among CRISPR Victory, Red Queen Equilibrium, and Phage Takeover.',
    refsTitle: 'Key Literature References',
    footerNote: 'FajKalkan — Open-Source Computational Microbiology & CRISPR Biophysics Studio'
  }
};

/**
 * Translate a key with optional interpolation variables: {name}
 */
export function t(key, lang = 'tr', vars = {}) {
  const dict = I18N[lang] || I18N.tr;
  let str = dict[key] ?? I18N.tr[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

/**
 * Apply translations to all elements with [data-i18n] or [data-i18n-title].
 */
export function applyDomTranslations(lang = 'tr') {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key, lang);
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const key = el.getAttribute('data-i18n-title');
    if (key) el.setAttribute('title', t(key, lang));
  });
}
