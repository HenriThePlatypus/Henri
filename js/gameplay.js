// ============================================================
// WALDWACHT — Gameplay
// Brände, Meldesystem, Economy, Upgrades, Tagesfortschritt
// ============================================================

const GAME = (() => {

  const GOAL_HECTARES = 1000000;

  const state = {
    started: false,
    paused: false,
    budget: 0,
    hectares: 0,
    goal: GOAL_HECTARES,
    day: 1,
    forestHealth: 100,
    reported: 0,
    extinguished: 0,
    levels: Object.assign({}, START_LEVELS),
    coffeeActive: 0,
    coffeeCooldown: 0,
    planeAmmo: 1,
    planeReload: 0,
    spawnTimer: 8,
    droneTimer: 25,
    endless: false,
    endingShown: false
  };

  const fires = [];
  let scene, smokeTex, glowTex;
  const EV = { handlers: [] };
  function emit(type, data) { EV.handlers.forEach(h => h(type, data || {})); }

  // ---------- Upgrade-Helfer ----------
  const lvl = id => state.levels[id] || 0;

  function upgradeCost(id) {
    const u = UPGRADES.find(x => x.id === id);
    const l = lvl(id);
    return Math.round(u.baseCost * Math.pow(u.costMult, l));
  }

  function canBuy(id) {
    const u = UPGRADES.find(x => x.id === id);
    if (lvl(id) >= u.maxLevel) return false;
    if (id === "binocular" && lvl(id) === 0) return true; // Grundausrüstung immer kaufbar
    return state.budget >= upgradeCost(id);
  }

  function buy(id) {
    const u = UPGRADES.find(x => x.id === id);
    if (!canBuy(id)) { AUDIO.deny(); return false; }
    const cost = id === "binocular" && lvl(id) === 0 ? 0 : upgradeCost(id);
    state.budget -= cost;
    state.levels[id] = lvl(id) + 1;
    if (id === "plane") { state.planeAmmo = 1; }
    AUDIO.buy();
    emit("buy", { id, level: state.levels[id], cost });
    return true;
  }

  // ---------- Brände ----------
  function spawnFire() {
    if (!scene) return;
    const angle = Math.random() * Math.PI * 2;
    const dist = 200 + Math.random() * 620;
    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;
    const y = WORLD.terrainHeight(x, z);

    const group = new THREE.Group();
    group.position.set(x, y, z);

    // Flamme
    const flameMat = new THREE.SpriteMaterial({
      map: glowTex, color: 0xff7b28, transparent: true,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const flame = new THREE.Sprite(flameMat);
    flame.position.y = 1.4;
    flame.scale.set(3, 4, 1);
    group.add(flame);

    const light = new THREE.PointLight(0xff8c3a, 1.2, 90, 2);
    light.position.y = 2.5;
    group.add(light);

    // Rauchsäule: 6 Sprites, die aufsteigen und recyclen
    const puffs = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.SpriteMaterial({
        map: smokeTex, color: 0x9a9a94, transparent: true, opacity: 0.55,
        depthWrite: false
      });
      const s = new THREE.Sprite(m);
      s.userData.phase = i / 6;
      group.add(s);
      puffs.push(s);
    }

    scene.add(group);
    fires.push({
      group, flame, light, puffs,
      pos: new THREE.Vector3(x, y, z),
      age: 0,
      state: "burning",        // burning -> reported -> extinguishing -> done
      reported: false,
      reportAge: 0,
      fade: 0
    });
  }

  function removeFire(f) {
    scene.remove(f.group);
    const i = fires.indexOf(f);
    if (i >= 0) fires.splice(i, 1);
  }

  function extinguish(f, silent) {
    if (f.state === "extinguishing" || f.state === "done") return;
    f.state = "extinguishing";
    f.fade = 1;
    state.extinguished++;
    const reward = 60 + lvl("lookout") * 35;
    state.budget += reward;
    if (!silent) {
      AUDIO.money();
      emit("toast", { text: `Brand gelöscht · +${reward} €`, cls: "money" });
    }
  }

  function tryReport(camDir, binocActive) {
    const target = getTarget(camDir, binocActive);
    if (!target) return false;

    if (target.state === "burning") {
      target.state = "reported";
      target.reportAge = 0;
      target.reported = true;
      state.reported++;
      let reward = 40 + lvl("radio") * 12;
      if (state.coffeeActive > 0) reward *= 2;
      state.budget += reward;
      AUDIO.beep(); AUDIO.static();
      emit("toast", { text: `Brand gemeldet · +${reward} €`, cls: "money" });
      if (state.reported === 1) emit("radio", STORY.radioLines.firstReport);
      // Mit Löschflugzeug: Abwurf folgt per erneutem E
      return true;
    }

    if (target.state === "reported" && lvl("plane") > 0) {
      if (state.planeAmmo <= 0) { AUDIO.deny(); emit("toast", { text: "Löschwasser wird nachgeladen...", cls: "bad" }); return false; }
      state.planeAmmo--;
      state.planeReload = 4 - lvl("plane") * 0.6;
      AUDIO.drop();
      extinguish(target);
      return true;
    }
    return false;
  }

  // Nächstes Feuer im Sichtkegel
  function getTarget(camDir, binocActive) {
    let best = null, bestScore = -1;
    const baseRange = binocActive ? 520 + lvl("binocular") * 260 : 260;
    for (const f of fires) {
      if (f.state === "extinguishing" || f.state === "done") continue;
      const to = f.pos.clone();
      to.y += 6;
      // Richtung vom Spieler zur Position wird in main via Kamera berechnet;
      // hier: Kegel-Test gegen camDir
      const dir = to.sub(camDir.origin).normalize();
      const dot = dir.dot(camDir.dir);
      const dist = camDir.origin.distanceTo(f.pos);
      if (dist > baseRange) continue;
      const cone = binocActive ? 0.90 : 0.985;
      if (dot < cone) continue;
      const score = dot - dist * 0.0004;
      if (score > bestScore) { bestScore = score; best = f; }
    }
    return best;
  }

  // ---------- Tag/Nacht & Tagesfortschritt ----------
  let lastDayT = 0.30;
  let nightAnnounced = false;
  let forestWarned = false;
  let wernerSaid = false;

  function onNewDay() {
    state.day++;
    if (state.endless) return;
    const chapter = STORY.chapters.find(c => c.day === state.day);
    const bonus = 150 + state.day * 60;
    state.budget += bonus;
    AUDIO.money();
    emit("daychange", { day: state.day, chapter: chapter || null, bonus });
    if (state.day >= 6 && !state.endingShown) {
      state.endingShown = true;
      setTimeout(() => emit("ending", {}), 400);
    }
  }

  // ---------- Update ----------
  function update(dt, ctx) {
    if (!state.started || state.paused) return;

    const { nightFactor, dayT, camDir, binocActive, playerPos } = ctx;

    // Tageswechsel
    if (lastDayT < 0.22 && dayT >= 0.22) {
      AUDIO.gong(false);
      onNewDay();
    }
    if (lastDayT < 0.72 && dayT >= 0.72) {
      AUDIO.gong(true);
      emit("nightstart", {});
      if (!nightAnnounced) { nightAnnounced = true; emit("radio", STORY.radioLines.firstNight); }
    }
    lastDayT = dayT;

    // Bewachte Fläche
    const haPerMin = 120 + lvl("patrol") * 45;
    state.hectares += (haPerMin / 60) * dt;

    // Kaffee
    if (state.coffeeActive > 0) state.coffeeActive -= dt;
    if (state.coffeeCooldown > 0) state.coffeeCooldown -= dt;

    // Nachladen
    if (state.planeReload > 0) {
      state.planeReload -= dt;
      if (state.planeReload <= 0) state.planeAmmo = 1;
    }

    // Brand-Spawns (Regenmaschine drosselt)
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      const rain = lvl("rain");
      const interval = (16 + Math.random() * 10) / (1 - rain * 0.12);
      state.spawnTimer = interval;
      if (fires.length < 8) spawnFire();
    }

    // Drohne
    if (lvl("drone") > 0) {
      state.droneTimer -= dt;
      if (state.droneTimer <= 0) {
        state.droneTimer = Math.max(6, 25 - (lvl("drone") - 1) * 4);
        const candidates = fires.filter(f => f.state === "burning");
        if (candidates.length > 0) {
          const f = candidates[Math.floor(Math.random() * candidates.length)];
          f.state = "reported";
          f.reported = true;
          f.reportAge = 0;
          state.reported++;
          const reward = 40 + lvl("radio") * 12;
          state.budget += reward;
          AUDIO.beep();
          emit("toast", { text: `Drohnen-Meldung: Brand · +${reward} €`, cls: "money" });
        }
      }
    }

    // Brände aktualisieren
    let burningCount = 0;
    for (let i = fires.length - 1; i >= 0; i--) {
      const f = fires[i];
      f.age += dt;

      const puffs = f.puffs;
      for (const p of puffs) {
        p.userData.phase = (p.userData.phase + dt * 0.22) % 1;
        const ph = p.userData.phase;
        const scale = 2 + ph * 9;
        p.scale.set(scale, scale, 1);
        p.position.set(
          Math.sin(f.age * 0.7 + ph * 10) * ph * 4,
          2 + ph * 55,
          Math.cos(f.age * 0.5 + ph * 8) * ph * 4
        );
        p.material.opacity = 0.5 * (1 - ph) * (f.state === "extinguishing" ? f.fade : 1);
      }

      // Flackern
      const flicker = 0.8 + Math.sin(f.age * 13) * 0.2 + Math.random() * 0.1;
      f.flame.scale.set(3 * flicker, 4 * flicker, 1);
      f.light.intensity = 1.2 * flicker;

      if (f.state === "burning") {
        burningCount++;
        f.light.color.setHex(0xff8c3a);
        f.flame.material.color.setHex(0xff7b28);
        // Zu lange unbeachtet: Wald nimmt Schaden, Feuer erlischt irgendwann selbst
        if (f.age > 150) {
          state.forestHealth = Math.max(0, state.forestHealth - 1.4);
          emit("toast", { text: "Brand außer Kontrolle! Wald beschädigt.", cls: "bad" });
          extinguish(f, true);
        }
      } else if (f.state === "reported") {
        f.reportAge += dt;
        f.light.color.setHex(0x66aaff);
        // Basis-Crew nach 14 s
        if (lvl("plane") === 0 && f.reportAge > 14) extinguish(f);
      } else if (f.state === "extinguishing") {
        f.fade -= dt * 1.4;
        f.light.intensity *= Math.max(0, f.fade);
        if (f.fade <= 0) { removeFire(f); continue; }
      }
    }

    // Waldgesundheit
    if (burningCount === 0 && state.forestHealth < 100) {
      state.forestHealth = Math.min(100, state.forestHealth + dt * 0.08);
    }
    if (state.forestHealth < 30 && !forestWarned) {
      forestWarned = true;
      emit("radio", STORY.radioLines.forestLow);
    }
    if (state.forestHealth >= 45) forestWarned = false;

    // Tag 3+ Mystery-Funk
    if (state.day >= 3 && nightFactor > 0.9 && !wernerSaid && Math.random() < dt * 0.01) {
      wernerSaid = true;
      AUDIO.static();
      emit("radio", STORY.radioLines.werner);
    }

    // Audio-Kopplung
    let nearestFireDist = 9999;
    for (const f of fires) {
      const d = playerPos.distanceTo(f.pos);
      if (d < nearestFireDist) nearestFireDist = d;
    }
    AUDIO.setCrackle(nearestFireDist < 220 ? (1 - nearestFireDist / 220) * 0.2 : 0);
    AUDIO.setMystery(nightFactor * 0.8);
    AUDIO.setWind(0.4 + Math.sin(performance.now() * 0.0001) * 0.3 + nightFactor * 0.2);
  }

  // Vogel/Grillen-Ambient
  let birdTimer = 4, cricketTimer = 3;
  function ambient(dt, nightFactor) {
    if (nightFactor < 0.4) {
      birdTimer -= dt;
      if (birdTimer <= 0) { birdTimer = 3 + Math.random() * 9; AUDIO.bird(); }
    } else {
      cricketTimer -= dt;
      if (cricketTimer <= 0) { cricketTimer = 1.5 + Math.random() * 4; AUDIO.cricket(); }
    }
  }

  // ---------- Speichern / Laden ----------
  const SAVE_KEY = "waldwacht_save_v1";

  function save() {
    const data = {
      budget: state.budget, hectares: state.hectares, day: state.day,
      forestHealth: state.forestHealth, reported: state.reported,
      extinguished: state.extinguished, levels: state.levels,
      endless: state.endless, dayT: lastDayT
    };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
    emit("toast", { text: "Spiel gespeichert.", cls: "" });
  }

  function hasSave() {
    try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; }
  }

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      Object.assign(state, {
        budget: d.budget || 0, hectares: d.hectares || 0, day: d.day || 1,
        forestHealth: d.forestHealth != null ? d.forestHealth : 100,
        reported: d.reported || 0, extinguished: d.extinguished || 0,
        levels: Object.assign({}, START_LEVELS, d.levels),
        endless: !!d.endless, endingShown: false
      });
      if (d.dayT != null) {
        lastDayT = d.dayT;
        WORLD.setDayT(d.dayT);
      }
      return true;
    } catch (e) { return false; }
  }

  function reset() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
    location.reload();
  }

  // ---------- Initialisierung ----------
  function init() {
    scene = WORLD.scene;
    smokeTex = WORLD.smokeTexture();
    glowTex = WORLD.glowTexture();
  }

  function startGame(loaded) {
    state.started = true;
    if (!loaded) {
      emit("intro", {});
    } else {
      emit("resume", { day: state.day });
    }
  }

  return {
    state, fires, EV, GOAL_HECTARES,
    init, update, ambient, save, load, hasSave, reset,
    buy, canBuy, upgradeCost, lvl,
    tryReport, getTarget, extinguish,
    startGame, on: (h) => EV.handlers.push(h)
  };
})();
