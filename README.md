# FajKalkan 🧬🛡️

**CRISPR-Cas9 vs. Bakteriyofaj Evrimsel Silahlanma, Spacer Hedefleme ve Kaçış Dinamikleri Stüdyosu**  
**CRISPR-Cas9 vs. Bacteriophage Co-Evolutionary Arms Race, Spacer Targeting & Escape Dynamics Studio**

🔗 **Canlı Uygulama / Live Demo:** [https://sefayilmaz-bio.github.io/fajkalkan/](https://sefayilmaz-bio.github.io/fajkalkan/)  
📦 **GitHub Deposu / Repository:** [https://github.com/sefayilmaz-bio/fajkalkan](https://github.com/sefayilmaz-bio/fajkalkan)

---

## 🇹🇷 Türkçe Özet

**FajKalkan**, *Streptococcus pyogenes* Cas9 (SpCas9) moleküler R-loop kesim biyofiziği ile bakteri-bakteriyofaj eş-evrimsel popülasyon ekolojisini tek bir etkileşimli laboratuvar ortamında birleştiren, kurulum gerektirmeyen (saf HTML5, CSS3, ES6 Modülleri) bir hesaplamalı mikrobiyoloji aracıdır.

### Temel Bilimsel Özellikler
- **SpCas9 CFD & Seed-Ağırlıklı Kesim Modeli (`js/crispr_engine.js`)**:
  - 20-nt protospacer (`Poz. 1–12` Distal bölge, `Poz. 13–20` PAM-proksimal 8-nt **Seed** bölgesi) + 3-nt PAM (`5′-NGG-3′` kanonik, `NAG`/`NGA` zayıf ~0.14–0.20×, diğer PAM mutasyonları = 0.00× tam kaçış).
  - Doench et al. (*Nat Biotechnol* 2016) CFD matrisinden esinlenen pozisyon-ağırlıklı uyumsuzluk cezası: Seed bölgesindeki tek bir mutasyon kesimi ~%8–22 bandına düşürürken distal mutasyonlar ~%60–88 etkinliği korur; 2+ Seed uyumsuzluğu kesimi tamamen sonlandırır (<%2).
  - **Anti-CRISPR (`AcrIIA4`) İnhibisyonu**: Cas9 PAM-bağlanma cebini dsDNA mimikrisi ile bloke ederek kesimi `(1 − I_Acr)` oranında azaltır.
  - **Çift Spacer (Multiplex CRISPR)**: İki bağımsız lokusu hedefleyerek faj kaçış olasılığını $P_{\text{kaçış}} = (1 - E_1)(1 - E_2)$ ve de novo çift kaçış mutasyonu oranını üssel olarak bastırır.
- **4-Kompartmanlı Eş-Evrimsel Popülasyon Simülatörü (RK4 ODE)**:
  - `B_sens` (duyarlı bakteri), `B_crispr` (CRISPR-bağışık bakteri), `P_wt` (yabanıl faj) ve `P_esc` (PAM/Seed kaçış mutantı) popülasyonlarını 120 nesil boyunca 4. derece Runge-Kutta yöntemiyle simüle eder.
  - **CRISPR Zaferi**, **Kızıl Kraliçe Dengesi** ve **Faj Çöküşü** rejimlerini nicel KPI kartlarıyla sınıflandırır.
- **Canlı 60 FPS Mikroskopi Petri Arenası & Moleküler R-Loop Tuvali (`js/canvas_petri.js`)**:
  - Rod-biçimli bakteriler, kuyruklu bakteriyofajlar, yeşil Cas9 kesim dalgaları, kırmızı litik patlamalar ve mor AcrIIA4 blokaj göstergeleri + altta canlı 20-nt sgRNA:DNA R-loop ve 17|18 kesim makası.
- **Etkileşimli Protospacer & PAM Mutasyon Editörü + Senkronize Grafikler (`js/canvas_ecology.js`)**:
  - Herhangi bir Faj DNA veya PAM bazına tıklayarak canlı nokta mutasyonları oluşturun, Popülasyon Zaman Serisi grafiği ve Pozisyon Bazlı Kesim Duyarlılığı profilini anlık inceleyin.
  - Özel sekans girişi, `TR / EN` dil geçişi ve `.fasta`, `.csv`, `.json` dışa aktarım desteği.

### 5 Hazır Biyolojik Senaryo (`js/presets.js`)
1. ***S. pyogenes* Cas9 vs. λ-Faj (Tam Eşleşme)** — Kanonik `TGG` PAM, 0 uyumsuzluk, %98.5 kesim.
2. **PAM Kaçış Mutasyonu (`TGG → TGA`)** — PAM’da tek baz değişimiyle kesimin ~%14’e çökmesi ve faj salgını.
3. **Seed Bölgesi Nokta Mutasyonu (Pozisyon 18)** — PAM’dan 3 baz yukarıda `C→A` mutasyonunun R-loop kesimini kilitlemesi.
4. **Anti-CRISPR (`AcrIIA4`) Protein Sabotajı** — %0 sekans mutasyonuna rağmen %86 AcrIIA4 inhibisyonuyla savunmanın aşılması.
5. **Çift Spacer Çoklu Savunma (Multiplex CRISPR)** — Yüksek mutasyon hızına ($\mu = 1.6\times 10^{-3}$) karşı 2 bağımsız spacer sinerjisi.

---

## 🇬🇧 English Overview

**FajKalkan** is a zero-build, pure client-side (HTML5, CSS3, ES6 Modules) computational microbiology and CRISPR biophysics studio exploring the molecular and evolutionary arms race between *Streptococcus pyogenes* Cas9 (SpCas9) and lytic bacteriophages.

### Key Scientific Modules
- **SpCas9 Molecular Cleavage Engine (`js/crispr_engine.js`)**:
  - Position-weighted CFD/seed cleavage scoring across a 20-nt protospacer (`pos 1–12` Distal vs. `pos 13–20` PAM-proximal 8-nt Seed) and 3-nt PAM (`5′-NGG-3′` canonical, `NAG`/`NGA` weak ~0.14–0.20×, other PAM = 0.00× total escape).
  - Anti-CRISPR `AcrIIA4` competitive inhibition scaling cleavage by `(1 − acrInhibition)`.
  - Dual-Spacer (Multiplex) mode computing combined escape $P_{\text{escape}} = (1 - E_1)(1 - E_2)$ and exponential suppression of double-escape mutants.
- **Coupled Co-Evolutionary RK4 Ecology Simulator**:
  - Integrates `B_sens`, `B_crispr`, `P_wt`, and `P_esc` over 120 generations with configurable mutation rate ($\mu$), AcrIIA4 strength, burst size ($\beta$), and Cas1–Cas2 spacer acquisition rate.
- **Interactive Visual Instruments (`js/canvas_petri.js`, `js/canvas_ecology.js`)**:
  - 60 FPS dark-field microscopy Petri Arena with rod-shaped bacteria, tailed phage virions, green Cas9 cleavage bursts, crimson lysis shockwaves, and an embedded live SpCas9 R-loop duplex diagram with the 17|18 cleavage site.
  - Synchronized interactive Population Time-Series chart (click-to-scrub generation) and Per-Position Cleavage Sensitivity bar chart.
  - Click-to-mutate nucleotide & PAM editor, custom sequence validation modal, instant `TR / EN` language switch, and `.fasta` / `.csv` / `.json` export.

---

## 🗂️ Proje Yapısı / Project Structure

```text
fajkalkan/
├── index.html            # Ana uygulama arayüzü / Main studio interface
├── styles.css            # Klinik mikrobiyoloji zümrüt & faj-amber tasarım sistemi
├── js/
│   ├── i18n.js           # Tam Türkçe (varsayılan) & İngilizce sözlük
│   ├── presets.js        # 5 bilimsel olarak doğrulanmış CRISPR-faj senaryosu
│   ├── crispr_engine.js  # SpCas9 CFD kesim biyofiziği & RK4 popülasyon ekolojisi
│   ├── canvas_petri.js   # 60 FPS karanlık mikroskopi petri arenası & R-loop tuvali
│   ├── canvas_ecology.js # Popülasyon zaman serisi & pozisyon duyarlılık grafikleri
│   └── main.js           # Etkileşimli editör, durum yönetimi, modal & dışa aktarım
├── .gitignore
└── README.md
```

## 📚 Literatür / Literature References
- **Barrangou, R. et al. (2007).** CRISPR provides acquired resistance against viruses in prokaryotes. *Science*, 315(5819), 1709–1712.
- **Doench, J. G. et al. (2016).** Optimized sgRNA design to maximize activity and minimize off-target effects of CRISPR-Cas9. *Nature Biotechnology*, 34(2), 184–191.
- **Rauch, B. J. et al. (2017).** Inhibition of CRISPR-Cas9 with bacteriophage proteins. *Cell*, 168(1–2), 150–158.
- **van Houte, S. et al. (2016).** The diversity-generating benefits of a prokaryotic adaptive immune system. *Nature*, 532(7599), 385–388.

---

## 🚀 Yerel Çalıştırma / Running Locally

ES6 modülleri nedeniyle herhangi bir statik sunucuyla çalıştırabilirsiniz (derleme adımı yoktur):

```bash
python -m http.server 8080
# Ardından tarayıcıda açın: http://localhost:8080
```
