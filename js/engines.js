/**
 * Real-Time HTML5 Canvas LED Visual Engines
 * 9 Luxury Wedding Stage Themes:
 *  - 3 Creative Fusions: fusionCosmic (Dạ Khúc Ngân Hà), fusionRedGold (Lụa Đỏ Hoàng Kim), fusionIvoryStar (Lụa Trắng Ánh Sao)
 *  - 6 Faithful CineLove Styles: meteor (Sao Băng), galaxy (Ngân Hà), nightsky (Trời Sao), stars (Tinh Tú), redSilk (Lụa Đỏ), ivorySilk (Lụa Trắng)
 */
(function (global) {
  "use strict";

  const THEMES = {
    fusionCosmic: {
      id: "fusionCosmic",
      name: "Dạ Khúc Ngân Hà",
      shortName: "Dạ Khúc Ngân Hà",
      desc: "Kết hợp Sao Băng + Ngân Hà + Bụi vàng Trời Sao",
      category: "fusion",
      badge: "KẾT HỢP",
      ink: "light",
      defaultMonogram: "script",
      defaultNameLayout: "inline",
      dot: "linear-gradient(135deg, #7492ff, #d99ab5, #edd3a0)",
      swatch: "radial-gradient(circle at 50% 85%, rgba(162,188,255,0.6), transparent 55%), linear-gradient(135deg, #060918 15%, #3a172b 52%, #19140d 90%)"
    },
    fusionRedGold: {
      id: "fusionRedGold",
      name: "Lụa Đỏ Hoàng Kim",
      shortName: "Lụa Đỏ Hoàng Kim",
      desc: "Lụa satin đỏ chuyển động + Bụi vàng lấp lánh",
      category: "fusion",
      badge: "KẾT HỢP",
      ink: "light",
      defaultMonogram: "script",
      defaultNameLayout: "inline",
      dot: "linear-gradient(135deg, #c71a29, #f3d28c)",
      swatch: "radial-gradient(circle at 75% 25%, rgba(247,214,132,0.5), transparent 45%), linear-gradient(135deg, #2d0206, #9c0e1d 55%, #4a040b)"
    },
    fusionIvoryStar: {
      id: "fusionIvoryStar",
      name: "Lụa Trắng Ánh Sao",
      shortName: "Lụa Trắng Ánh Sao",
      desc: "Lụa ngọc trai tinh khôi + Hạt kim tuyến ấm",
      category: "fusion",
      badge: "KẾT HỢP",
      ink: "dark",
      defaultMonogram: "serif",
      defaultNameLayout: "inline",
      dot: "linear-gradient(135deg, #ffffff, #d9c2a3)",
      swatch: "radial-gradient(circle at 30% 30%, #ffffff, transparent 55%), linear-gradient(135deg, #d7d0c7, #f8f5f0 52%, #ddd3c8)"
    },
    meteor: {
      id: "meteor",
      name: "Sao Băng",
      shortName: "Sao Băng",
      desc: "Mưa sao băng, cột sáng và chữ lồng tên",
      category: "classic",
      ink: "light",
      defaultMonogram: "script",
      defaultNameLayout: "inline",
      dot: "#5b7ee6",
      swatch: "radial-gradient(circle at 50% 88%, rgba(124,158,255,0.72), transparent 52%), linear-gradient(180deg, #080d22, #020309 55%, #0a1230)"
    },
    galaxy: {
      id: "galaxy",
      name: "Ngân Hà",
      shortName: "Ngân Hà",
      desc: "Dải ngân hà rượu vang chuyển động chậm",
      category: "classic",
      ink: "light",
      defaultMonogram: "none",
      defaultNameLayout: "stacked",
      dot: "#a64c70",
      swatch: "linear-gradient(148deg, #1b0711 18%, #6d2a47 50%, #200914 82%)"
    },
    nightsky: {
      id: "nightsky",
      name: "Trời Sao",
      shortName: "Trời Sao",
      desc: "Bầu trời đêm tối giản viền bụi sao vàng",
      category: "classic",
      ink: "light",
      defaultMonogram: "serif",
      defaultNameLayout: "inline",
      dot: "#c7ad78",
      swatch: "radial-gradient(circle at 50% 50%, #11100d 35%, #3d3523 85%, #8f7e5b 100%)"
    },
    stars: {
      id: "stars",
      name: "Tinh Tú",
      shortName: "Tinh Tú",
      desc: "Sao rơi nhẹ hai viền trên nền xanh đêm",
      category: "classic",
      ink: "light",
      defaultMonogram: "none",
      defaultNameLayout: "stacked",
      dot: "#3f5eb5",
      swatch: "linear-gradient(180deg, #1b2852 0%, #03050e 35%, #03050e 65%, #1d2d5c 100%)"
    },
    redSilk: {
      id: "redSilk",
      name: "Lụa Đỏ",
      shortName: "Lụa Đỏ",
      desc: "Lụa satin đỏ rực rỡ truyền thống",
      category: "classic",
      ink: "light",
      defaultMonogram: "none",
      defaultNameLayout: "inline",
      dot: "#9e111d",
      swatch: "linear-gradient(135deg, #2b0206, #9c0d1b 45%, #5c050d 72%, #c41d2a)"
    },
    ivorySilk: {
      id: "ivorySilk",
      name: "Lụa Trắng",
      shortName: "Lụa Trắng",
      desc: "Lụa satin trắng ngọc trai tinh khôi",
      category: "classic",
      ink: "dark",
      defaultMonogram: "none",
      defaultNameLayout: "inline",
      dot: "#eae6e1",
      swatch: "linear-gradient(135deg, #c6c1bc, #f8f7f5 48%, #d7d3ce 72%, #ffffff)"
    }
  };

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  class LedCanvasEngine {
    constructor(canvas, seedOffset = 0) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: false });
      this.seedOffset = seedOffset;
      this.themeId = "fusionCosmic";
      this.density = 1.0;
      this.speed = 1.0;
      this.glow = 1.0;

      this.w = 1280;
      this.h = 720;
      this.dpr = 1;
      this.time = seedOffset * 7.3;

      this.stars = [];
      this.beams = [];
      this.meteors = [];
      this.burstParticles = [];
      this.nebulaBlobs = [];
      this.nextMeteorIn = 0.8 + (seedOffset % 3) * 0.4;

      // Offscreen procedural satin silk buffer (fast, ultra-smooth 60fps shader)
      this.silkW = 200;
      this.silkH = 112;
      this.silkCanvas = document.createElement("canvas");
      this.silkCanvas.width = this.silkW;
      this.silkCanvas.height = this.silkH;
      this.silkCtx = this.silkCanvas.getContext("2d");
      this.silkImgData = this.silkCtx.createImageData(this.silkW, this.silkH);

      this.resize();
      this.rebuildSceneData();
    }

    setTheme(themeId) {
      if (THEMES[themeId] && this.themeId !== themeId) {
        this.themeId = themeId;
        this.rebuildSceneData();
      }
    }

    setParams({ density, speed, glow }) {
      let needRebuild = false;
      if (typeof density === "number" && Math.abs(density - this.density) > 0.01) {
        this.density = density;
        needRebuild = true;
      }
      if (typeof speed === "number") this.speed = speed;
      if (typeof glow === "number") this.glow = glow;
      if (needRebuild) this.rebuildSceneData();
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nw = Math.round(rect.width * this.dpr);
      const nh = Math.round(rect.height * this.dpr);
      if (nw !== this.w || nh !== this.h) {
        this.w = nw;
        this.h = nh;
        this.canvas.width = nw;
        this.canvas.height = nh;
        // Match silk aspect ratio cleanly
        const aspect = nw / Math.max(1, nh);
        if (aspect >= 1) {
          this.silkW = 208;
          this.silkH = Math.max(84, Math.round(208 / aspect));
        } else {
          this.silkH = 208;
          this.silkW = Math.max(84, Math.round(208 * aspect));
        }
        this.silkCanvas.width = this.silkW;
        this.silkCanvas.height = this.silkH;
        this.silkImgData = this.silkCtx.createImageData(this.silkW, this.silkH);
        this.rebuildSceneData();
      }
    }

    rebuildSceneData() {
      const rand = mulberry32(4219 + this.seedOffset * 131 + this.themeId.length * 17);
      const scaleArea = Math.min(1.25, Math.max(0.22, (this.w * this.h) / (1280 * 720 * this.dpr * this.dpr)));
      const d = this.density * scaleArea;

      this.stars = [];
      this.beams = [];
      this.nebulaBlobs = [];
      this.meteors = [];

      const id = this.themeId;

      if (id === "meteor" || id === "fusionCosmic") {
        // Volumetric vertical light curtains
        const beamCount = id === "fusionCosmic" ? 11 : 10;
        for (let i = 0; i < beamCount; i++) {
          this.beams.push({
            x: 0.06 + (i / (beamCount - 1)) * 0.88 + (rand() - 0.5) * 0.05,
            width: 0.018 + rand() * 0.055,
            alpha: 0.028 + rand() * 0.055,
            phase: rand() * Math.PI * 2,
            freq: 0.25 + rand() * 0.35,
            warm: id === "fusionCosmic" && rand() > 0.52
          });
        }

        // Dense shimmering micro-stars forming CineLove's signature upper star canopy
        // and luminous arched bottom horizon dome framing a crisp dark center stage
        const count = Math.round((id === "fusionCosmic" ? 3100 : 3400) * d);
        for (let i = 0; i < count; i++) {
          const band = rand();
          let x = rand();
          let y;
          if (band < 0.40) {
            // Top shimmering stardust canopy (dense along y = 0.0..0.33, sharpest ribbon near y=0.22..0.32)
            y = Math.pow(rand(), 1.35) * 0.34;
          } else if (band < 0.90) {
            // Dramatic luminous curved bottom horizon dome peaking at center-bottom
            const dx = (x - 0.5) * 2;
            const arcLift = Math.max(0, 1 - dx * dx * 0.92) * 0.17;
            y = 1.0 - Math.pow(rand(), 1.55) * (0.27 + arcLift);
          } else {
            // Subtle stars across the dark central void
            y = rand();
          }

          const isMicro = rand() < 0.78;
          const isHero = !isMicro && rand() > 0.945;
          const colorRoll = rand();
          let rgb = [226, 236, 255];
          if (id === "fusionCosmic") {
            if (colorRoll > 0.62) rgb = [248, 224, 178]; // Antique gold
            else if (colorRoll > 0.38) rgb = [255, 212, 228]; // Soft rose-blush
            else rgb = [214, 228, 255]; // Icy sapphire
          } else {
            if (colorRoll > 0.68) rgb = [174, 200, 255];
            else if (colorRoll > 0.22) rgb = [234, 240, 255];
            else rgb = [255, 255, 255];
          }

          this.stars.push({
            x,
            y,
            r: isHero ? 1.5 + rand() * 1.3 : (isMicro ? 0.52 + rand() * 0.72 : 0.85 + rand() * 0.9),
            baseAlpha: isHero ? 0.9 : (isMicro ? 0.2 + rand() * 0.68 : 0.35 + rand() * 0.62),
            twinkleSpeed: 0.7 + rand() * 2.6,
            phase: rand() * Math.PI * 2,
            driftX: (rand() - 0.5) * 0.003,
            driftY: (rand() - 0.5) * 0.0022,
            hero: isHero,
            micro: isMicro,
            rgb
          });
        }

        // Diagonal subtle rose-champagne nebula veil for Fusion Cosmic
        if (id === "fusionCosmic") {
          for (let i = 0; i < 16; i++) {
            const t = i / 15;
            this.nebulaBlobs.push({
              x: -0.05 + t * 1.1 + (rand() - 0.5) * 0.14,
              y: 0.86 - t * 0.72 + (rand() - 0.5) * 0.16,
              rx: 0.16 + rand() * 0.2,
              ry: 0.07 + rand() * 0.09,
              rot: -0.44 + (rand() - 0.5) * 0.25,
              alpha: 0.032 + rand() * 0.045,
              phase: rand() * Math.PI * 2,
              rgb: i % 3 === 0 ? [214, 165, 112] : (i % 2 === 0 ? [176, 78, 122] : [96, 128, 224])
            });
          }
        }
      } else if (id === "galaxy") {
        // Diagonal wine-plum Milky Way nebula puffs
        for (let i = 0; i < 24; i++) {
          const t = i / 23;
          this.nebulaBlobs.push({
            x: -0.08 + t * 1.16 + (rand() - 0.5) * 0.12,
            y: 0.94 - t * 0.88 + (rand() - 0.5) * 0.13,
            rx: 0.16 + rand() * 0.2,
            ry: 0.065 + rand() * 0.095,
            rot: -0.58 + (rand() - 0.5) * 0.22,
            alpha: 0.065 + rand() * 0.08,
            phase: rand() * Math.PI * 2,
            rgb: rand() > 0.45 ? [196, 108, 146] : (rand() > 0.4 ? [246, 198, 214] : [132, 44, 82])
          });
        }

        const count = Math.round(2100 * d);
        for (let i = 0; i < count; i++) {
          const onBand = rand() < 0.74;
          let x, y;
          if (onBand) {
            const t = rand();
            const spread = (rand() + rand() + rand() - 1.5) * 0.22;
            x = t + spread * 0.48;
            y = (0.94 - t * 0.88) + spread * 0.78;
          } else {
            x = rand();
            y = rand();
          }
          const isMicro = rand() < 0.74;
          const isHero = !isMicro && rand() > 0.935;
          const rgb = rand() > 0.5 ? [255, 226, 236] : (rand() > 0.3 ? [232, 174, 198] : [255, 246, 250]);
          this.stars.push({
            x: (x + 2) % 1,
            y: (y + 2) % 1,
            r: isHero ? 1.5 + rand() * 1.3 : (isMicro ? 0.55 + rand() * 0.7 : 0.8 + rand() * 0.9),
            baseAlpha: isHero ? 0.9 : (isMicro ? 0.18 + rand() * 0.58 : 0.3 + rand() * 0.6),
            twinkleSpeed: 0.6 + rand() * 2.2,
            phase: rand() * Math.PI * 2,
            driftX: 0.0042 + rand() * 0.0028,
            driftY: -0.003 - rand() * 0.002,
            hero: isHero,
            micro: isMicro,
            rgb
          });
        }
      } else if (id === "nightsky") {
        // Frosted antique-gold stardust perimeter vignette + diagonal whisper cloud
        for (let i = 0; i < 14; i++) {
          const t = i / 13;
          this.nebulaBlobs.push({
            x: 0.02 + t * 0.96 + (rand() - 0.5) * 0.14,
            y: 0.88 - t * 0.76 + (rand() - 0.5) * 0.16,
            rx: 0.14 + rand() * 0.16,
            ry: 0.06 + rand() * 0.08,
            rot: -0.52 + (rand() - 0.5) * 0.2,
            alpha: 0.032 + rand() * 0.038,
            phase: rand() * Math.PI * 2,
            rgb: [212, 188, 140]
          });
        }

        const count = Math.round(2400 * d);
        for (let i = 0; i < count; i++) {
          const zone = rand();
          let x, y;
          if (zone < 0.48) {
            // Signature frosted perimeter frame (edges!)
            const edge = Math.floor(rand() * 4);
            const depth = Math.pow(rand(), 2.9) * 0.15;
            if (edge === 0) { x = rand(); y = depth; }
            else if (edge === 1) { x = rand(); y = 1 - depth; }
            else if (edge === 2) { x = depth * 0.75; y = rand(); }
            else { x = 1 - depth * 0.75; y = rand(); }
          } else if (zone < 0.8) {
            const t = rand();
            const spread = (rand() + rand() - 1) * 0.24;
            x = t + spread * 0.5;
            y = (0.9 - t * 0.8) + spread * 0.7;
          } else {
            x = rand();
            y = rand();
          }

          const isMicro = rand() < 0.75;
          const isHero = !isMicro && rand() > 0.945;
          const rgb = rand() > 0.45 ? [246, 236, 214] : [224, 198, 146];
          this.stars.push({
            x: Math.max(0, Math.min(1, x)),
            y: Math.max(0, Math.min(1, y)),
            r: isHero ? 1.45 + rand() * 1.2 : (isMicro ? 0.55 + rand() * 0.75 : 0.8 + rand() * 0.9),
            baseAlpha: isHero ? 0.88 : (isMicro ? 0.2 + rand() * 0.65 : 0.32 + rand() * 0.62),
            twinkleSpeed: 0.65 + rand() * 2.2,
            phase: rand() * Math.PI * 2,
            driftX: (rand() - 0.5) * 0.0022,
            driftY: (rand() - 0.5) * 0.0022,
            hero: isHero,
            micro: isMicro,
            rgb
          });
        }
      } else if (id === "stars") {
        // Tinh Tú: Top & bottom dense sapphire bokeh clouds + vertical soft pillars + gently falling stars
        for (let i = 0; i < 9; i++) {
          this.beams.push({
            x: 0.1 + (i / 8) * 0.8 + (rand() - 0.5) * 0.04,
            width: 0.025 + rand() * 0.05,
            alpha: 0.024 + rand() * 0.04,
            phase: rand() * Math.PI * 2,
            freq: 0.22 + rand() * 0.28,
            warm: false
          });
        }
        const count = Math.round(920 * d);
        for (let i = 0; i < count; i++) {
          const z = rand();
          let x = rand();
          let y;
          let falling = false;
          if (z < 0.42) {
            y = Math.pow(rand(), 1.65) * 0.27;
          } else if (z < 0.84) {
            y = 1.0 - Math.pow(rand(), 1.65) * 0.28;
          } else {
            y = rand();
            falling = true;
          }
          const isBokeh = rand() > 0.88;
          const rgb = rand() > 0.55 ? [216, 228, 255] : [164, 190, 255];
          this.stars.push({
            x,
            y,
            r: isBokeh ? 1.8 + rand() * 2.1 : 0.5 + rand() * 1.35,
            baseAlpha: isBokeh ? 0.28 + rand() * 0.34 : 0.25 + rand() * 0.65,
            twinkleSpeed: 0.8 + rand() * 2.2,
            phase: rand() * Math.PI * 2,
            driftX: (rand() - 0.5) * 0.003,
            driftY: falling ? (0.016 + rand() * 0.026) : (0.002 + rand() * 0.004),
            hero: rand() > 0.975,
            bokeh: isBokeh,
            falling,
            rgb
          });
        }
      } else if (id === "fusionRedGold" || id === "fusionIvoryStar") {
        // Floating gilded stardust & bokeh embers overlaid on flowing satin silk
        const count = Math.round(160 * d);
        const isIvory = id === "fusionIvoryStar";
        for (let i = 0; i < count; i++) {
          const isHero = rand() > 0.87;
          const rgb = isIvory
            ? (rand() > 0.45 ? [176, 126, 74] : [152, 86, 102])
            : (rand() > 0.35 ? [252, 224, 154] : [255, 245, 214]);
          this.stars.push({
            x: rand(),
            y: rand(),
            r: isHero ? 1.8 + rand() * 2.0 : 0.7 + rand() * 1.8,
            baseAlpha: isIvory ? (0.18 + rand() * 0.34) : (0.28 + rand() * 0.58),
            twinkleSpeed: 0.9 + rand() * 2.3,
            phase: rand() * Math.PI * 2,
            driftX: (rand() - 0.5) * 0.008,
            driftY: -(0.008 + rand() * 0.018), // gently rising champagne embers
            hero: isHero,
            bokeh: rand() > 0.72,
            rgb
          });
        }
      }
    }

    spawnMeteor(boost = false) {
      const fromRight = Math.random() > 0.25;
      const startX = fromRight ? (0.25 + Math.random() * 0.85) : (-0.05 + Math.random() * 0.75);
      const startY = -0.04 + Math.random() * 0.42;
      const angle = fromRight ? (Math.PI * (0.68 + Math.random() * 0.12)) : (Math.PI * (0.2 + Math.random() * 0.12));
      const speed = (0.42 + Math.random() * 0.38) * (boost ? 1.25 : 1.0);
      const isWarm = this.themeId === "fusionCosmic" || this.themeId === "fusionRedGold" || this.themeId === "nightsky";
      this.meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: 0.1 + Math.random() * 0.14,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.65,
        width: (1.1 + Math.random() * 1.1) * this.dpr,
        rgb: isWarm && Math.random() > 0.45 ? [252, 228, 178] : [224, 238, 255]
      });
    }

    triggerBurst() {
      // Celebratory climax burst: meteors + rising golden/diamond sparkles!
      const isSilk = this.themeId.includes("Silk") || this.themeId === "fusionRedGold" || this.themeId === "fusionIvoryStar";
      const isIvory = this.themeId === "ivorySilk" || this.themeId === "fusionIvoryStar";
      const meteorCount = isSilk ? 6 : 16;
      for (let i = 0; i < meteorCount; i++) {
        setTimeout(() => this.spawnMeteor(true), i * 110);
      }
      const count = 90;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.65;
        const speed = 0.14 + Math.random() * 0.34;
        this.burstParticles.push({
          x: 0.15 + Math.random() * 0.7,
          y: 0.92 + Math.random() * 0.12,
          vx: Math.cos(angle) * speed * 0.45,
          vy: Math.sin(angle) * speed,
          r: (1.2 + Math.random() * 2.4) * this.dpr,
          life: 0,
          maxLife: 2.2 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          rgb: isIvory
            ? (Math.random() > 0.5 ? [178, 128, 72] : [132, 54, 78])
            : (Math.random() > 0.35 ? [255, 232, 176] : [220, 234, 255])
        });
      }
    }

    renderSilk(t, isIvory) {
      const sw = this.silkW;
      const sh = this.silkH;
      const data = this.silkImgData.data;
      const time = t * 0.52;

      // Heightfield helper: smooth layered diagonal satin drapery folds
      const heightAt = (nx, ny) => {
        const u = nx * 2.55 + ny * 2.25;
        const v = nx * 1.15 - ny * 1.85;
        const warp = Math.sin(v * 1.9 + time * 0.65) * 0.48 + Math.cos(nx * 2.4 - time * 0.45) * 0.28;
        const f1 = Math.sin(u * 2.35 + warp + time * 0.95);
        const f2 = Math.sin(u * 4.25 - warp * 1.25 - time * 0.72) * 0.44;
        const f3 = Math.cos(u * 1.45 + v * 1.15 + time * 0.42) * 0.55;
        const f4 = Math.sin((nx * 3.8 + ny * 3.2) + f1 * 0.8 + time * 0.55) * 0.18;
        return f1 + f2 + f3 + f4;
      };

      // Light vector (soft upper-left studio ballroom key + gentle lower-right fill)
      const lx = -0.46, ly = -0.58, lz = 0.67;
      const hx = -0.25, hy = -0.32, hz = 0.91; // half-vector for satin specular sheen

      let ptr = 0;
      const eps = 0.016;
      const glowBoost = 0.82 + this.glow * 0.18;

      for (let py = 0; py < sh; py++) {
        const ny = py / sh;
        for (let px = 0; px < sw; px++) {
          const nx = px / sw;
          const h0 = heightAt(nx, ny);
          const hx1 = heightAt(nx + eps, ny);
          const hy1 = heightAt(nx, ny + eps);

          // Surface normal from slope
          const dx = (hx1 - h0) * 18.0;
          const dy = (hy1 - h0) * 18.0;
          const invLen = 1.0 / Math.sqrt(dx * dx + dy * dy + 1.0);
          const nnx = -dx * invLen;
          const nny = -dy * invLen;
          const nnz = invLen;

          const diff = Math.max(0, nnx * lx + nny * ly + nnz * lz);
          const ndh = Math.max(0, nnx * hx + nny * hy + nnz * hz);
          // Broad velvety sheen + sharp silk ridge sheen
          const sheen = Math.pow(ndh, 5.0) * 0.55 + Math.pow(ndh, 22.0) * 0.52;
          const foldDepth = (h0 * 0.22 + 0.52);

          // Subtle center readability balance
          const cx = nx - 0.5;
          const cy = ny - 0.5;
          const vig = 1.0 - (cx * cx + cy * cy) * (isIvory ? 0.12 : 0.40);

          let lum = (diff * 0.56 + foldDepth * 0.34 + sheen * 0.58) * glowBoost * vig;
          lum = Math.max(0, Math.min(1.25, lum));

          let r, g, b;
          if (isIvory) {
            // Luminous pearl-ivory satin color ramp
            const s = Math.max(0, Math.min(1, 0.62 + lum * 0.36));
            const crest = Math.pow(Math.max(0, lum - 0.52), 1.4) * 0.38;
            r = (210 + s * 42 + crest * 16);
            g = (206 + s * 45 + crest * 16);
            b = (202 + s * 48 + crest * 18);
          } else {
            // Luxury deep crimson-burgundy velvet/satin ramp
            const t1 = Math.min(1, lum);
            const hi = Math.pow(Math.max(0, lum - 0.62), 1.65);
            r = 26 + t1 * 158 + hi * 92;
            g = 2 + Math.pow(t1, 2.2) * 26 + hi * 66;
            b = 6 + Math.pow(t1, 2.3) * 32 + hi * 64;
          }

          data[ptr++] = r > 255 ? 255 : r < 0 ? 0 : r;
          data[ptr++] = g > 255 ? 255 : g < 0 ? 0 : g;
          data[ptr++] = b > 255 ? 255 : b < 0 ? 0 : b;
          data[ptr++] = 255;
        }
      }

      this.silkCtx.putImageData(this.silkImgData, 0, 0);
      const ctx = this.ctx;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(this.silkCanvas, 0, 0, this.w, this.h);
    }

    drawFourPointStar(ctx, x, y, radius, alpha, rgb) {
      ctx.save();
      ctx.translate(x, y);
      const [r, g, b] = rgb;
      const g1 = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 2.8);
      g1.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
      g1.addColorStop(0.35, `rgba(${r},${g},${b},${alpha * 0.35})`);
      g1.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = g1;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Delicate cross flare
      ctx.strokeStyle = `rgba(${r},${g},${b},${alpha * 0.82})`;
      ctx.lineWidth = Math.max(0.7, radius * 0.28);
      ctx.beginPath();
      const arm = radius * 3.2;
      ctx.moveTo(-arm, 0); ctx.lineTo(arm, 0);
      ctx.moveTo(0, -arm); ctx.lineTo(0, arm);
      ctx.stroke();
      ctx.restore();
    }

    step(dt) {
      const ctx = this.ctx;
      const w = this.w;
      const h = this.h;
      const sDt = dt * this.speed;
      this.time += sDt;
      const t = this.time;
      const id = this.themeId;
      const gMul = this.glow;

      // 1. BASE LAYER
      if (id === "redSilk" || id === "fusionRedGold") {
        this.renderSilk(t, false);
      } else if (id === "ivorySilk" || id === "fusionIvoryStar") {
        this.renderSilk(t, true);
      } else if (id === "galaxy") {
        const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
        bg.addColorStop(0, "#290c1a");
        bg.addColorStop(0.65, "#19060f");
        bg.addColorStop(1, "#0d0208");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      } else if (id === "nightsky") {
        const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        bg.addColorStop(0, "#0b0a08");
        bg.addColorStop(0.7, "#050506");
        bg.addColorStop(1, "#090806");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      } else if (id === "stars") {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#081028");
        bg.addColorStop(0.24, "#03050e");
        bg.addColorStop(0.76, "#03050e");
        bg.addColorStop(1, "#0a1432");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      } else {
        // meteor & fusionCosmic
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, id === "fusionCosmic" ? "#060818" : "#040716");
        bg.addColorStop(0.42, "#020309");
        bg.addColorStop(0.78, id === "fusionCosmic" ? "#070918" : "#040819");
        bg.addColorStop(1, id === "fusionCosmic" ? "#0b1128" : "#091230");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }

      // 2. AMBIENT HORIZON / PERIMETER GLOWS
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      if (id === "meteor" || id === "fusionCosmic") {
        // Luminous lower-center horizon starlight pool (exact CineLove Sao Băng signature!)
        const pulse = 0.92 + 0.08 * Math.sin(t * 0.6);
        const lowGlow = ctx.createRadialGradient(w * 0.5, h * 0.88, 0, w * 0.5, h * 0.88, w * 0.5);
        if (id === "fusionCosmic") {
          lowGlow.addColorStop(0, `rgba(226, 218, 255, ${0.38 * gMul * pulse})`);
          lowGlow.addColorStop(0.28, `rgba(126, 152, 236, ${0.24 * gMul * pulse})`);
          lowGlow.addColorStop(0.62, `rgba(148, 86, 120, ${0.09 * gMul})`);
          lowGlow.addColorStop(1, "rgba(0,0,0,0)");
        } else {
          lowGlow.addColorStop(0, `rgba(218, 230, 255, ${0.44 * gMul * pulse})`);
          lowGlow.addColorStop(0.32, `rgba(82, 118, 216, ${0.24 * gMul * pulse})`);
          lowGlow.addColorStop(0.7, `rgba(38, 59, 112, ${0.1 * gMul})`);
          lowGlow.addColorStop(1, "rgba(0,0,0,0)");
        }
        ctx.fillStyle = lowGlow;
        ctx.fillRect(0, 0, w, h);

        // Luminous horizontal star-canopy rim near upper third
        const topGlow = ctx.createLinearGradient(0, 0, 0, h * 0.36);
        topGlow.addColorStop(0, `rgba(104, 136, 224, ${0.14 * gMul})`);
        topGlow.addColorStop(0.72, `rgba(148, 174, 245, ${0.18 * gMul})`);
        topGlow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = topGlow;
        ctx.fillRect(0, 0, w, h * 0.38);
      }

      if (id === "nightsky") {
        // Warm golden center whisper + glowing border edge sheen
        const gC = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.55);
        gC.addColorStop(0, `rgba(120, 100, 62, ${0.11 * gMul})`);
        gC.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gC;
        ctx.fillRect(0, 0, w, h);

        // Edge border light frame
        const borderAlpha = 0.22 * gMul;
        const bw = Math.max(24, Math.min(w, h) * 0.06);
        let g = ctx.createLinearGradient(0, 0, 0, bw);
        g.addColorStop(0, `rgba(246,236,214,${borderAlpha})`); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, bw);
        g = ctx.createLinearGradient(0, h, 0, h - bw);
        g.addColorStop(0, `rgba(246,236,214,${borderAlpha})`); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.fillRect(0, h - bw, w, bw);
        g = ctx.createLinearGradient(0, 0, bw, 0);
        g.addColorStop(0, `rgba(246,236,214,${borderAlpha})`); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, bw, h);
        g = ctx.createLinearGradient(w, 0, w - bw, 0);
        g.addColorStop(0, `rgba(246,236,214,${borderAlpha})`); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.fillRect(w - bw, 0, bw, h);
      }

      if (id === "stars") {
        const tg = ctx.createLinearGradient(0, 0, 0, h * 0.28);
        tg.addColorStop(0, `rgba(110, 148, 255, ${0.22 * gMul})`);
        tg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = tg; ctx.fillRect(0, 0, w, h * 0.28);

        const bg = ctx.createLinearGradient(0, h, 0, h * 0.72);
        bg.addColorStop(0, `rgba(122, 160, 255, ${0.24 * gMul})`);
        bg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = bg; ctx.fillRect(0, h * 0.72, w, h * 0.28);
      }

      // 3. NEBULA CLOUDS (galaxy, fusionCosmic, nightsky)
      for (let i = 0; i < this.nebulaBlobs.length; i++) {
        const b = this.nebulaBlobs[i];
        const drift = Math.sin(t * 0.18 + b.phase) * 0.025;
        const bx = (b.x + drift) * w;
        const by = (b.y - drift * 0.65) * h;
        const rx = b.rx * w;
        const ry = b.ry * h;
        const a = b.alpha * gMul * (0.85 + 0.15 * Math.sin(t * 0.35 + b.phase));
        const [r, g, bl] = b.rgb;

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(b.rot);
        ctx.scale(1, ry / Math.max(1, rx));
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        grad.addColorStop(0, `rgba(${r},${g},${bl},${a})`);
        grad.addColorStop(0.45, `rgba(${r},${g},${bl},${a * 0.42})`);
        grad.addColorStop(1, `rgba(${r},${g},${bl},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. VERTICAL VOLUMETRIC LIGHT CURTAINS (meteor, fusionCosmic, stars)
      for (let i = 0; i < this.beams.length; i++) {
        const b = this.beams[i];
        const sway = Math.sin(t * b.freq + b.phase) * 0.015;
        const cx = (b.x + sway) * w;
        const bw = b.width * w;
        const a = b.alpha * gMul * (0.7 + 0.3 * Math.sin(t * b.freq * 1.4 + b.phase));
        const grad = ctx.createLinearGradient(cx - bw, 0, cx + bw, 0);
        const col = b.warm ? "244, 212, 162" : "152, 184, 255";
        grad.addColorStop(0, `rgba(${col}, 0)`);
        grad.addColorStop(0.5, `rgba(${col}, ${a})`);
        grad.addColorStop(1, `rgba(${col}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(cx - bw, 0, bw * 2, h);
      }

      ctx.restore();

      // 5. STARS / STARDUST / BOKEH PARTICLES
      const isIvoryTheme = id === "fusionIvoryStar";
      ctx.save();
      ctx.globalCompositeOperation = isIvoryTheme ? "source-over" : "lighter";

      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        s.x += s.driftX * sDt;
        s.y += s.driftY * sDt;
        if (s.x < -0.02) s.x += 1.04;
        if (s.x > 1.02) s.x -= 1.04;
        if (s.y < -0.02) s.y += 1.04;
        if (s.y > 1.02) s.y -= 1.04;

        const tw = 0.45 + 0.55 * Math.sin(t * s.twinkleSpeed + s.phase);
        const alpha = Math.min(1, s.baseAlpha * tw * (0.75 + 0.25 * gMul));
        const px = s.x * w;
        const py = s.y * h;
        const rad = s.r * this.dpr;
        const [r, g, b] = s.rgb;

        if (s.hero) {
          this.drawFourPointStar(ctx, px, py, rad, alpha, s.rgb);
        } else if (s.micro) {
          ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
          const sz = Math.max(1, rad * 1.35);
          ctx.fillRect(px, py, sz, sz);
        } else if (s.bokeh) {
          const grd = ctx.createRadialGradient(px, py, 0, px, py, rad * 2.1);
          grd.addColorStop(0, `rgba(${r},${g},${b},${alpha * 0.9})`);
          grd.addColorStop(0.5, `rgba(${r},${g},${b},${alpha * 0.3})`);
          grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.arc(px, py, rad * 2.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 6. SHOOTING METEORS (meteor, fusionCosmic, plus climax bursts on any theme)
      if (id === "meteor" || id === "fusionCosmic") {
        this.nextMeteorIn -= sDt;
        if (this.nextMeteorIn <= 0) {
          this.spawnMeteor(false);
          this.nextMeteorIn = (id === "meteor" ? 1.15 : 1.55) + Math.random() * 1.9;
        }
      }

      for (let i = this.meteors.length - 1; i >= 0; i--) {
        const m = this.meteors[i];
        m.life += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.life >= m.maxLife) {
          this.meteors.splice(i, 1);
          continue;
        }
        const prog = m.life / m.maxLife;
        const fade = prog < 0.2 ? prog / 0.2 : Math.pow(1 - (prog - 0.2) / 0.8, 1.4);
        const hx = m.x * w;
        const hy = m.y * h;
        const speedMag = Math.hypot(m.vx, m.vy) || 1;
        const tx = hx - (m.vx / speedMag) * m.len * w;
        const ty = hy - (m.vy / speedMag) * m.len * w;
        const [r, g, b] = m.rgb;

        const grad = ctx.createLinearGradient(hx, hy, tx, ty);
        grad.addColorStop(0, `rgba(255,255,255,${fade * 0.95})`);
        grad.addColorStop(0.2, `rgba(${r},${g},${b},${fade * 0.72})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = m.width;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        // Bright meteor pinpoint head
        this.drawFourPointStar(ctx, hx, hy, 1.8 * this.dpr, fade * 0.9, [255, 255, 255]);
      }

      // 7. CLIMAX BURST RISING SPARKLES
      for (let i = this.burstParticles.length - 1; i >= 0; i--) {
        const p = this.burstParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.burstParticles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy *= Math.pow(0.96, dt * 60);
        p.x += Math.sin(t * 4 + p.phase) * 0.0007;

        const prog = p.life / p.maxLife;
        const fade = prog < 0.15 ? prog / 0.15 : Math.pow(1 - (prog - 0.15) / 0.85, 1.3);
        const tw = 0.55 + 0.45 * Math.sin(t * 9 + p.phase);
        this.drawFourPointStar(ctx, p.x * w, p.y * h, p.r * 0.72, fade * tw, p.rgb);
      }

      ctx.restore();
    }
  }

  global.LED_THEMES = THEMES;
  global.LED_THEME_ORDER = [
    "fusionCosmic",
    "fusionRedGold",
    "fusionIvoryStar",
    "meteor",
    "galaxy",
    "nightsky",
    "stars",
    "redSilk",
    "ivorySilk"
  ];
  global.LedCanvasEngine = LedCanvasEngine;
})(window);
