/**
 * FajKalkan — Live 60 FPS Dark Microscopy Petri Arena & Molecular SpCas9 R-Loop Canvas
 */

import { t } from './i18n.js';
import { SEED_START } from './crispr_engine.js';

const COLOR = {
  bg: '#0C1411',
  bgCenter: '#13231D',
  grid: 'rgba(52, 211, 153, 0.06)',
  divider: '#1C3028',
  crisprFill: '#065F46',
  crisprStroke: '#34D399',
  crisprShield: 'rgba(16, 185, 129, 0.42)',
  sensFill: '#334155',
  sensStroke: '#94A3B8',
  pwtFill: '#EA580C',
  pwtStroke: '#FDBA74',
  pescFill: '#DC2626',
  pescStroke: '#FCA5A5',
  acr: '#A78BFA',
  acrGlow: 'rgba(124, 58, 237, 0.45)',
  textLight: '#E2F1EA',
  textMuted: '#7FA193',
  matchBond: '#34D399',
  mismatch: '#F87171',
  amber: '#F59E0B'
};

export class PetriArenaStage {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onHover = options.onHover || (() => {});
    this.onGenChange = options.onGenChange || (() => {});

    this.lang = 'tr';
    this.analysis = null;
    this.activeLocus = 1; // 1 or 2

    // Playback state
    this.playing = true;
    this.speed = 1; // 1x or 2x
    this.currentGen = 0;
    this.maxGen = 120;

    // Spatial entities
    this.bacteria = [];
    this.phages = [];
    this.effects = [];
    this.ambientSpecks = [];

    // Layout metrics (CSS pixels)
    this.width = 760;
    this.height = 480;
    this.petriHeight = 326;
    this.rloopTop = 326;
    this.rloopRects = [];

    // Hover state
    this.pointer = { x: -999, y: -999, active: false };
    this.hoveredEntity = null;
    this.hoveredRloop = null;

