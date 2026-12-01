// ============================================================
// WALDWACHT — Hauptprogramm
// Ego-Steuerung, Pointer-Lock, Spielschleife, Eingaben
// ============================================================

(() => {

  const { camera, renderer, scene } = WORLD;
  const EYE = 1.62;
  const FLOOR_TOP = 0.18;

  GAME.init();

  // ---------- Spieler ----------
  const player = {
    pos: new THREE.Vector3(0, WORLD.TOWER_H + FLOOR_TOP + EYE, 1.6),
    yaw: Math.PI,
    pitch: 0
  };

  const keys = {};
  let binocActive = false;
  let locked = false;
  let gameRunning = false;
  let fovTarget = 70;

  const walkHalf = WORLD.CABIN / 2 + 0.75;   // Bewegungsradius auf der Galerie

  // ---------- Eingaben ----------
  document.addEventListener("keydown", e => {
    if (e.code === "Tab") e.preventDefault();
    keys[e.code] = true;

    if (!gameRunning) return;

    if (e.code === "Tab") {
      if (UI.isShopOpen()) { UI.closeShop(); relock(); }
      else if (!UI.isDiaryOpen()) { UI.openShop(); document.exitPointerLock(); }
      AUDIO.click();
    }
    if (e.code === "KeyJ") {
      if (UI.isDiaryOpen()) { UI.closeDiary(); relock(); }
      else if (!UI.isShopOpen()) { if (!UI.openDiary()) return; document.exitPointerLock(); }
      AUDIO.page();
    }
    if (e.code === "KeyE" && locked && !UI.isShopOpen() && !UI.isDiaryOpen()) {
      const dir = getCamDir();
      GAME.tryReport({ origin: player.pos.clone(), dir }, binocActive);
    }
    if (e.code === "KeyQ" && locked) {
      const s = GAME.state;
      if (GAME.lvl("coffee") === 0) return;
      if (s.coffeeCooldown > 0 || s.coffeeActive > 0) { AUDIO.deny(); return; }
      s.coffeeActive = 60;
      s.coffeeCooldown = 120 - GAME.lvl("coffee") * 15;
      AUDIO.buy();
      UI.toast("Fokus aktiv — doppelte Meldungs-Prämie (60 s)", "money");
    }
    if (e.code === "Escape") {
      // Pointer-Lock-Exit handled der Browser; Pause wird via lockchange getriggert
      if (UI.isShopOpen()) UI.closeShop();
      if (UI.isDiaryOpen()) UI.closeDiary();
    }
  });

  document.addEventListener("keyup", e => { keys[e.code] = false; });

  document.addEventListener("mousedown", e => {
    if (!gameRunning) return;
    if (e.button === 2) binocActive = true;
  });
  document.addEventListener("mouseup", e => {
    if (e.button === 2) binocActive = false;
  });
  document.addEventListener("contextmenu", e => e.preventDefault());

  document.addEventListener("mousemove", e => {
    if (!locked) return;
    const sens = binocActive ? 0.0006 : 0.0022;
    player.yaw -= e.movementX * sens;
    player.pitch -= e.movementY * sens;
    player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch));
  });

  // ---------- Pointer Lock ----------
  const canvas = renderer.domElement;

  function requestLock() {
    if (UI.isShopOpen() || UI.isDiaryOpen()) return;
    canvas.requestPointerLock();
  }
  function relock() { setTimeout(requestLock, 50); }

  document.addEventListener("pointerlockchange", () => {
    locked = document.pointerLockElement === canvas;
    if (!locked && gameRunning && !UI.isShopOpen() && !UI.isDiaryOpen() &&
        document.getElementById("chapter-card").classList.contains("hidden") &&
        document.getElementById("ending-screen").classList.contains("hidden")) {
      GAME.state.paused = true;
      UI.showPause();
    }
  });

  canvas.addEventListener("click", () => {
    if (!gameRunning) return;
    if (!locked) requestLock();
  });

  function getCamDir() {
    const dir = new THREE.Vector3(0, 0, -1);
    dir.applyEuler(new THREE.Euler(player.pitch, player.yaw, 0, "YXZ"));
    return dir;
  }

  // ---------- Bewegung ----------
  function movePlayer(dt) {
    if (!locked || UI.isShopOpen() || UI.isDiaryOpen()) return;
    const speed = (keys.ShiftLeft ? 4.4 : 2.6) * dt;
    const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    const right = new THREE.Vector3(-forward.z, 0, forward.x);
    let moved = false;
    if (keys.KeyW) { player.pos.addScaledVector(forward, speed); moved = true; }
    if (keys.KeyS) { player.pos.addScaledVector(forward, -speed); moved = true; }
    if (keys.KeyA) { player.pos.addScaledVector(right, -speed); moved = true; }
    if (keys.KeyD) { player.pos.addScaledVector(right, speed); moved = true; }
    if (moved) {
      player.pos.x = Math.max(-walkHalf, Math.min(walkHalf, player.pos.x));
      player.pos.z = Math.max(-walkHalf, Math.min(walkHalf, player.pos.z));
    }
    // Leichtes Kopf-Bobbing
    const bob = moved ? Math.sin(performance.now() * 0.012) * 0.03 : 0;
    player.pos.y = WORLD.TOWER_H + FLOOR_TOP + EYE + bob;
  }

  // ---------- Events aus dem Gameplay ----------
  GAME.on((type, data) => {
    if (type === "toast") UI.toast(data.text, data.cls);

    if (type === "radio") {
      UI.alert(data, "info", 6000);
      AUDIO.static();
    }

    if (type === "intro") {
      document.exitPointerLock();
      UI.showChapter(STORY.intro.label, STORY.intro.title, STORY.intro.text, "DIENST ANTRETEN", () => {
        UI.addDiaryPage("Brief — Forstamt Talend", STORY.intro.text);
        relock();
      });
    }

    if (type === "resume") {
      UI.toast("Schicht fortgesetzt — Tag " + data.day, "info");
    }

    if (type === "daychange") {
      document.exitPointerLock();
      const ch = data.chapter;
      const label = ch ? ch.label : "TAG " + data.day;
      const title = ch ? ch.title : "Ein neuer Tag";
      const text = ch ? ch.text :
        "Der Funk bleibt ruhig. Der Wald auch. Neue Schicht, neuer Blick durchs Fernglas.";
      UI.showChapter(label, title, text, "WEITERWACHEN", () => {
        if (ch) UI.addDiaryPage(ch.label + " — " + ch.title, ch.text);
        UI.toast("Schichtprämie: +" + data.bonus + " €", "money");
        relock();
      });
    }

    if (type === "nightstart") {
      UI.alert("NACHTSCHICHT — DER WALD WIRD STILL", "info", 5000);
    }

    if (type === "ending") {
      document.exitPointerLock();
      GAME.save();
      UI.showEnding(STORY.ending.text);
    }
  });

  // ---------- Buttons ----------
  UI.bind({
    onStart: () => {
      AUDIO.init();
      UI.hideTitle();
      UI.showHUD(true);
      gameRunning = true;
      GAME.startGame(false);
    },
    onContinue: () => {
      AUDIO.init();
      const ok = GAME.load();
      UI.hideTitle();
      UI.showHUD(true);
      gameRunning = true;
      GAME.startGame(ok);
    },
    onResume: () => {
      GAME.state.paused = false;
      UI.hidePause();
      relock();
    },
    onSave: () => { GAME.save(); },
    onReset: () => { GAME.reset(); },
    onEndless: () => {
      GAME.state.endless = true;
      UI.hideEnding();
      UI.toast("Endlos-Modus: Die Schicht geht weiter.", "info");
      relock();
    }
  });

  // ---------- Speicherstatus auf dem Titelbildschirm ----------
  if (GAME.hasSave()) UI.showTitle(true); else UI.showTitle(false);

  // ---------- Spielschleife ----------
  let last = performance.now();
  const clock = { nf: 0, dayT: 0.3 };

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    movePlayer(dt);

    // Kamera
    camera.position.copy(player.pos);
    camera.rotation.set(player.pitch, player.yaw, 0, "YXZ");

    // Fernglas-Zoom (Zoom-Faktor / 3 = reale Vergrößerung)
    const zoom = binocActive ? 6 + GAME.lvl("binocular") * 2.5 : 6;
    fovTarget = binocActive ? 210 / zoom : 70;
    camera.fov += (fovTarget - camera.fov) * Math.min(1, dt * 10);
    camera.updateProjectionMatrix();
    UI.setBinocular(binocActive, (zoom / 3).toFixed(1));

    // Welt
    const w = WORLD.update(dt);
    clock.nf = w.nightFactor;
    clock.dayT = w.dayT;
    UI.setDayT(w.dayT);

    // Gameplay
    GAME.update(dt, {
      nightFactor: w.nightFactor,
      dayT: w.dayT,
      camDir: { origin: player.pos, dir: getCamDir() },
      binocActive,
      playerPos: player.pos
    });
    GAME.ambient(dt, w.nightFactor);

    if (gameRunning) {
      UI.updateHUD(GAME.state);

      // Ziel-Hervorhebung & Prompt
      const target = GAME.getTarget({ origin: player.pos, dir: getCamDir() }, binocActive);
      if (target) {
        UI.setOnTarget(true);
        if (target.state === "burning") {
          UI.setPrompt("Brand melden" + (binocActive ? "" : " (Fernglas nutzen für Reichweite)"), "E");
        } else if (target.state === "reported" && GAME.lvl("plane") > 0) {
          UI.setPrompt(GAME.state.planeAmmo > 0 ? "Löschabwurf" : "Nachladen...", "E");
        } else if (target.state === "reported") {
          UI.setPrompt("Crew unterwegs...", "•");
        } else {
          UI.setPrompt(null);
        }
      } else {
        UI.setOnTarget(false);
        UI.setPrompt(null);
      }

      UI.drawCompass(player.yaw, GAME.fires, player.pos);
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);

})();
