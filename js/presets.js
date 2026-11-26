/**
 * FajKalkan — 5 Curated Scientifically Grounded CRISPR-Cas9 vs. Phage Scenarios
 * Every preset strictly contains valid 20-nt DNA protospacers ([ACGT]{20}) and 3-nt PAMs ([ACGT]{3}).
 */

export const PRESETS = [
  {
    id: 'lambda_wt',
    name: {
      tr: 'S. pyogenes Cas9 vs. λ-Faj (Tam Eşleşme)',
      en: 'S. pyogenes Cas9 vs. λ-Phage (Exact Match)'
    },
    shortTag: {
      tr: 'Kanonik NGG • 0 Uyumsuzluk',
      en: 'Canonical NGG • 0 Mismatches'
    },
    description: {
      tr: 'Kanonik 5′-TGG-3′ PAM ve λ-faj cI baskılayıcı geninde 20/20 tam eşleşme. SpCas9 %98.5 etkinlikle yabanıl fajı hızla keser; mutasyon hızı düşük kaldıkça bakteri kolonisi güvendedir.',
      en: 'Canonical 5′-TGG-3′ PAM with an exact 20/20 match in the λ-phage cI repressor locus. SpCas9 cleaves wild-type phage at 98.5% efficiency, clearing infection unless high mutation rates spawn escapees.'
    },
    organism: {
      tr: 'S. pyogenes Cas9 vs. Enterobakteri λ-Faj',
      en: 'S. pyogenes Cas9 vs. Enterobacteria λ-Phage'
    },
    targetLocus: {
      tr: 'λ cI / O Replikasyon Bölgesi',
      en: 'λ cI / O Replication Locus'
    },
    spacer1: 'GCTGATGAACGGTCAGTCAG',
    target1: 'GCTGATGAACGGTCAGTCAG',
    pam1: 'TGG',
    spacer2: 'CATCGTGCAGCAGATCGAAC',
    target2: 'CATCGTGCAGCAGATCGAAC',
    pam2: 'CGG',
    dualSpacer: false,
    mutationRate: 0.00012,
    acrInhibition: 0.0,
    burstSize: 60,
    spacerAcqRate: 0.025
  },
  {
    id: 'pam_escape',
    name: {
      tr: 'PAM Kaçış Mutasyonu (TGG → TGA)',
      en: 'PAM Escape Mutation (TGG → TGA)'
    },
    shortTag: {
      tr: 'Tek Baz PAM Değişimi • ~%14 Kesim',
      en: 'Single-nt PAM Flip • ~14% Cleavage'
    },
    description: {
      tr: 'Protospacer dizisi %100 eşleşse bile PAM motifindeki tek bir G→A nokta mutasyonu (TGG → TGA), SpCas9 PAM tanıma cebini bozarak kesimi ~%14 seviyesine çökertir ve litik faj salgınını tetikler.',
      en: 'Despite a 100% protospacer match, a single G→A transition in the PAM (TGG → TGA) disrupts SpCas9 PAM interrogation, slashing cleavage to ~14% and unleashing a rapid lytic outbreak.'
    },
    organism: {
      tr: 'S. pyogenes Cas9 vs. λ-Faj PAM Mutantı',
      en: 'S. pyogenes Cas9 vs. λ-Phage PAM Mutant'
    },
    targetLocus: {
      tr: 'λ cI Lokusu (PAM 3. baz G→A)',
      en: 'λ cI Locus (PAM pos 3 G→A)'
    },
    spacer1: 'GCTGATGAACGGTCAGTCAG',
    target1: 'GCTGATGAACGGTCAGTCAG',
    pam1: 'TGA',
    spacer2: 'CATCGTGCAGCAGATCGAAC',
    target2: 'CATCGTGCAGCAGATCGAAC',
    pam2: 'CGG',
    dualSpacer: false,
    mutationRate: 0.00025,
    acrInhibition: 0.0,
    burstSize: 70,
    spacerAcqRate: 0.015
  },
  {
    id: 'seed_mismatch',
    name: {
      tr: 'Seed Bölgesi Nokta Mutasyonu (Pozisyon 18)',
      en: 'Seed Region Point Mutation (Position 18)'
    },
    shortTag: {
      tr: 'Poz. 18 (C→A) • Seed Çöküşü',
      en: 'Pos. 18 (C→A) • Seed Collapse'
    },
    description: {
      tr: 'PAM’dan 3 baz yukarıda, 8-nt Seed bölgesi içinde (Pozisyon 18, C→A) oluşan tek bir nokta mutasyonu R-loop fermuarlanmasını kilitler. Distal mutasyonların (Poz. 1–12) aksine kesim dramatik biçimde düşer.',
      en: 'A single point mutation 3 bp upstream of the PAM inside the 8-nt Seed region (Pos 18, C→A) stalls R-loop propagation. Unlike distal mismatches (Pos 1–12), cleavage collapses dramatically.'
    },
    organism: {
      tr: 'S. pyogenes Cas9 vs. λ-Faj Seed Mutantı',
      en: 'S. pyogenes Cas9 vs. λ-Phage Seed Mutant'
    },
    targetLocus: {
      tr: 'λ cI Lokusu (Poz. 18 Seed C→A)',
      en: 'λ cI Locus (Pos. 18 Seed C→A)'
    },
    spacer1: 'GCTGATGAACGGTCAGTCAG',
    target1: 'GCTGATGAACGGTCAGTAAG',
    pam1: 'TGG',
    spacer2: 'CATCGTGCAGCAGATCGAAC',
    target2: 'CATCGTGCAGCAGATCGAAC',
    pam2: 'CGG',
    dualSpacer: false,
    mutationRate: 0.0002,
    acrInhibition: 0.0,
    burstSize: 65,
    spacerAcqRate: 0.02
  },
  {
    id: 'acr_invasion',
    name: {
      tr: 'Anti-CRISPR (AcrIIA4) Protein Sabotajı',
      en: 'Anti-CRISPR (AcrIIA4) Protein Sabotage'
    },
    shortTag: {
      tr: '%86 AcrIIA4 İnhibisyonu • DNA Mimikrisi',
      en: '86% AcrIIA4 Inhibition • dsDNA Mimicry'
    },
    description: {
      tr: 'Listeria profaj kökenli AcrIIA4 proteini çift zincirli DNA’yı taklit ederek Cas9’un PAM-etkileşim cebini tıkar. Hedef DNA tam eşleşse bile (%0 mutasyon) tek-spacer bakteri savunması etkisiz kalır.',
      en: 'Phage-encoded AcrIIA4 mimics dsDNA to plug the SpCas9 PAM-interacting domain (Rauch et al., Cell 2017). Even with zero target mutations, single-spacer host immunity is neutralized.'
    },
    organism: {
      tr: 'SpCas9 vs. AcrIIA4⁺ Profaj (Φ-Acr)',
      en: 'SpCas9 vs. AcrIIA4⁺ Prophage (Φ-Acr)'
    },
    targetLocus: {
      tr: 'Faj Erken Lojistik Operon + acrIIA4',
      en: 'Phage Early Operon + acrIIA4'
    },
    spacer1: 'ACCGTCATGCTGAACGTACG',
    target1: 'ACCGTCATGCTGAACGTACG',
    pam1: 'AGG',
    spacer2: 'TGGACTGCGTCAATGCTAGC',
    target2: 'TGGACTGCGTCAATGCTAGC',
    pam2: 'GGG',
    dualSpacer: false,
    mutationRate: 0.00018,
    acrInhibition: 0.86,
    burstSize: 75,
    spacerAcqRate: 0.018
  },
  {
    id: 'dual_spacer',
    name: {
      tr: 'Çift Spacer Çoklu Savunma (Multiplex CRISPR)',
      en: 'Dual-Spacer Multiplex Defense (2 Targets)'
    },
    shortTag: {
      tr: '2 Bağımsız Spacer • Üssel Kaçış Baskısı',
      en: '2 Independent Spacers • Exponential Suppression'
    },
    description: {
      tr: 'Yüksek faj mutasyon hızına (μ = 1.6×10⁻³) karşı iki bağımsız faj genini hedefleyen Çift Spacer savunması. Tek spacer moduna geçildiğinde kaçış mutantları koloniyi hızla çökertirken Multiplex savunma fajı bastırır.',
      en: 'Against a hyper-mutating phage (μ = 1.6×10⁻³), two independent spacers target separate essential phage genes. Toggling Dual-Spacer OFF reveals rapid escape mutant takeover, whereas multiplex targeting holds firm.'
    },
    organism: {
      tr: 'Multiplex SpCas9 (2× sgRNA) vs. Hiper-Mutatör Faj',
      en: 'Multiplex SpCas9 (2× sgRNA) vs. Hyper-Mutator Phage'
    },
    targetLocus: {
      tr: 'Lokus 1: λ cI + Lokus 2: λ O Geni',
      en: 'Locus 1: λ cI + Locus 2: λ O Gene'
    },
    spacer1: 'GCTGATGAACGGTCAGTCAG',
    target1: 'GCTGATGAACGGTCAGTCAG',
    pam1: 'TGG',
    spacer2: 'CATCGTGCAGCAGATCGAAC',
    target2: 'CATCGTGCAGCAGATCGAAC',
    pam2: 'CGG',
    dualSpacer: true,
    mutationRate: 0.0016,
    acrInhibition: 0.0,
    burstSize: 82,
    spacerAcqRate: 0.025
  }
];

export function getPresetById(id) {
  return PRESETS.find((p) => p.id === id) || PRESETS[0];
}