    this._lastTs = 0;
    this._rafId = null;
    this._initSpecks();
    this._bindEvents();
    this.resize();
  }

  _initSpecks() {
    this.ambientSpecks = [];
    for (let i = 0; i < 28; i++) {
      this.ambientSpecks.push({
        rx: Math.random(),
        ry: Math.random(),
        r: 0.7 + Math.random() * 1.4,
        alpha: 0.05 + Math.random() * 0.1,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4
      });
    }
  }

  _bindEvents() {
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = e.clientX - rect.left;
      this.pointer.y = e.clientY - rect.top;
      this.pointer.active = true;
      this._updateHover(e.clientX, e.clientY);
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.pointer.active = false;
      this.hoveredEntity = null;
      this.hoveredRloop = null;
      this.onHover(null, 0, 0);
    });
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.max(300, Math.floor(rect.width));
    const cssH = cssW < 540 ? 440 : 488;

    this.width = cssW;
    this.height = cssH;
    this.petriHeight = Math.floor(cssH * 0.67);
    this.rloopTop = this.petriHeight;

    this.canvas.width = Math.floor(cssW * dpr);
    this.canvas.height = Math.floor(cssH * dpr);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setLanguage(lang) {
    this.lang = lang;
  }

  setActiveLocus(locusIndex) {
    this.activeLocus = locusIndex === 2 ? 2 : 1;
  }

  setAnalysis(analysis, resetTimeline = false) {
    this.analysis = analysis;
    this.maxGen = analysis.ecology.trajectory.length - 1;
    if (resetTimeline) {
      this.currentGen = 0;
      this.effects = [];
      this._seedEntitiesFromCurrentGen(true);
      this.onGenChange(0);
    } else {
      this._seedEntitiesFromCurrentGen(false);
    }
  }

  setPlaying(playing) {
    this.playing = Boolean(playing);
  }

  setSpeed(speed) {
    this.speed = speed === 2 ? 2 : 1;
  }

  setGeneration(gen) {
    this.currentGen = Math.max(0, Math.min(this.maxGen, gen));
    this._seedEntitiesFromCurrentGen(false);
    this.onGenChange(this.currentGen);
  }

  restart() {
    this.currentGen = 0;
    this.effects = [];
    this.playing = true;
    this._seedEntitiesFromCurrentGen(true);
    this.onGenChange(0);
  }

  start() {
    if (this._rafId !== null) return;
    this._lastTs = performance.now();
    const loop = (ts) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - this._lastTs) / 1000));
      this._lastTs = ts;
      this._step(dt, ts / 1000);
      this._render(ts / 1000);
      this._rafId = requestAnimationFrame(loop);
    };
    this._rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  _getCurrentFrameData() {
    if (!this.analysis) return null;
    const traj = this.analysis.ecology.trajectory;
    const idx = Math.max(0, Math.min(traj.length - 1, Math.round(this.currentGen)));
    return traj[idx];
  }

  _densityToVisualCount(val, maxCount, scaleDivisor) {
    if (val < 0.25) return 0;
    return Math.max(1, Math.min(maxCount, Math.round((val / scaleDivisor) * maxCount)));
  }

  _spawnBacterium(type) {
    const pad = 28;
    const angle = Math.random() * Math.PI * 2;
    return {
      id: Math.random(),
      kind: 'bacterium',
      type, // 'crispr' | 'sens'
      x: pad + Math.random() * Math.max(40, this.width - pad * 2),
      y: pad + 18 + Math.random() * Math.max(40, this.petriHeight - pad * 2 - 18),
      vx: Math.cos(angle) * (10 + Math.random() * 14),
      vy: Math.sin(angle) * (10 + Math.random() * 14),
      angle,
      angVel: (Math.random() - 0.5) * 0.7,
      length: 22 + Math.random() * 6,
      radius: 5.8 + Math.random() * 1.1,
      shieldPulse: Math.random() * Math.PI * 2,
      cooldown: 0
    };
  }

  _spawnPhage(type, nearX = null, nearY = null) {
    const pad = 20;
    const angle = Math.random() * Math.PI * 2;
    const speed = type === 'esc' ? 36 + Math.random() * 20 : 28 + Math.random() * 18;
    return {
      id: Math.random(),
      kind: 'phage',
      type, // 'wt' | 'esc'
      x: nearX !== null ? nearX : pad + Math.random() * Math.max(40, this.width - pad * 2),
      y: nearY !== null ? nearY : pad + 18 + Math.random() * Math.max(40, this.petriHeight - pad * 2 - 18),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      angle,
      wobble: Math.random() * Math.PI * 2
    };
  }

  _seedEntitiesFromCurrentGen(hardReset) {
    const frame = this._getCurrentFrameData();
    if (!frame) return;

    const targetCrispr = this._densityToVisualCount(frame.B_crispr, 24, 90);
    const targetSens = this._densityToVisualCount(frame.B_sens, 14, 70);
    const targetPwt = this._densityToVisualCount(frame.P_wt, 28, 85);
    const targetPesc = this._densityToVisualCount(frame.P_esc, 28, 85);

    if (hardReset) {
      this.bacteria = [];
      this.phages = [];
    }

    this._reconcilePool(this.bacteria, 'crispr', targetCrispr, () => this._spawnBacterium('crispr'));
    this._reconcilePool(this.bacteria, 'sens', targetSens, () => this._spawnBacterium('sens'));
    this._reconcilePool(this.phages, 'wt', targetPwt, () => this._spawnPhage('wt'));
    this._reconcilePool(this.phages, 'esc', targetPesc, () => this._spawnPhage('esc'));
  }

  _reconcilePool(arr, type, targetCount, factory) {
    const current = arr.filter((item) => item.type === type);
    const diff = targetCount - current.length;
    if (diff > 0) {
      for (let i = 0; i < diff; i++) arr.push(factory());
    } else if (diff < 0) {
      let toRemove = -diff;
      for (let i = arr.length - 1; i >= 0 && toRemove > 0; i--) {
        if (arr[i].type === type) {
          arr.splice(i, 1);
          toRemove--;
        }
      }
    }
  }

  _spawnEffect(kind, x, y, label = '') {
    if (this.effects.length > 42) this.effects.shift();
    const sparks = [];
    const sparkCount = kind === 'lysis' ? 9 : 6;
    for (let i = 0; i < sparkCount; i++) {
      const a = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.4;
      const spd = 25 + Math.random() * 45;
      sparks.push({ vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 1.5 + Math.random() * 1.5 });
    }
    this.effects.push({
      kind, // 'cleave' | 'lysis' | 'acrBlock'
      x,
      y,
      age: 0,
      maxAge: kind === 'lysis' ? 0.85 : 0.7,
      label,
      sparks
    });
  }

  _step(dt, timeSec) {
    if (!this.analysis) return;

    // Advance generation playhead when playing
    if (this.playing) {
      const genRate = 7.5 * this.speed; // ~16s full run at 1x, ~8s at 2x
      this.currentGen += dt * genRate;
      if (this.currentGen >= this.maxGen) {
        this.currentGen = 0; // smooth continuous loop
        this.effects = [];
      }
      this.onGenChange(this.currentGen);
    }

    // Reconcile entity counts smoothly with ODE trajectory at currentGen
    this._seedEntitiesFromCurrentGen(false);

    const padX = 22;
    const minY = 26;
    const maxY = this.petriHeight - 18;
    const eff = this.analysis.defense.combinedEfficiency;
    const acr = this.analysis.defense.acrInhibition;

    // Move ambient specks
    for (const s of this.ambientSpecks) {
      s.rx += (s.vx * dt) / Math.max(100, this.width);
      s.ry += (s.vy * dt) / Math.max(100, this.petriHeight);
      if (s.rx < 0) s.rx = 1;
      if (s.rx > 1) s.rx = 0;
      if (s.ry < 0) s.ry = 1;
      if (s.ry > 1) s.ry = 0;
    }

    // Move bacteria
    for (const b of this.bacteria) {
      b.cooldown = Math.max(0, b.cooldown - dt);
      b.shieldPulse += dt * 2.4;
      // Mild gentle wandering turn
      const turn = Math.sin(timeSec * 0.8 + b.id * 20) * 0.5 * dt;
      const spd = Math.hypot(b.vx, b.vy);
      const heading = Math.atan2(b.vy, b.vx) + turn;
      b.vx = Math.cos(heading) * spd;
      b.vy = Math.sin(heading) * spd;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.angle = Math.atan2(b.vy, b.vx);

      if (b.x < padX) { b.x = padX; b.vx = Math.abs(b.vx); }
      if (b.x > this.width - padX) { b.x = this.width - padX; b.vx = -Math.abs(b.vx); }
      if (b.y < minY) { b.y = minY; b.vy = Math.abs(b.vy); }
      if (b.y > maxY) { b.y = maxY; b.vy = -Math.abs(b.vy); }
    }

    // Move phages & handle docking interactions
    for (let i = 0; i < this.phages.length; i++) {
      const p = this.phages[i];
      p.wobble += dt * 4.5;

      // Mild homing toward closest bacterium within 75px
      let nearest = null;
      let nearestDist = 75;
      for (const b of this.bacteria) {
        const d = Math.hypot(b.x - p.x, b.y - p.y);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = b;
        }
      }

      if (nearest && nearestDist > 12) {
        const pull = p.type === 'esc' ? 32 : 24;
        p.vx += ((nearest.x - p.x) / nearestDist) * pull * dt;
        p.vy += ((nearest.y - p.y) / nearestDist) * pull * dt;
      }

      // Clamp phage velocity
      const maxV = p.type === 'esc' ? 62 : 52;
      const curV = Math.hypot(p.vx, p.vy) || 1;
      if (curV > maxV) {
        p.vx = (p.vx / curV) * maxV;
        p.vy = (p.vy / curV) * maxV;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle = Math.atan2(p.vy, p.vx);

      if (p.x < 14) { p.x = 14; p.vx = Math.abs(p.vx); }
      if (p.x > this.width - 14) { p.x = this.width - 14; p.vx = -Math.abs(p.vx); }
      if (p.y < minY - 6) { p.y = minY - 6; p.vy = Math.abs(p.vy); }
      if (p.y > maxY + 4) { p.y = maxY + 4; p.vy = -Math.abs(p.vy); }

      // Check docking encounter with nearest bacterium
      if (nearest && nearestDist < 17 && nearest.cooldown <= 0) {
        nearest.cooldown = 0.75;
        const hitX = (p.x + nearest.x) * 0.5;
        const hitY = (p.y + nearest.y) * 0.5;

        if (nearest.type === 'crispr' && p.type === 'wt') {
          if (Math.random() < eff) {
            // Cas9 cleavage burst!
            this._spawnEffect('cleave', hitX, hitY, '✂ Cas9');
            // Relocate phage cleanly to perimeter
            p.x = Math.random() < 0.5 ? 18 : this.width - 18;
            p.y = minY + Math.random() * (maxY - minY);
          } else {
            // Evaded Cas9 (via PAM/seed mutation OR AcrIIA4 inhibition)
            if (acr > 0.25) {
              this._spawnEffect('acrBlock', hitX, hitY, 'AcrIIA4');
            }
            this._spawnEffect('lysis', nearest.x, nearest.y, 'LYSIS');
            // Repel phage
            p.vx = -p.vx * 1.1;
            p.vy = -p.vy * 1.1;
          }
        } else {
          // Escape mutant hits B_crispr OR any phage hits B_sens -> Lysis burst
          this._spawnEffect('lysis', nearest.x, nearest.y, p.type === 'esc' ? 'ESC!' : 'LYSIS');
          p.vx = -p.vx;
          p.vy = -p.vy;
        }
      }
    }

    // Advance effects
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i];
      fx.age += dt;
      if (fx.age >= fx.maxAge) {
        this.effects.splice(i, 1);
      }
    }
  }

  _updateHover(clientX, clientY) {
    if (!this.analysis) return;
    const { x, y } = this.pointer;
    this.hoveredEntity = null;
    this.hoveredRloop = null;

    // 1. Check R-Loop nucleotide columns
    if (y >= this.rloopTop) {
      for (const box of this.rloopRects) {
        if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
          this.hoveredRloop = box;
          this.onHover({ kind: 'rloop', data: box }, clientX, clientY);
          return;
        }
      }
      this.onHover(null, 0, 0);
      return;
    }

    // 2. Check phages first (smaller hit targets)
    for (const p of this.phages) {
      if (Math.hypot(p.x - x, p.y - y) < 14) {
        this.hoveredEntity = p;
        this.onHover({ kind: 'phage', data: p }, clientX, clientY);
        return;
      }
    }

    // 3. Check bacteria
    for (const b of this.bacteria) {
      if (Math.hypot(b.x - x, b.y - y) < 18) {
        this.hoveredEntity = b;
        this.onHover({ kind: 'bacterium', data: b }, clientX, clientY);
        return;
      }
    }

    this.onHover(null, 0, 0);
  }

  _render(timeSec) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const ph = this.petriHeight;

    ctx.clearRect(0, 0, w, h);

    // 1. Obsidian dark-field microscope radial stage
    const grad = ctx.createRadialGradient(w * 0.5, ph * 0.48, 20, w * 0.5, ph * 0.48, Math.max(w, ph) * 0.72);
    grad.addColorStop(0, COLOR.bgCenter);
    grad.addColorStop(1, COLOR.bg);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle microscopy reticle & concentric rings in petri zone
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, ph);
    ctx.clip();

    ctx.strokeStyle = COLOR.grid;
    ctx.lineWidth = 1;
    const cx = w * 0.5;
    const cy = ph * 0.5;
    for (const r of [75, 150, 235, 330]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx, 12);
    ctx.lineTo(cx, ph - 12);
    ctx.moveTo(16, cy);
    ctx.lineTo(w - 16, cy);
    ctx.stroke();

    // Ambient microscopic specks
    for (const s of this.ambientSpecks) {
      ctx.fillStyle = `rgba(167, 243, 208, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.rx * w, s.ry * ph, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw bacteria
    const dual = Boolean(this.analysis?.defense?.dualSpacer);
    const acr = Number(this.analysis?.defense?.acrInhibition || 0);
    for (const b of this.bacteria) {
      this._drawBacterium(ctx, b, dual, acr, timeSec, b === this.hoveredEntity);
    }

    // Draw phages
    for (const p of this.phages) {
      this._drawPhage(ctx, p, p === this.hoveredEntity);
    }

    // Draw cleavage & lysis shockwave effects
    for (const fx of this.effects) {
      this._drawEffect(ctx, fx);
    }

    // Petri HUD overlay (top-left generation & densities, bottom-right 10 µm scale bar)
    this._drawPetriHud(ctx, w, ph);

    ctx.restore();

    // 3. Divider & Live Molecular SpCas9 R-Loop Diagram (bottom strip)
    this._drawRloopPanel(ctx, w, h, ph, timeSec);
  }

  _drawBacterium(ctx, b, dualSpacer, acr, timeSec, isHovered) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);

    const halfL = b.length * 0.5;
    const r = b.radius;
    const isCrispr = b.type === 'crispr';

    // CRISPR Cas9 defense shield halo
    if (isCrispr) {
      const pulse = 0.88 + 0.12 * Math.sin(b.shieldPulse);
      const shieldAlpha = Math.max(0.12, (1 - acr * 0.72) * 0.45 * pulse);
      ctx.strokeStyle = acr > 0.35
        ? `rgba(167, 139, 250, ${0.38 * pulse})`
        : `rgba(52, 211, 153, ${shieldAlpha})`;
      ctx.lineWidth = dualSpacer ? 1.6 : 1.25;
      ctx.beginPath();
      this._capsulePath(ctx, halfL + 4.5, r + 4.5);
      ctx.stroke();

      // Double dashed ring when Dual-Spacer Multiplex is active
      if (dualSpacer) {
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = `rgba(16, 185, 129, ${Math.max(0.18, (1 - acr * 0.65) * 0.55)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        this._capsulePath(ctx, halfL + 8.5, r + 8.2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Bacterial rod body
    ctx.fillStyle = isCrispr ? COLOR.crisprFill : COLOR.sensFill;
    ctx.strokeStyle = isCrispr ? COLOR.crisprStroke : COLOR.sensStroke;
    ctx.lineWidth = isHovered ? 2.2 : 1.4;
    ctx.beginPath();
    this._capsulePath(ctx, halfL, r);
    ctx.fill();
    ctx.stroke();

    // Inner bacterial chromosome / nucleoid hint
    ctx.strokeStyle = isCrispr ? 'rgba(167, 243, 208, 0.42)' : 'rgba(203, 213, 225, 0.25)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-halfL * 0.55, 0);
    ctx.bezierCurveTo(-halfL * 0.2, -r * 0.45, halfL * 0.2, r * 0.45, halfL * 0.55, 0);
    ctx.stroke();

    // Orbiting AcrIIA4 inhibitor violet particles if AcrIIA4 active
    if (isCrispr && acr > 0.12) {
      const orbCount = acr > 0.6 ? 3 : acr > 0.3 ? 2 : 1;
      for (let k = 0; k < orbCount; k++) {
        const theta = timeSec * 2.3 + b.id * 15 + (k * Math.PI * 2) / orbCount;
        const ox = Math.cos(theta) * (halfL + 5);
        const oy = Math.sin(theta) * (r + 5);
        ctx.fillStyle = COLOR.acr;
        ctx.beginPath();
        ctx.arc(ox, oy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    if (isHovered) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(b.x, b.y, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  _capsulePath(ctx, halfL, r) {
    const core = Math.max(1, halfL - r);
    ctx.moveTo(-core, -r);
    ctx.lineTo(core, -r);
    ctx.arc(core, 0, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(-core, r);
    ctx.arc(-core, 0, r, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
  }

  _drawPhage(ctx, p, isHovered) {
    const isEsc = p.type === 'esc';
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle + Math.PI / 2);

    // Subtle danger aura for escape mutant
    if (isEsc) {
      ctx.fillStyle = 'rgba(220, 38, 38, 0.22)';
      ctx.beginPath();
      ctx.arc(0, -1, 10.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const stroke = isEsc ? COLOR.pescStroke : COLOR.pwtStroke;
    const fill = isEsc ? COLOR.pescFill : COLOR.pwtFill;

    // Tail sheath
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 1.5);
    ctx.lineTo(0, 7.2);
    ctx.stroke();

    // Baseplate & tail fibers (classic bacteriophage silhouette)
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-2, 7.2);
    ctx.lineTo(2, 7.2);
    ctx.moveTo(-1.2, 7.2);
    ctx.lineTo(-4.8, 10.5);
    ctx.moveTo(1.2, 7.2);
    ctx.lineTo(4.8, 10.5);
    ctx.moveTo(-0.5, 7.2);
    ctx.lineTo(-2.5, 11.2);
    ctx.moveTo(0.5, 7.2);
    ctx.lineTo(2.5, 11.2);
    ctx.stroke();

    // Icosahedral hexagonal capsid head
    ctx.fillStyle = fill;
    ctx.strokeStyle = isHovered ? '#FFFFFF' : stroke;
    ctx.lineWidth = isHovered ? 1.8 : 1.1;
    ctx.beginPath();
    const hr = 4.4;
    for (let k = 0; k < 6; k++) {
      const a = (Math.PI / 3) * k - Math.PI / 2;
      const hx = Math.cos(a) * hr;
      const hy = -2.8 + Math.sin(a) * hr;
      if (k === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    if (isHovered) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  _drawEffect(ctx, fx) {
    const prog = Math.min(1, fx.age / fx.maxAge);
    const alpha = 1 - prog;
    const maxR = fx.kind === 'lysis' ? 28 : 22;
    const rad = 5 + prog * maxR;

    let rgb = '52, 211, 153'; // cleave emerald
    if (fx.kind === 'lysis') rgb = '248, 113, 113';
    else if (fx.kind === 'acrBlock') rgb = '167, 139, 250';

    ctx.save();
    ctx.strokeStyle = `rgba(${rgb}, ${alpha * 0.9})`;
    ctx.lineWidth = fx.kind === 'lysis' ? 2.2 : 1.7;
    ctx.beginPath();
    ctx.arc(fx.x, fx.y, rad, 0, Math.PI * 2);
    ctx.stroke();

    // Particle sparks
    ctx.fillStyle = `rgba(${rgb}, ${alpha * 0.85})`;
    for (const sp of fx.sparks) {
      const sx = fx.x + sp.vx * fx.age;
      const sy = fx.y + sp.vy * fx.age;
      ctx.beginPath();
      ctx.arc(sx, sy, sp.r * (1 - prog * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp micro-tag
    if (fx.label) {
      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(${rgb}, ${Math.min(1, alpha * 1.25)})`;
      ctx.fillText(fx.label, fx.x, fx.y - 8 - prog * 14);
    }
    ctx.restore();
  }

  _drawPetriHud(ctx, w, ph) {
    const frame = this._getCurrentFrameData();
    if (!frame) return;

    // Top-left dark pill with live generation & counts
    const genInt = Math.round(this.currentGen);
    const labelText = `${t('genLabel', this.lang).toUpperCase()} ${String(genInt).padStart(3, '0')} / ${this.maxGen}`;
    ctx.save();
    ctx.font = '600 11px "JetBrains Mono", monospace';
    const tw = ctx.measureText(labelText).width;

    ctx.fillStyle = 'rgba(12, 20, 17, 0.78)';
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.28)';
    ctx.lineWidth = 1;
    this._roundRect(ctx, 12, 10, tw + 20, 24, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#A7F3D0';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(labelText, 22, 22);

    // Top-right compact status stamp when phage cleared or colony collapsed
    const outcome = this.analysis.ecology.outcome;
    if (genInt > 25 && frame.P_total < 0.8 && frame.B_total > 45) {
      this._drawStamp(ctx, w - 12, 10, t('petriClearedStamp', this.lang), '#10B981');
    } else if (genInt > 18 && frame.B_total < 14 && outcome === 'PHAGE_COLLAPSE') {
      this._drawStamp(ctx, w - 12, 10, t('petriOutbreakStamp', this.lang), '#EF4444');
    }

    // Bottom-right microscopy 10 µm scale bar
    const barW = 48;
    const bx = w - barW - 14;
    const by = ph - 14;
    ctx.strokeStyle = 'rgba(226, 241, 234, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + barW, by);
    ctx.moveTo(bx, by - 3);
    ctx.lineTo(bx, by + 3);
    ctx.moveTo(bx + barW, by - 3);
    ctx.lineTo(bx + barW, by + 3);
    ctx.stroke();

    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(226, 241, 234, 0.65)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('10 µm', bx + barW * 0.5, by - 3);

    ctx.restore();
  }

  _drawStamp(ctx, rightX, topY, text, color) {
    ctx.font = '700 10px "JetBrains Mono", monospace';
    const tw = ctx.measureText(text).width;
    const x = rightX - tw - 18;
    ctx.fillStyle = 'rgba(12, 20, 17, 0.82)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    this._roundRect(ctx, x, topY, tw + 18, 24, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + (tw + 18) * 0.5, topY + 12);
  }

  _drawRloopPanel(ctx, w, h, top, timeSec) {
    if (!this.analysis) return;
    const def = this.analysis.defense;
    const useLocus2 = def.dualSpacer && this.activeLocus === 2;
    const locus = useLocus2 ? def.locus2 : def.locus1;
    const acr = def.acrInhibition;

    ctx.save();
    // Panel dark slate-obsidian backdrop
    ctx.fillStyle = '#09110E';
    ctx.fillRect(0, top, w, h - top);

    // Divider line
    ctx.strokeStyle = COLOR.divider;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, top + 0.5);
    ctx.lineTo(w, top + 0.5);
    ctx.stroke();

    // Header bar inside R-loop panel
    const headerY = top + 16;
    ctx.font = '600 11px "Space Grotesk", sans-serif';
    ctx.fillStyle = COLOR.textLight;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const locusSuffix = def.dualSpacer ? ` • ${useLocus2 ? 'Spacer 2' : 'Spacer 1'}` : '';
    ctx.fillText(`${t('rloopHeader', this.lang)}${locusSuffix}`, 14, headerY);

    // Right status badges
    let badgeRight = w - 12;
    if (def.dualSpacer) {
      const otherEff = (useLocus2 ? def.locus1.efficiency : def.locus2.efficiency) * 100;
      const otherLabel = useLocus2
        ? `Spacer 1: ${otherEff.toFixed(1)}%`
        : t('rloopSpacer2Badge', this.lang, { e2: otherEff.toFixed(1) });
      badgeRight = this._drawMiniBadge(ctx, badgeRight, headerY, otherLabel, '#10B981', 'rgba(16, 185, 129, 0.14)') - 8;
    }
    if (acr > 0.01) {
      const acrTxt = t('rloopAcrBadge', this.lang, { acr: Math.round(acr * 100) });
      badgeRight = this._drawMiniBadge(ctx, badgeRight, headerY, acrTxt, '#C4B5FD', 'rgba(124, 58, 237, 0.22)') - 8;
    }

    // Geometry for 20-nt protospacer + gap + 3-nt PAM
    const leftMargin = w < 520 ? 54 : 84;
    const rightMargin = 14;
    const pamGap = 10;
    const availW = Math.max(200, w - leftMargin - rightMargin - pamGap);
    const cellW = availW / 23;

    const posNumY = top + 40;
    const rnaY = top + 61;
    const bondTop = top + 71;
    const bondBot = top + 90;
    const dnaY = top + 104;
    const bracketY = top + 128;

    // Seed region translucent highlight band (positions 13..20 -> index 12..19)
    const seedX = leftMargin + 12 * cellW - 2;
    const seedW = 8 * cellW + 4;
    ctx.fillStyle = 'rgba(16, 185, 129, 0.09)';
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.25)';
    ctx.lineWidth = 1;
    this._roundRect(ctx, seedX, top + 30, seedW, 88, 6);
    ctx.fill();
    ctx.stroke();

    // Row labels on the left
    ctx.font = w < 520 ? '600 8.5px "JetBrains Mono", monospace' : '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#6EE7B7';
    ctx.fillText(w < 520 ? 'sgRNA' : t('rloopSgRna', this.lang), leftMargin - 8, rnaY);
    ctx.fillStyle = '#FDBA74';
    ctx.fillText(w < 520 ? 'DNA' : t('rloopPhageDna', this.lang), leftMargin - 8, dnaY);

    // Reset R-loop hit rects
    this.rloopRects = [];

    // Draw 20 protospacer columns
    const fontBase = cellW < 18 ? '700 10.5px "JetBrains Mono", monospace' : '700 12.5px "JetBrains Mono", monospace';
    for (let i = 0; i < 20; i++) {
      const p = locus.positions[i];
      const cx = leftMargin + (i + 0.5) * cellW;
      const rx = leftMargin + i * cellW;
      const isHovered = this.hoveredRloop && this.hoveredRloop.index === i;

      this.rloopRects.push({
        index: i,
        type: 'base',
        x: rx,
        y: top + 30,
        w: cellW,
        h: 92,
        posInfo: p
      });

      if (isHovered) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        this._roundRect(ctx, rx + 1, top + 31, cellW - 2, 86, 4);
        ctx.fill();
      }

      // Position index
      ctx.font = '500 8.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = p.isSeed ? '#6EE7B7' : '#648276';
      ctx.fillText(String(p.pos), cx, posNumY);

      // sgRNA nucleotide (convert T -> U for true RNA visualization)
      const rnaBase = p.spacerBase === 'T' ? 'U' : p.spacerBase;
      ctx.font = fontBase;
      ctx.fillStyle = '#A7F3D0';
      ctx.fillText(rnaBase, cx, rnaY);

      // Hydrogen bond or crimson mismatch bubble
      if (p.isMatch) {
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.65)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, bondTop);
        ctx.lineTo(cx, bondBot);
        ctx.stroke();
      } else {
        const glow = 0.65 + 0.35 * Math.sin(timeSec * 5 + i);
        ctx.fillStyle = `rgba(220, 38, 38, ${0.22 * glow})`;
        ctx.beginPath();
        ctx.arc(cx, (bondTop + bondBot) * 0.5, Math.min(8, cellW * 0.38), 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = COLOR.mismatch;
        ctx.lineWidth = 1.6;
        const d = 3.5;
        const my = (bondTop + bondBot) * 0.5;
        ctx.beginPath();
        ctx.moveTo(cx - d, my - d);
        ctx.lineTo(cx + d, my + d);
        ctx.moveTo(cx + d, my - d);
        ctx.lineTo(cx - d, my + d);
        ctx.stroke();
      }

      // Phage DNA nucleotide
      if (!p.isMatch) {
        ctx.fillStyle = 'rgba(220, 38, 38, 0.28)';
        ctx.strokeStyle = '#F87171';
        ctx.lineWidth = 1;
        this._roundRect(ctx, cx - Math.min(9.5, cellW * 0.44), dnaY - 9, Math.min(19, cellW * 0.88), 18, 4);
        ctx.fill();
        ctx.stroke();
      }
      ctx.font = fontBase;
      ctx.fillStyle = p.isMatch ? '#E2F1EA' : '#FCA5A5';
      ctx.fillText(p.targetBase, cx, dnaY);
    }

    // SpCas9 double-strand cleavage scissor marker between position 17 and 18 (3 bp upstream of PAM)
    const cutX = leftMargin + 17 * cellW;
    const eff = locus.efficiency;
    const cutActive = eff >= 0.35;
    const cutPartial = eff >= 0.10 && eff < 0.35;
    const cutColor = cutActive ? '#34D399' : cutPartial ? '#F59E0B' : (acr > 0.35 ? '#A78BFA' : '#F87171');

    ctx.save();
    ctx.strokeStyle = cutColor;
    ctx.lineWidth = cutActive ? 1.8 : 1.3;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(cutX, top + 46);
    ctx.lineTo(cutX, top + 116);
    ctx.stroke();
    ctx.setLineDash([]);

    // Scissor / Blocked badge on cut line
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillStyle = cutColor;
    ctx.textAlign = 'center';
    ctx.fillText(cutActive || cutPartial ? '✂' : '⊘', cutX, top + 27);
    ctx.restore();

    // 3-nt PAM Box (columns 20..22 + pamGap)
    const pamStartX = leftMargin + 20 * cellW + pamGap;
    const pamW = 3 * cellW;
    const pamCat = locus.pamResult.category;
    const pamBorder = pamCat === 'canonical' ? '#10B981' : pamCat === 'weak' ? '#F59E0B' : '#EF4444';
    const pamBg = pamCat === 'canonical'
      ? 'rgba(16, 185, 129, 0.14)'
      : pamCat === 'weak'
        ? 'rgba(245, 158, 11, 0.16)'
        : 'rgba(239, 68, 68, 0.18)';

    this.rloopRects.push({
      index: 20,
      type: 'pam',
      x: pamStartX - 2,
      y: top + 30,
      w: pamW + 4,
      h: 92,
      pam: locus.pam,
      pamResult: locus.pamResult
    });

    ctx.fillStyle = pamBg;
    ctx.strokeStyle = pamBorder;
    ctx.lineWidth = 1.4;
    this._roundRect(ctx, pamStartX - 2, top + 30, pamW + 4, 88, 6);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.fillStyle = pamBorder;
    ctx.textAlign = 'center';
    ctx.fillText(t('rloopPam', this.lang), pamStartX + pamW * 0.5, posNumY);

    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(226, 241, 234, 0.55)';
    ctx.fillText('5′-NGG', pamStartX + pamW * 0.5, rnaY);

    // Draw the 3 PAM nucleotides
    for (let j = 0; j < 3; j++) {
      const px = pamStartX + (j + 0.5) * cellW;
      ctx.font = fontBase;
      ctx.fillStyle = pamCat === 'canonical' ? '#6EE7B7' : pamCat === 'weak' ? '#FCD34D' : '#FCA5A5';
      ctx.fillText(locus.pam[j] || '-', px, dnaY);
    }

    if (pamCat === 'escaped') {
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pamStartX + 4, dnaY);
      ctx.lineTo(pamStartX + pamW - 4, dnaY);
      ctx.stroke();
    }

    // Region labels along bottom strip
    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#648276';
    ctx.fillText(t('rloopDistalLabel', this.lang), leftMargin + 6 * cellW, bracketY);
    ctx.fillStyle = '#34D399';
    ctx.fillText(t('rloopSeedLabel', this.lang), leftMargin + 16 * cellW, bracketY);
    ctx.fillStyle = pamBorder;
    ctx.fillText(`${(locus.pamResult.factor * 100).toFixed(0)}%`, pamStartX + pamW * 0.5, bracketY);

    ctx.restore();
  }

  _drawMiniBadge(ctx, rightX, centerY, text, color, bg) {
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    const tw = ctx.measureText(text).width;
    const bw = tw + 14;
    const x = rightX - bw;
    ctx.fillStyle = bg;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    this._roundRect(ctx, x, centerY - 9, bw, 18, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + bw * 0.5, centerY);
    return x;
  }

  _roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }
}
