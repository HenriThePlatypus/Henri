// ============================================================
// WALDWACHT — UI (HUD, Shop, Tagebuch, Kompass, Karten)
// ============================================================

const UI = (() => {

  const $ = id => document.getElementById(id);

  const diaryPages = [];   // { meta, text }
  let diaryIndex = 0;

  // ---------- HUD ----------
  function fmt(n) {
    return Math.floor(n).toLocaleString("de-DE");
  }

  function updateHUD(s) {
    $("hud-hectares").textContent = fmt(s.hectares) + " ha";
    $("hud-goal").textContent = fmt(GAME.GOAL_HECTARES) + " ha";
    $("hud-goal-bar").style.width = Math.min(100, s.hectares / GAME.GOAL_HECTARES * 100) + "%";
    $("hud-budget").textContent = fmt(s.budget) + " €";
    $("hud-day").textContent = s.endless ? fmt(s.day) + " ∞" : fmt(s.day) + " / 5";
    const hours = Math.floor(WORLD_dayT() * 24);
    const mins = Math.floor((WORLD_dayT() * 24 - hours) * 60);
    $("hud-time").textContent = String(hours).padStart(2, "0") + ":" + String(mins).padStart(2, "0");
    $("hud-reported").textContent = fmt(s.reported);
    $("hud-extinguished").textContent = fmt(s.extinguished);
    $("hud-forest").textContent = Math.round(s.forestHealth) + "%";
    $("hud-forest").style.color = s.forestHealth < 35 ? "#e06a4a" : "";
  }

  let _dayT = 0.3;
  function setDayT(t) { _dayT = t; }
  function WORLD_dayT() { return _dayT; }

  // ---------- Toasts ----------
  function toast(text, cls) {
    const el = document.createElement("div");
    el.className = "toast " + (cls || "");
    el.textContent = text;
    $("toasts").appendChild(el);
    setTimeout(() => el.classList.add("fade"), 2600);
    setTimeout(() => el.remove(), 3300);
  }

  // ---------- Alerts ----------
  function alert(text, cls, dur) {
    const el = document.createElement("div");
    el.className = "alert-line " + (cls || "");
    el.textContent = text;
    $("hud-alerts").appendChild(el);
    setTimeout(() => el.remove(), dur || 4000);
  }

  // ---------- Prompt ----------
  function setPrompt(text, key) {
    const p = $("prompt");
    if (!text) { p.classList.add("hidden"); return; }
    p.classList.remove("hidden");
    $("prompt-key").textContent = key || "E";
    $("prompt-text").textContent = text;
  }

  // ---------- Crosshair ----------
  function setOnTarget(on) {
    $("crosshair").classList.toggle("on-target", !!on);
  }

  // ---------- Binocular ----------
  function setBinocular(on, zoom) {
    $("binocular-overlay").classList.toggle("active", !!on);
    if (zoom) $("bin-zoom").textContent = zoom + "×";
  }

  // ---------- Shop ----------
  let shopOpen = false;
  function openShop() {
    shopOpen = true;
    renderShop();
    $("shop").classList.remove("hidden");
  }
  function closeShop() {
    shopOpen = false;
    $("shop").classList.add("hidden");
  }
  function isShopOpen() { return shopOpen; }

  function renderShop() {
    const s = GAME.state;
    $("shop-budget-value").textContent = fmt(s.budget) + " €";
    const grid = $("shop-grid");
    grid.innerHTML = "";
    for (const u of UPGRADES) {
      const l = GAME.lvl(u.id);
      const maxed = l >= u.maxLevel;
      const cost = GAME.upgradeCost(u.id);
      const freeStart = u.id === "binocular" && l === 0;
      const card = document.createElement("div");
      card.className = "shop-card" + (maxed ? " maxed" : "");
      const lvlLabel = u.id === "binocular" && l === 0 ? "" : `Stufe ${l}/${u.maxLevel}`;
      card.innerHTML =
        `<h3>${u.name} <span class="lvl">${maxed ? "MAX" : lvlLabel}</span></h3>` +
        `<p>${u.desc}</p>` +
        `<div class="effect">${u.effect(Math.max(1, l + (maxed ? 0 : 1)))}</div>`;
      const btn = document.createElement("button");
      if (maxed) {
        btn.textContent = "AUSGEBAUT";
        btn.className = "max";
      } else {
        const afford = freeStart || s.budget >= cost;
        btn.textContent = freeStart ? "ABHOLEN (GRATIS)" : `${fmt(cost)} € KAUFEN`;
        btn.className = afford ? "" : "cant";
        btn.onclick = () => { GAME.buy(u.id); renderShop(); };
      }
      card.appendChild(btn);
      grid.appendChild(card);
    }
  }

  // ---------- Tagebuch ----------
  function addDiaryPage(meta, text) {
    diaryPages.push({ meta, text });
  }

  function openDiary() {
    if (diaryPages.length === 0) {
      toast("Das Tagebuch ist noch leer.", "");
      return false;
    }
    diaryIndex = diaryPages.length - 1;
    renderDiary();
    $("diary").classList.remove("hidden");
    return true;
  }
  function closeDiary() { $("diary").classList.add("hidden"); }
  function isDiaryOpen() { return !$("diary").classList.contains("hidden"); }

  function renderDiary() {
    const p = diaryPages[diaryIndex];
    $("diary-content").innerHTML =
      `<div class="diary-meta">${p.meta}</div>${p.text}`;
    $("diary-page-ind").textContent = (diaryIndex + 1) + " / " + diaryPages.length;
  }

  function bindDiaryNav() {
    $("diary-prev").onclick = () => {
      diaryIndex = (diaryIndex - 1 + diaryPages.length) % diaryPages.length;
      renderDiary(); AUDIO.page();
    };
    $("diary-next").onclick = () => {
      diaryIndex = (diaryIndex + 1) % diaryPages.length;
      renderDiary(); AUDIO.page();
    };
  }

  // ---------- Kapitel-Karte ----------
  function showChapter(label, title, text, btnLabel, cb) {
    $("chapter-label").textContent = label;
    $("chapter-title").textContent = title;
    $("chapter-text").textContent = text;
    $("btn-chapter-continue").textContent = btnLabel || "WEITER";
    $("chapter-card").classList.remove("hidden");
    $("btn-chapter-continue").onclick = () => {
      $("chapter-card").classList.add("hidden");
      AUDIO.click();
      if (cb) cb();
    };
  }

  // ---------- Kompass ----------
  const compass = $("compass");
  const cctx = compass.getContext("2d");

  function drawCompass(camYaw, fires, playerPos) {
    const w = compass.width, h = compass.height;
    cctx.clearRect(0, 0, w, h);
    cctx.fillStyle = "rgba(10,13,8,0.45)";
    cctx.fillRect(0, 0, w, h);
    cctx.strokeStyle = "rgba(232,220,192,0.25)";
    cctx.strokeRect(0.5, 0.5, w - 1, h - 1);

    // Norden
    let northRel = -camYaw + Math.PI;
    northRel = ((northRel + Math.PI) % (Math.PI * 2)) - Math.PI;
    const northX = w / 2 + northRel / (Math.PI * 0.9) * (w / 2);
    if (northX > 4 && northX < w - 4) {
      cctx.fillStyle = "rgba(232,220,192,0.8)";
      cctx.font = "bold 12px monospace";
      cctx.textAlign = "center";
      cctx.fillText("N", northX, 22);
    }

    for (const f of fires) {
      const dx = f.pos.x - playerPos.x;
      const dz = f.pos.z - playerPos.z;
      const bearing = Math.atan2(dx, dz);
      let rel = bearing - camYaw + Math.PI;
      rel = ((rel % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      const x = w / 2 + rel / (Math.PI * 0.9) * (w / 2);
      if (x < 3 || x > w - 3) continue;
      if (f.state === "extinguishing") cctx.fillStyle = "#7ba05b";
      else if (f.state === "reported") cctx.fillStyle = "#5b8fd9";
      else cctx.fillStyle = "#e0703a";
      cctx.beginPath();
      const y = f.state === "reported" ? 10 : 17;
      cctx.arc(x, y, f.state === "burning" ? 4.5 : 3.5, 0, Math.PI * 2);
      cctx.fill();
    }
  }

  // ---------- Titel / Pause / Ende ----------
  function showTitle(hasSave) {
    $("title-screen").classList.remove("hidden");
    if (hasSave) $("btn-continue").classList.remove("hidden");
  }
  function hideTitle() { $("title-screen").classList.add("hidden"); }

  function showPause() { $("pause-screen").classList.remove("hidden"); }
  function hidePause() { $("pause-screen").classList.add("hidden"); }

  function showEnding(text) {
    $("ending-text").textContent = text;
    $("ending-screen").classList.remove("hidden");
  }
  function hideEnding() { $("ending-screen").classList.add("hidden"); }

  function showHUD(on) {
    $("hud").classList.toggle("hidden", !on);
    compass.style.display = on ? "block" : "none";
  }

  function bind(controls) {
    $("btn-start").onclick = controls.onStart;
    $("btn-continue").onclick = controls.onContinue;
    $("btn-resume").onclick = controls.onResume;
    $("btn-save").onclick = controls.onSave;
    $("btn-reset").onclick = controls.onReset;
    $("btn-endless").onclick = controls.onEndless;
    bindDiaryNav();
  }

  return {
    updateHUD, toast, alert, setPrompt, setOnTarget, setBinocular,
    openShop, closeShop, isShopOpen, renderShop,
    addDiaryPage, openDiary, closeDiary, isDiaryOpen,
    showChapter, showEnding, hideEnding,
    showTitle, hideTitle, showPause, hidePause, showHUD,
    drawCompass, setDayT, bind
  };
})();
