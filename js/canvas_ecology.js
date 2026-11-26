/**
 * FajKalkan — Synchronized HiDPI Analytics Charts
 * 1. EcologyChartRenderer: 4-Population RK4 Time-Series (B_crispr, B_sens, P_wt, P_esc)
 *    with animated generation playhead, interactive click-to-seek, and hover readout.
 * 2. SensitivityChartRenderer: Per-Position SpCas9 Cleavage Sensitivity Bar Chart (Pos 1..20 + PAM)
 *    highlighting the PAM-proximal 8-nt Seed cliff and currently mutated bases.
 */

import { t } from './i18n.js';

export class EcologyChartRenderer {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onSeek = options.onSeek || (() => {});
    this.onHover = options.onHover || (() => {});

    this.lang = 'tr';
    this.analysis = null;
    this.currentGen = 0;
    this.hoverGen = null;
    this.isDragging = false;

    this.width = 480;
    this.height = 240;
    this.pad = { top: 22, right: 16, bottom: 34, left: 46 };

    this._bindEvents();
    this.resize();
  }

  _bindEvents() {
    const xToGen = (clientX) => {
      const rect = this.canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const plotW = Math.max(1, this.width - this.pad.left - this.pad.right);
      const frac = Math.max(0, Math.min(1, (px - this.pad.left) / plotW));
      const maxGen = (this.analysis?.ecology?.trajectory?.length || 121) - 1;
      return Math.round(frac * maxGen);
    };

    this.canvas.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      const g = xToGen(e.clientX);
      this.onSeek(g);
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    this.canvas.addEventListener('mousemove', (e) => {
      if (!this.analysis) return;
      const g = xToGen(e.clientX);
      this.hoverGen = g;
      if (this.isDragging) {
        this.onSeek(g);
      }
      const frame = this.analysis.ecology.trajectory[g];
      if (frame) {
        this.onHover({ kind: 'ecology', frame }, e.clientX, e.clientY);
      }
      this.render();
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.hoverGen = null;
      this.onHover(null, 0, 0);
      this.render();
    });
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.max(260, Math.floor(rect.width));
    const cssH = 236;

    this.width = cssW;
    this.height = cssH;
    this.canvas.width = Math.floor(cssW * dpr);
    this.canvas.height = Math.floor(cssH * dpr);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.render();
  }

  setLanguage(lang) {
    this.lang = lang;
    this.render();
  }

  setAnalysis(analysis) {
    this.analysis = analysis;
    this.render();
  }

  setCurrentGen(gen) {
    this.currentGen = gen;
    this.render();
  }

  render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const { top, right, bottom, left } = this.pad;
    const plotW = w - left - right;
    const plotH = h - top - bottom;

    ctx.clearRect(0, 0, w, h);

    // Clean lab-paper chart background
    ctx.fillStyle = '#FCFDFC';
    ctx.fillRect(0, 0, w, h);

    if (!this.analysis) return;
    const traj = this.analysis.ecology.trajectory;
    const maxGen = traj.length - 1;

    // Determine Y-axis ceiling cleanly
    let rawMax = 100;
    for (const pt of traj) {
      if (pt.B_crispr > rawMax) rawMax = pt.B_crispr;
      if (pt.B_sens > rawMax) rawMax = pt.B_sens;
      if (pt.P_wt > rawMax) rawMax = pt.P_wt;
      if (pt.P_esc > rawMax) rawMax = pt.P_esc;
    }
    const yMax = rawMax <= 105 ? 110 : Math.ceil((rawMax * 1.1) / 25) * 25;

    const toX = (gen) => left + (gen / maxGen) * plotW;
    const toY = (val) => top + plotH - (Math.max(0, val) / yMax) * plotH;

    // Horizontal grid lines & Y ticks
    const tickCount = 4;
    ctx.strokeStyle = '#E6EFEA';
    ctx.lineWidth = 1;
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.fillStyle = '#5B7268';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (let i = 0; i <= tickCount; i++) {
      const val = Math.round((yMax / tickCount) * i);
      const y = toY(val);
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(w - right, y);
      ctx.stroke();
      ctx.fillText(String(val), left - 7, y);
    }

    // Carrying capacity K=100 subtle dotted marker
    if (yMax > 102) {
      const ky = toY(100);
      ctx.save();
      ctx.strokeStyle = 'rgba(4, 120, 87, 0.25)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(left, ky);
      ctx.lineTo(w - right, ky);
      ctx.stroke();
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillStyle = '#047857';
      ctx.textAlign = 'right';
      ctx.fillText('K=100', w - right - 2, ky - 7);
      ctx.restore();
    }

    // X-axis ticks (0, 30, 60, 90, 120)
    ctx.fillStyle = '#5B7268';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let g = 0; g <= maxGen; g += 30) {
      const x = toX(g);
      ctx.beginPath();
      ctx.strokeStyle = '#D5E3DC';
      ctx.moveTo(x, top + plotH);
      ctx.lineTo(x, top + plotH + 4);
      ctx.stroke();
      ctx.fillText(String(g), x, top + plotH + 6);
    }

    // Axis labels
    ctx.font = '600 10px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = '#486056';
    ctx.textAlign = 'center';
    ctx.fillText(t('chartAxisGen', this.lang), left + plotW * 0.5, h - 12);

    ctx.save();
    ctx.translate(12, top + plotH * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t('chartAxisDensity', this.lang), 0, 0);
    ctx.restore();

    // Series definitions
    const series = [
      { key: 'B_sens', color: '#64748B', fill: 'rgba(100, 116, 139, 0.08)', width: 1.7, dash: [4, 3] },
      { key: 'B_crispr', color: '#047857', fill: 'rgba(4, 120, 87, 0.12)', width: 2.3, dash: [] },
      { key: 'P_wt', color: '#EA580C', fill: 'rgba(234, 88, 12, 0.10)', width: 2.1, dash: [] },
      { key: 'P_esc', color: '#DC2626', fill: 'rgba(220, 38, 38, 0.14)', width: 2.4, dash: [] }
    ];

    // Draw area fills + lines
    for (const s of series) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < traj.length; i++) {
        const x = toX(traj[i].gen);
        const y = toY(traj[i][s.key]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(toX(maxGen), top + plotH);
      ctx.lineTo(toX(0), top + plotH);
      ctx.closePath();
      ctx.fillStyle = s.fill;
      ctx.fill();

      ctx.beginPath();
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.setLineDash(s.dash);
      for (let i = 0; i < traj.length; i++) {
        const x = toX(traj[i].gen);
        const y = toY(traj[i][s.key]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Synchronized Petri Playhead vertical line
    const playX = toX(this.currentGen);
    ctx.save();
    ctx.strokeStyle = 'rgba(15, 26, 22, 0.45)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(playX, top);
    ctx.lineTo(playX, top + plotH);
    ctx.stroke();

    const playIdx = Math.max(0, Math.min(maxGen, Math.round(this.currentGen)));
    const pFrame = traj[playIdx];
    for (const s of series) {
      const py = toY(pFrame[s.key]);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(playX, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Hover crosshair
    if (this.hoverGen !== null && traj[this.hoverGen]) {
      const hx = toX(this.hoverGen);
      ctx.save();
      ctx.strokeStyle = '#047857';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(hx, top);
      ctx.lineTo(hx, top + plotH);
      ctx.stroke();
      ctx.restore();
    }

    // Crisp outer plot border
    ctx.strokeStyle = '#D5E3DC';
    ctx.lineWidth = 1;
    ctx.strokeRect(left, top, plotW, plotH);
  }
}

export class SensitivityChartRenderer {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onHover = options.onHover || (() => {});

    this.lang = 'tr';
    this.items = [];
    this.hoverIdx = -1;
    this.barRects = [];

    this.width = 480;
    this.height = 205;
    this.pad = { top: 26, right: 14, bottom: 34, left: 44 };

    this._bindEvents();
    this.resize();
  }

  _bindEvents() {
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      let found = -1;
      for (let i = 0; i < this.barRects.length; i++) {
        const b = this.barRects[i];
        if (px >= b.x && px <= b.x + b.w && py >= this.pad.top && py <= this.height - this.pad.bottom) {
          found = i;
          break;
        }
      }
      this.hoverIdx = found;
      if (found >= 0 && this.items[found]) {
        this.onHover({ kind: 'sensitivity', item: this.items[found] }, e.clientX, e.clientY);
      } else {
        this.onHover(null, 0, 0);
      }
      this.render();
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.hoverIdx = -1;
      this.onHover(null, 0, 0);
      this.render();
    });
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.max(260, Math.floor(rect.width));
    const cssH = 206;

    this.width = cssW;
    this.height = cssH;
    this.canvas.width = Math.floor(cssW * dpr);
    this.canvas.height = Math.floor(cssH * dpr);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.render();
  }

  setLanguage(lang) {
    this.lang = lang;
    this.render();
  }

  setData(items) {
    this.items = items || [];
    this.render();
  }

  render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const { top, right, bottom, left } = this.pad;
    const plotW = w - left - right;
    const plotH = h - top - bottom;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#FCFDFC';
    ctx.fillRect(0, 0, w, h);

    if (!this.items.length) return;

    const n = this.items.length; // 21 (1..20 + PAM)
    const slotW = plotW / n;

    // Seed region & PAM zone shaded backdrops
    const seedX = left + 12 * slotW;
    const seedW = 8 * slotW;
    ctx.fillStyle = 'rgba(234, 88, 12, 0.06)';
    ctx.fillRect(seedX, top, seedW, plotH);

    const pamX = left + 20 * slotW;
    ctx.fillStyle = 'rgba(124, 58, 237, 0.07)';
    ctx.fillRect(pamX, top, slotW, plotH);

    // Zone labels at top
    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.textBaseline = 'bottom';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0F766E';
    ctx.fillText(t('chartDistalLegend', this.lang), left + 6 * slotW, top - 6);
    ctx.fillStyle = '#C2410C';
    ctx.fillText(t('chartSeedLegend', this.lang), seedX + seedW * 0.5, top - 6);
    ctx.fillStyle = '#6D28D9';
    ctx.fillText(t('chartPamLegend', this.lang), pamX + slotW * 0.5, top - 6);

    // Y gridlines (0, 25, 50, 75, 100%)
    ctx.strokeStyle = '#E6EFEA';
    ctx.lineWidth = 1;
    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#5B7268';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (const pct of [0, 25, 50, 75, 100]) {
      const y = top + plotH - (pct / 100) * plotH;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(w - right, y);
      ctx.stroke();
      ctx.fillText(`${pct}%`, left - 6, y);
    }

    // Bars
    this.barRects = [];
    const barGap = Math.max(2, slotW * 0.22);

    for (let i = 0; i < n; i++) {
      const item = this.items[i];
      const bx = left + i * slotW + barGap * 0.5;
      const bw = Math.max(4, slotW - barGap);
      const bh = Math.max(2, (item.residualPct / 100) * plotH);
      const by = top + plotH - bh;

      this.barRects.push({ x: left + i * slotW, w: slotW });

      const isHover = i === this.hoverIdx;
      let fill = '#0D9488'; // Distal tolerant teal
      if (item.zone === 'seed') fill = '#EA580C'; // Seed stringent amber-orange
      if (item.zone === 'pam') fill = '#7C3AED'; // PAM violet
      if (item.isMutated) fill = '#DC2626'; // Currently mutated crimson

      if (isHover) {
        ctx.fillStyle = 'rgba(15, 26, 22, 0.05)';
        ctx.fillRect(left + i * slotW, top, slotW, plotH);
      }

      ctx.fillStyle = fill;
      ctx.globalAlpha = isHover ? 1.0 : 0.86;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(bx, by, bw, bh, [3, 3, 0, 0]) : ctx.rect(bx, by, bw, bh);
      ctx.fill();
      ctx.globalAlpha = 1.0;

      // Active mutation diamond marker above bar
      if (item.isMutated) {
        const cx = bx + bw * 0.5;
        const dy = Math.max(top + 7, by - 8);
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.moveTo(cx, dy - 4.5);
        ctx.lineTo(cx + 4.5, dy);
        ctx.lineTo(cx, dy + 4.5);
        ctx.lineTo(cx - 4.5, dy);
        ctx.closePath();
        ctx.fill();
      }

      // X-axis tick labels
      ctx.font = item.zone === 'pam' ? '700 8.5px "JetBrains Mono", monospace' : '500 8.5px "JetBrains Mono", monospace';
      ctx.fillStyle = item.isMutated ? '#DC2626' : '#5B7268';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      // On narrow widths show every 2nd index + PAM + mutated
      if (slotW >= 15 || i % 2 === 0 || item.zone === 'pam' || item.isMutated) {
        ctx.fillText(item.label, bx + bw * 0.5, top + plotH + 5);
      }
    }

    // Axis titles
    ctx.font = '600 10px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = '#486056';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(t('chartAxisPos', this.lang), left + plotW * 0.5, h - 2);

    // Outer frame
    ctx.strokeStyle = '#D5E3DC';
    ctx.lineWidth = 1;
    ctx.strokeRect(left, top, plotW, plotH);
  }
}
