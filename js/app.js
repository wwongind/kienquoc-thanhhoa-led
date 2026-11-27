/**
 * Wedding LED Stage Controller
 * Manages multi-scene transitions, 3-screen stage simulation, live studio editing,
 * keyboard director triggers, URL-hash config sharing, and 1-click standalone HTML export.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "wedding_led_stage_config_v2";
  const SCENE_LABELS = {
    couple: "Tên đôi",
    date: "Ngày cưới",
    families: "Gia đình",
    message: "Lời nhắn"
  };
  const LAYOUT_MODES = [
    { id: "fullscreen", label: "Toàn màn" },
    { id: "stage-3", label: "3 màn sân khấu" },
    { id: "ratio-16-9", label: "Màn 16:9" },
    { id: "ratio-4-3", label: "Màn 4:3" },
    { id: "ratio-9-16", label: "Cột 9:16" }
  ];

  const DEFAULT_CONFIG = {
    theme: "fusionCosmic",
    stageMode: "fullscreen",
    nameLayout: "auto", // auto | inline | stacked
    ceremonyTitle: "LỄ THÀNH HÔN",
    groomName: "Kiến Quốc",
    brideName: "Thanh Hoa",
    monogram: "QH",
    monogramStyle: "auto", // auto | script | serif | none
    solarDate: "2026-11-29",
    ceremonyTime: "11:00",
    lunarDateText: "Tức ngày 21 tháng 10 năm Bính Ngọ",
    lunarAuto: true,
    tagline: "Từ khoảnh khắc này, mình có nhau.",
    groomFather: "Ông Nguyễn Văn ...",
    groomMother: "Bà Trần Thị ...",
    brideFather: "Ông Lê Văn ...",
    brideMother: "Bà Phạm Thị ...",
    venue: "",
    autoCycle: true,
    showDateScene: true,
    showFamiliesScene: true,
    showMessageScene: true,
    sceneDuration: 6,
    density: 100,
    speed: 100,
    glow: 100,
    safeMargin: 6,
    photoBgEnabled: false,
    photoBgUrl: "",
    photoOpacity: 22
  };

  let config = loadInitialConfig();
  let activeSceneIdx = 0;
  let sceneTimer = 0;
  let idleTimeout = null;
  let toastTimeout = null;
  let engines = [];
  let lastFrameTime = performance.now();

  // ---- Config Loading (Embedded Preset > URL Hash > LocalStorage > Defaults) ----
  function loadInitialConfig() {
    let base = Object.assign({}, DEFAULT_CONFIG);
    if (window.__EMBEDDED_LED_CONFIG__) {
      base = Object.assign(base, window.__EMBEDDED_LED_CONFIG__);
    } else {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) base = Object.assign(base, JSON.parse(saved));
      } catch (_) {}
    }

    // URL hash override (#c=base64json) or query (?theme=...&mode=...)
    try {
      const hash = window.location.hash || "";
      if (hash.startsWith("#c=")) {
        const decoded = decodeURIComponent(escape(atob(hash.slice(3))));
        base = Object.assign(base, JSON.parse(decoded));
      }
      const params = new URLSearchParams(window.location.search);
      if (params.get("theme") && window.LED_THEMES[params.get("theme")]) {
        base.theme = params.get("theme");
      }
      if (params.get("mode")) {
        base.stageMode = params.get("mode");
      }
      if (params.get("scene")) {
        const s = params.get("scene");
        if (s === "date") base.showDateScene = true;
        if (s === "families") base.showFamiliesScene = true;
        if (s === "message") base.showMessageScene = true;
      }
      if (params.get("pause") === "1") {
        base.autoCycle = false;
      }
    } catch (_) {}

    return base;
  }

  function saveConfig() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch (_) {}
  }

  // ---- HTML Escaping ----
  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---- Date Formatting Helpers ----
  function parseSolarDate(isoStr) {
    const parts = (isoStr || "2026-11-29").split("-").map(Number);
    const yy = parts[0] || 2026;
    const mm = parts[1] || 11;
    const dd = parts[2] || 29;
    const lunar = window.VnLunar ? window.VnLunar.convertSolar2Lunar(dd, mm, yy, 7) : null;
    return {
      dd,
      mm,
      yy,
      ddStr: String(dd).padStart(2, "0"),
      mmStr: String(mm).padStart(2, "0"),
      dotted: `${String(dd).padStart(2, "0")} . ${String(mm).padStart(2, "0")} . ${yy}`,
      weekday: lunar ? lunar.weekday : "Chủ Nhật",
      lunarFormatted: lunar ? lunar.formatted : "Tức ngày 21 tháng 10 năm Bính Ngọ"
    };
  }

  // ---- Interlocked Luxury SVG Monogram ----
  function buildMonogramSVG(letters, style) {
    const clean = (letters || "QH").trim().toUpperCase().slice(0, 3);
    if (!clean || style === "none") return "";
    const first = esc(clean[0] || "Q");
    const second = esc(clean[1] || "");

    if (style === "serif") {
      // Classical serif interlocked monogram (inspired by CineLove Trời Sao)
      return `
        <div class="monogram-wrap">
          <svg class="monogram-svg" viewBox="0 0 180 120" aria-hidden="true">
            <path d="M90 8 L104 22 L90 36 L76 22 Z" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="1"/>
            <line x1="28" y1="104" x2="152" y2="104" stroke="currentColor" stroke-opacity="0.28" stroke-width="0.9"/>
            <circle cx="90" cy="104" r="2.2" fill="currentColor" fill-opacity="0.65"/>
            <text x="${second ? 73 : 90}" y="82" text-anchor="middle" fill="currentColor"
                  font-family="Cormorant Garamond, Georgia, serif" font-size="68" font-weight="400" letter-spacing="0">${first}</text>
            ${second ? `<text x="108" y="88" text-anchor="middle" fill="currentColor" fill-opacity="0.92"
                  font-family="Cormorant Garamond, Georgia, serif" font-size="68" font-weight="300" font-style="italic">${second}</text>` : ""}
          </svg>
        </div>
      `;
    }

    // Flowing calligraphic intertwined script monogram (inspired by CineLove Sao Băng)
    return `
      <div class="monogram-wrap">
        <svg class="monogram-svg" viewBox="0 0 210 132" aria-hidden="true">
          <path d="M36 96 C 68 78, 142 54, 174 36" fill="none" stroke="currentColor" stroke-opacity="0.24" stroke-width="0.9"/>
          <text x="${second ? 78 : 105}" y="78" text-anchor="middle" fill="currentColor"
                font-family="Great Vibes, Kunstler Script, Vivaldi, Palatino Linotype, Georgia, serif" font-style="italic" font-size="82" font-weight="300">${first}</text>
          ${second ? `<text x="122" y="106" text-anchor="middle" fill="currentColor" fill-opacity="0.95"
                font-family="Great Vibes, Kunstler Script, Vivaldi, Palatino Linotype, Georgia, serif" font-style="italic" font-size="82" font-weight="300">${second}</text>` : ""}
        </svg>
      </div>
    `;
  }

  function resolveMonogramStyle() {
    if (config.monogramStyle !== "auto") return config.monogramStyle;
    const th = window.LED_THEMES[config.theme] || window.LED_THEMES.fusionCosmic;
    return th.defaultMonogram || "script";
  }

  function resolveNameLayout() {
    if (config.nameLayout !== "auto") return config.nameLayout;
    const th = window.LED_THEMES[config.theme] || window.LED_THEMES.fusionCosmic;
    return th.defaultNameLayout || "inline";
  }

  // ---- Render DOM Scenes ----
  function renderScenesHTML() {
    const dt = parseSolarDate(config.solarDate);
    const monoStyle = resolveMonogramStyle();
    const monogramHtml = buildMonogramSVG(config.monogram, monoStyle);
    const nameLayout = resolveNameLayout();
    const lunarText = config.lunarAuto ? dt.lunarFormatted : config.lunarDateText;
    const showHairlines = ["fusionCosmic", "galaxy", "nightsky", "stars", "fusionRedGold"].includes(config.theme);

    const ceremonyHtml = `
      <div class="ceremony-row">
        ${showHairlines ? '<span class="ceremony-hairline"></span>' : ""}
        <div class="ceremony-title">${esc(config.ceremonyTitle)}</div>
        ${showHairlines ? '<span class="ceremony-hairline"></span>' : ""}
      </div>
    `;

    const coupleNamesHtml = `
      <h1 class="couple-names layout-${nameLayout}">
        <span>${esc(config.groomName)}</span>
        <span class="amp">&amp;</span>
        <span>${esc(config.brideName)}</span>
      </h1>
    `;

    const coupleSceneHtml = `
      ${monogramHtml}
      ${ceremonyHtml}
      ${coupleNamesHtml}
      <div class="date-line">${esc(dt.dotted)}</div>
      ${(!config.showMessageScene && config.tagline) ? `<p class="tagline">${esc(config.tagline)}</p>` : ""}
    `;

    const dateSceneHtml = `
      ${monogramHtml}
      <div class="calendar-weekday">
        <span class="ceremony-hairline"></span>
        <span>${esc(dt.weekday)}</span>
        <span class="ceremony-hairline"></span>
      </div>
      <div class="calendar-grid">
        <div class="calendar-side">Tháng ${esc(dt.mmStr)}</div>
        <div class="calendar-day">${esc(dt.ddStr)}</div>
        <div class="calendar-side">Năm ${esc(dt.yy)}</div>
      </div>
      <div class="calendar-lunar">${esc(lunarText)}</div>
      ${config.ceremonyTime ? `<div class="calendar-time">${esc(config.ceremonyTime)}</div>` : ""}
    `;

    const familiesSceneHtml = `
      ${monogramHtml}
      <div class="families-grid">
        <div class="family-col">
          <div class="family-label">Nhà Trai</div>
          <div class="family-parent">${esc(config.groomFather)}</div>
          <div class="family-parent">${esc(config.groomMother)}</div>
        </div>
        <div class="family-col">
          <div class="family-label">Nhà Gái</div>
          <div class="family-parent">${esc(config.brideFather)}</div>
          <div class="family-parent">${esc(config.brideMother)}</div>
        </div>
      </div>
      ${config.venue ? `<div class="families-venue">${esc(config.venue)}</div>` : ""}
    `;

    const heartPath = `<svg class="message-heart-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.2 10.6 20C5.4 15.3 2 12.2 2 8.4 2 5.4 4.4 3 7.4 3c1.7 0 3.4.8 4.6 2.1C13.2 3.8 14.9 3 16.6 3 19.6 3 22 5.4 22 8.4c0 3.8-3.4 6.9-8.6 11.6L12 21.2Z" fill="currentColor"/></svg>`;
    const messageSceneHtml = `
      ${monogramHtml}
      <p class="message-quote">${esc(config.tagline || "Từ khoảnh khắc này, mình có nhau.")}</p>
      <div class="message-hearts" aria-hidden="true">${heartPath}${heartPath}${heartPath}</div>
    `;

    // Main screen scenes
    const mainCouple = document.querySelector('#mainLedScreen [data-scene="couple"]');
    const mainDate = document.querySelector('#mainLedScreen [data-scene="date"]');
    const mainFamilies = document.querySelector('#mainLedScreen [data-scene="families"]');
    const mainMessage = document.querySelector('#mainLedScreen [data-scene="message"]');
    if (mainCouple) mainCouple.innerHTML = coupleSceneHtml;
    if (mainDate) mainDate.innerHTML = dateSceneHtml;
    if (mainFamilies) mainFamilies.innerHTML = familiesSceneHtml;
    if (mainMessage) mainMessage.innerHTML = messageSceneHtml;

    // Flanking 9:16 side columns (for 3-screen stage simulator!)
    const leftCol = document.querySelector('.led-column-left [data-col-content="couple"]');
    const rightCol = document.querySelector('.led-column-right [data-col-content="date"]');
    if (leftCol) {
      leftCol.innerHTML = `
        ${monogramHtml}
        <div class="ceremony-row"><div class="ceremony-title">${esc(config.ceremonyTitle)}</div></div>
        <div class="couple-names layout-stacked">
          <span>${esc(config.groomName)}</span>
          <span class="amp">&amp;</span>
          <span>${esc(config.brideName)}</span>
        </div>
        <div class="date-line">${esc(dt.dotted)}</div>
      `;
    }
    if (rightCol) {
      rightCol.innerHTML = dateSceneHtml;
    }

    // Update page title
    document.title = `Màn Hình LED — ${config.groomName} & ${config.brideName}`;
  }

  // ---- Active Scene Cycle Management ----
  let sceneSwapTimer = null;

  function getEnabledScenes() {
    const list = ["couple"];
    if (config.showDateScene) list.push("date");
    if (config.showFamiliesScene) list.push("families");
    if (config.showMessageScene) list.push("message");
    return list;
  }

  function updateSceneBadge(enabled) {
    const badge = document.getElementById("hudSceneBadge");
    if (!badge) return;
    const key = enabled[activeSceneIdx] || "couple";
    badge.textContent = `${activeSceneIdx + 1}/${enabled.length} · ${SCENE_LABELS[key] || ""}`;
  }

  function showSceneByIndex(idx, instant = false) {
    const enabled = getEnabledScenes();
    activeSceneIdx = ((idx % enabled.length) + enabled.length) % enabled.length;
    const targetName = enabled[activeSceneIdx];
    const allScenes = Array.from(document.querySelectorAll("#mainLedScreen .led-scene"));
    const currentActive = allScenes.find((el) => el.classList.contains("is-active"));

    clearTimeout(sceneSwapTimer);
    sceneTimer = 0;
    updateSceneBadge(enabled);

    if (instant || !currentActive || currentActive.dataset.scene === targetName) {
      allScenes.forEach((el) => {
        el.classList.remove("is-leaving");
        el.classList.toggle("is-active", el.dataset.scene === targetName);
      });
      return;
    }

    // Sequential cinematic blur-out -> brief breath -> blur-in (matching CineLove's wt-meteor-scene!)
    currentActive.classList.remove("is-active");
    currentActive.classList.add("is-leaving");
    sceneSwapTimer = setTimeout(() => {
      allScenes.forEach((el) => {
        el.classList.remove("is-leaving");
        el.classList.toggle("is-active", el.dataset.scene === targetName);
      });
    }, 520);
  }

  function nextScene() {
    showSceneByIndex(activeSceneIdx + 1);
  }

  function prevScene() {
    showSceneByIndex(activeSceneIdx - 1);
  }

  // ---- Apply Theme & Visual Config ----
  function applyVisualState() {
    const th = window.LED_THEMES[config.theme] || window.LED_THEMES.fusionCosmic;
    document.body.dataset.theme = th.id;
    document.body.dataset.ink = th.ink;

    // Stage mode classes
    LAYOUT_MODES.forEach((m) => document.body.classList.remove("mode-" + m.id));
    document.body.classList.add("mode-" + config.stageMode);

    // Safe margin & photo backdrop
    document.documentElement.style.setProperty("--safe-pad", `${config.safeMargin}%`);
    document.documentElement.style.setProperty("--photo-opacity", String(config.photoOpacity / 100));
    document.body.classList.toggle("has-photo-bg", Boolean(config.photoBgEnabled && config.photoBgUrl));

    document.querySelectorAll(".led-photo-layer").forEach((el) => {
      el.style.backgroundImage = config.photoBgEnabled && config.photoBgUrl ? `url("${config.photoBgUrl}")` : "none";
    });

    // Update canvas engines
    engines.forEach((eng) => {
      eng.setTheme(th.id);
      eng.setParams({
        density: config.density / 100,
        speed: config.speed / 100,
        glow: config.glow / 100
      });
    });

    // Trigger resize after CSS layout change
    requestAnimationFrame(() => engines.forEach((e) => e.resize()));
    setTimeout(() => engines.forEach((e) => e.resize()), 460);

    // Update HUD active indicators
    document.querySelectorAll(".theme-pill, .theme-card").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.theme === th.id);
    });
    document.querySelectorAll("#layoutPills .layout-pill").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.layout === config.stageMode);
    });
    document.querySelectorAll("#nameLayoutPills .layout-pill").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.namelayout === config.nameLayout);
    });

    const curLayout = LAYOUT_MODES.find((m) => m.id === config.stageMode) || LAYOUT_MODES[0];
    const lbl = document.getElementById("stageModeLabel");
    if (lbl) lbl.textContent = curLayout.label;

    const iconPause = document.getElementById("iconPause");
    const iconPlay = document.getElementById("iconPlay");
    if (iconPause && iconPlay) {
      iconPause.style.display = config.autoCycle ? "block" : "none";
      iconPlay.style.display = config.autoCycle ? "none" : "block";
    }

    renderScenesHTML();
    showSceneByIndex(activeSceneIdx, true);
  }

  // ---- Toast Helper ----
  function showToast(msg) {
    const el = document.getElementById("stageToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.classList.remove("is-visible"), 2400);
  }

  // ---- HUD Auto-Hide ----
  function wakeHud() {
    document.body.classList.remove("hud-idle");
    clearTimeout(idleTimeout);
    if (!document.body.classList.contains("drawer-open")) {
      idleTimeout = setTimeout(() => {
        document.body.classList.add("hud-idle");
      }, 2800);
    }
  }

  // ---- Build Theme Selectors (HUD + Drawer) ----
  function buildThemeUI() {
    const hudContainer = document.getElementById("hudThemePills");
    const fusionGrid = document.getElementById("fusionThemeGrid");
    const classicGrid = document.getElementById("classicThemeGrid");

    window.LED_THEME_ORDER.forEach((id, index) => {
      const th = window.LED_THEMES[id];

      // Floating HUD pill
      const pill = document.createElement("button");
      pill.className = "theme-pill";
      pill.dataset.theme = id;
      pill.title = `${th.name} (Phím ${index + 1})`;
      pill.innerHTML = `<span class="theme-dot" style="background:${th.dot}"></span><span>${esc(th.shortName)}</span>`;
      pill.addEventListener("click", () => selectTheme(id, true));
      hudContainer.appendChild(pill);

      // Drawer rich card
      const card = document.createElement("button");
      card.className = "theme-card";
      card.dataset.theme = id;
      card.innerHTML = `
        <div class="theme-swatch" style="background:${th.swatch}"></div>
        ${th.badge ? `<span class="theme-badge">${th.badge}</span>` : ""}
        <div class="theme-card-name">${index + 1}. ${esc(th.name)}</div>
        <div class="theme-card-desc">${esc(th.desc)}</div>
      `;
      card.addEventListener("click", () => selectTheme(id, true));
      if (th.category === "fusion") fusionGrid.appendChild(card);
      else classicGrid.appendChild(card);
    });
  }

  function selectTheme(id, announce = false) {
    if (!window.LED_THEMES[id]) return;
    config.theme = id;
    saveConfig();
    applyVisualState();
    if (announce) showToast(`Mẫu LED: ${window.LED_THEMES[id].name}`);
  }

  function cycleStageMode() {
    const idx = LAYOUT_MODES.findIndex((m) => m.id === config.stageMode);
    const next = LAYOUT_MODES[(idx + 1) % LAYOUT_MODES.length];
    config.stageMode = next.id;
    saveConfig();
    applyVisualState();
    showToast(`Bố cục: ${next.label}`);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function toggleDrawer(force) {
    const open = typeof force === "boolean" ? force : !document.body.classList.contains("drawer-open");
    document.body.classList.toggle("drawer-open", open);
    const drawer = document.getElementById("studioDrawer");
    if (drawer) drawer.setAttribute("aria-hidden", String(!open));
    wakeHud();
  }

  // ---- Shareable URL & Standalone Single-File HTML Export ----
  function copyShareableUrl() {
    try {
      const copyCfg = Object.assign({}, config);
      if (copyCfg.photoBgUrl && copyCfg.photoBgUrl.startsWith("data:")) {
        copyCfg.photoBgUrl = ""; // avoid gigantic URL for base64 uploads
      }
      const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(copyCfg))));
      const url = `${window.location.href.split("#")[0]}#c=${b64}`;
      navigator.clipboard?.writeText(url);
      window.location.hash = "c=" + b64;
      showToast("Đã sao chép Link trình chiếu chứa cấu hình!");
    } catch (e) {
      showToast("Không thể sao chép tự động — hãy copy URL trên thanh địa chỉ.");
    }
  }

  async function exportStandaloneHtml() {
    try {
      let cssText = "";
      let lunarText = "";
      let enginesText = "";
      let appText = "";

      // If already running as standalone, grab inline tags; otherwise fetch local sibling assets
      const styleTag = document.querySelector("style[data-inline-stage]");
      if (styleTag) {
        cssText = styleTag.textContent;
        lunarText = document.querySelector("script[data-inline-lunar]")?.textContent || "";
        enginesText = document.querySelector("script[data-inline-engines]")?.textContent || "";
        appText = document.querySelector("script[data-inline-app]")?.textContent || "";
      } else {
        const [c, l, e, a] = await Promise.all([
          fetch("css/stage.css").then((r) => r.text()),
          fetch("js/lunar.js").then((r) => r.text()),
          fetch("js/engines.js").then((r) => r.text()),
          fetch("js/app.js").then((r) => r.text())
        ]);
        cssText = c;
        lunarText = l;
        enginesText = e;
        appText = a;
      }

      const bodyClone = document.body.cloneNode(true);
      bodyClone.classList.remove("drawer-open", "hud-idle");
      bodyClone.querySelectorAll("script").forEach((s) => s.remove());

      const safeConfigJson = JSON.stringify(config).replace(/</g, "\\u003c");
      const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Màn Hình LED — ${esc(config.groomName)} &amp; ${esc(config.brideName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Great+Vibes&display=swap" rel="stylesheet" />
  <style data-inline-stage>${cssText}</style>
</head>
<body class="mode-${esc(config.stageMode)}" data-theme="${esc(config.theme)}" data-ink="${esc((window.LED_THEMES[config.theme] || {}).ink || "light")}">
${bodyClone.innerHTML}
<script>window.__EMBEDDED_LED_CONFIG__ = ${safeConfigJson};<\/script>
<script data-inline-lunar>${lunarText}<\/script>
<script data-inline-engines>${enginesText}<\/script>
<script data-inline-app>${appText}<\/script>
</body>
</html>`;

      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const a = document.createElement("a");
      const slug = `${config.groomName}_${config.brideName}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_");
      a.href = URL.createObjectURL(blob);
      a.download = `ManHinhLED_${slug || "Wedding"}.html`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      showToast("Đã tải file HTML trình chiếu độc lập!");
    } catch (err) {
      // Fallback when opened directly via file:// where fetch() is blocked by browser CORS
      showToast("Hãy dùng file Standalone đã đóng gói sẵn trong thư mục LED_Stage!");
    }
  }

  // ---- Bind Studio Form Controls ----
  function syncFormFromConfig() {
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = Boolean(v); };

    const dt = parseSolarDate(config.solarDate);
    if (config.lunarAuto) config.lunarDateText = dt.lunarFormatted;

    setVal("inpCeremony", config.ceremonyTitle);
    setVal("inpGroom", config.groomName);
    setVal("inpBride", config.brideName);
    setVal("inpMonogram", config.monogram);
    setVal("selMonogramStyle", config.monogramStyle);
    setVal("inpDate", config.solarDate);
    setVal("inpTime", config.ceremonyTime);
    setVal("inpLunar", config.lunarDateText);
    setVal("inpTagline", config.tagline);
    setVal("inpGroomFather", config.groomFather);
    setVal("inpGroomMother", config.groomMother);
    setVal("inpBrideFather", config.brideFather);
    setVal("inpBrideMother", config.brideMother);
    setVal("inpVenue", config.venue);

    setChk("chkAutoCycle", config.autoCycle);
    setChk("chkShowDate", config.showDateScene);
    setChk("chkShowFamilies", config.showFamiliesScene);
    setChk("chkShowMessage", config.showMessageScene);
    setChk("chkPhotoBg", config.photoBgEnabled);

    setVal("rngSceneDur", config.sceneDuration);
    setVal("rngDensity", config.density);
    setVal("rngSpeed", config.speed);
    setVal("rngGlow", config.glow);
    setVal("rngSafe", config.safeMargin);
    setVal("rngPhotoOpacity", config.photoOpacity);

    document.getElementById("valSceneDur").textContent = `${config.sceneDuration}s`;
    document.getElementById("valDensity").textContent = `${config.density}%`;
    document.getElementById("valSpeed").textContent = `${config.speed}%`;
    document.getElementById("valGlow").textContent = `${config.glow}%`;
    document.getElementById("valSafe").textContent = `${config.safeMargin}%`;
    document.getElementById("valPhotoOpacity").textContent = `${config.photoOpacity}%`;
  }

  function bindControls() {
    // Tabs
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.tab;
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.tab === tab));
        document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("is-active", p.dataset.panel === tab));
      });
    });

    // Layout & Name Layout pills
    document.querySelectorAll("#layoutPills .layout-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        config.stageMode = btn.dataset.layout;
        saveConfig();
        applyVisualState();
      });
    });
    document.querySelectorAll("#nameLayoutPills .layout-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        config.nameLayout = btn.dataset.namelayout;
        saveConfig();
        applyVisualState();
      });
    });

    // Text inputs
    const bindText = (id, key, onChange) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => {
        config[key] = el.value;
        if (onChange) onChange(el.value);
        saveConfig();
        renderScenesHTML();
      });
    };

    bindText("inpCeremony", "ceremonyTitle");
    bindText("inpGroom", "groomName");
    bindText("inpBride", "brideName");
    bindText("inpMonogram", "monogram");
    bindText("inpTime", "ceremonyTime");
    bindText("inpTagline", "tagline");
    bindText("inpGroomFather", "groomFather");
    bindText("inpGroomMother", "groomMother");
    bindText("inpBrideFather", "brideFather");
    bindText("inpBrideMother", "brideMother");
    bindText("inpVenue", "venue");

    document.getElementById("selMonogramStyle")?.addEventListener("change", (e) => {
      config.monogramStyle = e.target.value;
      saveConfig();
      renderScenesHTML();
    });

    document.getElementById("inpDate")?.addEventListener("change", (e) => {
      config.solarDate = e.target.value;
      config.lunarAuto = true;
      const dt = parseSolarDate(config.solarDate);
      config.lunarDateText = dt.lunarFormatted;
      document.getElementById("inpLunar").value = config.lunarDateText;
      saveConfig();
      renderScenesHTML();
    });

    document.getElementById("inpLunar")?.addEventListener("input", (e) => {
      config.lunarAuto = false;
      config.lunarDateText = e.target.value;
      saveConfig();
      renderScenesHTML();
    });

    // Checkboxes
    const bindChk = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", () => {
        config[key] = el.checked;
        saveConfig();
        applyVisualState();
      });
    };
    bindChk("chkAutoCycle", "autoCycle");
    bindChk("chkShowDate", "showDateScene");
    bindChk("chkShowFamilies", "showFamiliesScene");
    bindChk("chkShowMessage", "showMessageScene");
    bindChk("chkPhotoBg", "photoBgEnabled");

    // Sliders
    const bindSlider = (id, key, labelId, suffix) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => {
        config[key] = Number(el.value);
        document.getElementById(labelId).textContent = `${config[key]}${suffix}`;
        saveConfig();
        applyVisualState();
      });
    };
    bindSlider("rngSceneDur", "sceneDuration", "valSceneDur", "s");
    bindSlider("rngDensity", "density", "valDensity", "%");
    bindSlider("rngSpeed", "speed", "valSpeed", "%");
    bindSlider("rngGlow", "glow", "valGlow", "%");
    bindSlider("rngSafe", "safeMargin", "valSafe", "%");
    bindSlider("rngPhotoOpacity", "photoOpacity", "valPhotoOpacity", "%");

    // Show local workspace photo presets only when opened directly from local disk
    const localPresets = document.getElementById("localPhotoPresets");
    if (localPresets && window.location.protocol === "file:") {
      localPresets.style.display = "grid";
    }

    // Photo presets & custom upload
    document.querySelectorAll(".photo-presets .mini-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        config.photoBgUrl = btn.dataset.photo;
        config.photoBgEnabled = true;
        document.getElementById("chkPhotoBg").checked = true;
        saveConfig();
        applyVisualState();
      });
    });
    document.getElementById("inpCustomPhoto")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        config.photoBgUrl = reader.result;
        config.photoBgEnabled = true;
        document.getElementById("chkPhotoBg").checked = true;
        saveConfig();
        applyVisualState();
        showToast("Đã áp dụng ảnh cưới làm nền mờ!");
      };
      reader.readAsDataURL(file);
    });

    // HUD buttons
    document.getElementById("btnPrevScene")?.addEventListener("click", prevScene);
    document.getElementById("btnNextScene")?.addEventListener("click", nextScene);
    document.getElementById("btnPlayPause")?.addEventListener("click", () => {
      config.autoCycle = !config.autoCycle;
      document.getElementById("chkAutoCycle").checked = config.autoCycle;
      saveConfig();
      applyVisualState();
      showToast(config.autoCycle ? "Tiếp tục chuyển cảnh tự động" : "Đã khóa ở cảnh hiện tại");
    });
    document.getElementById("btnBurst")?.addEventListener("click", triggerClimaxBurst);
    document.getElementById("btnStageMode")?.addEventListener("click", cycleStageMode);
    document.getElementById("btnFullscreen")?.addEventListener("click", toggleFullscreen);
    document.getElementById("btnOpenStudio")?.addEventListener("click", () => toggleDrawer(true));
    document.getElementById("btnCloseStudio")?.addEventListener("click", () => toggleDrawer(false));

    // Export tab buttons
    document.getElementById("btnEnterPresent")?.addEventListener("click", () => {
      config.stageMode = "fullscreen";
      saveConfig();
      applyVisualState();
      toggleDrawer(false);
      toggleFullscreen();
      showToast("Chế độ trình chiếu LED toàn màn hình — Nhấn Esc để thoát");
    });
    document.getElementById("btnCopyShareUrl")?.addEventListener("click", copyShareableUrl);
    document.getElementById("btnExportHtml")?.addEventListener("click", exportStandaloneHtml);

    // Keyboard shortcuts
    window.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        if (e.key === "Escape") toggleDrawer(false);
        return;
      }

      if (e.key >= "1" && e.key <= "9") {
        const idx = Number(e.key) - 1;
        const tid = window.LED_THEME_ORDER[idx];
        if (tid) selectTheme(tid, true);
      } else if (e.code === "Space") {
        e.preventDefault();
        config.autoCycle = !config.autoCycle;
        document.getElementById("chkAutoCycle").checked = config.autoCycle;
        saveConfig();
        applyVisualState();
        showToast(config.autoCycle ? "Tiếp tục chuyển cảnh tự động" : "Đã khóa ở cảnh hiện tại");
      } else if (e.key === "ArrowRight") {
        nextScene();
      } else if (e.key === "ArrowLeft") {
        prevScene();
      } else if (e.key === "b" || e.key === "B") {
        triggerClimaxBurst();
      } else if (e.key === "m" || e.key === "M") {
        cycleStageMode();
      } else if (e.key === "f" || e.key === "F") {
        toggleFullscreen();
      } else if (e.key === "e" || e.key === "E") {
        toggleDrawer();
      } else if (e.key === "Escape") {
        toggleDrawer(false);
      }
    });

    // Wake HUD on pointer movement
    ["mousemove", "mousedown", "touchstart"].forEach((evt) => {
      window.addEventListener(evt, wakeHud, { passive: true });
    });

    window.addEventListener("resize", () => {
      engines.forEach((eng) => eng.resize());
    });
  }

  function triggerClimaxBurst() {
    engines.forEach((eng) => eng.triggerBurst());
    showToast("✨ Hiệu ứng cao trào!");
  }

  // ---- Main Animation Loop ----
  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    // Only animate visible canvases for peak GPU/CPU efficiency
    for (let i = 0; i < engines.length; i++) {
      const eng = engines[i];
      if (eng.canvas.offsetWidth > 0 && eng.canvas.offsetHeight > 0) {
        eng.step(dt);
      }
    }

    // Scene auto-cycle
    if (config.autoCycle) {
      const enabled = getEnabledScenes();
      if (enabled.length > 1) {
        sceneTimer += dt;
        if (sceneTimer >= config.sceneDuration) {
          nextScene();
        }
      }
    }

    requestAnimationFrame(tick);
  }

  // ---- Init ----
  function init() {
    document.querySelectorAll(".led-canvas").forEach((canvas, idx) => {
      engines.push(new window.LedCanvasEngine(canvas, idx));
    });
    buildThemeUI();
    syncFormFromConfig();
    bindControls();
    applyVisualState();

    // Respect optional ?scene=date|families|message query for instant preview
    const qScene = new URLSearchParams(window.location.search).get("scene");
    if (qScene) {
      const enabled = getEnabledScenes();
      const idx = enabled.indexOf(qScene);
      if (idx >= 0) showSceneByIndex(idx, true);
    }

    wakeHud();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const loaded = document.fonts.check('32px "Great Vibes"');
        document.body.classList.toggle("offline-script-fallback", !loaded);
      });
    }
    lastFrameTime = performance.now();
    requestAnimationFrame(tick);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
