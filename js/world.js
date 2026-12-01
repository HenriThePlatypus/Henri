// ============================================================
// WALDWACHT — 3D-Welt
// Terrain, Wald (instanced), Turm, Tag/Nacht, Sterne, Nebel,
// mysteriöse Lichter. Komplett prozedural, keine Assets.
// ============================================================

const WORLD = (() => {

  const DAY_LENGTH = 300;      // Sekunden pro Vollltag (Prototyp)
  const NIGHT_START = 0.72;    // Anteil des Tages, ab dem es dunkel wird

  // ---------- Gelände-Höhe (deterministisch) ----------
  function terrainHeight(x, z) {
    const raw = (
      Math.sin(x * 0.0025) * 14 +
      Math.cos(z * 0.0031) * 12 +
      Math.sin((x + z) * 0.0012) * 20 +
      Math.sin(x * 0.011 + z * 0.009) * 2.2
    ) - 4;
    // Um den Turm flach ziehen (Bauplatz)
    const d = Math.sqrt(x * x + z * z);
    const f = Math.min(1, d / 70);
    return 8 + (raw - 8) * f;
  }

  // ---------- Texturen (Canvas, prozedural) ----------
  function makeCanvas(size, fn) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    fn(g, size);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function groundTexture() {
    return makeCanvas(256, (g, s) => {
      g.fillStyle = "#4a5d33";
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < 9000; i++) {
        const shade = 40 + Math.random() * 50;
        g.fillStyle = `rgba(${shade + 20},${shade + 35},${shade * 0.7},0.35)`;
        g.fillRect(Math.random() * s, Math.random() * s, 2, 2);
      }
      for (let i = 0; i < 400; i++) {
        g.fillStyle = "rgba(90,75,45,0.25)";
        g.fillRect(Math.random() * s, Math.random() * s, 3, 1.5);
      }
    });
  }

  function barkTexture() {
    return makeCanvas(128, (g, s) => {
      g.fillStyle = "#4d3a26";
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < 60; i++) {
        g.strokeStyle = `rgba(${25 + Math.random() * 40},${18 + Math.random() * 25},12,0.6)`;
        g.lineWidth = 1 + Math.random() * 2;
        const x = Math.random() * s;
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x + (Math.random() - 0.5) * 10, s);
        g.stroke();
      }
    });
  }

  function smokeTexture() {
    return makeCanvas(128, (g, s) => {
      const grad = g.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2);
      grad.addColorStop(0, "rgba(180,180,180,0.75)");
      grad.addColorStop(0.5, "rgba(130,130,130,0.35)");
      grad.addColorStop(1, "rgba(100,100,100,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
    });
  }

  function glowTexture() {
    return makeCanvas(128, (g, s) => {
      const grad = g.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.3, "rgba(255,255,255,0.5)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
    });
  }

  function woodTexture() {
    return makeCanvas(256, (g, s) => {
      g.fillStyle = "#6b4e2e";
      g.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 8 + Math.random() * 10) {
        g.fillStyle = `rgba(${60 + Math.random() * 40},${40 + Math.random() * 25},20,0.5)`;
        g.fillRect(0, y, s, 3 + Math.random() * 6);
      }
      for (let i = 0; i < 200; i++) {
        g.fillStyle = "rgba(40,26,12,0.3)";
        g.fillRect(Math.random() * s, Math.random() * s, 1.5, 1.5);
      }
    });
  }

  // ---------- Szene ----------
  const scene = new THREE.Scene();

  const canvas = document.getElementById("game-canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;

  const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 6000);

  scene.fog = new THREE.Fog(0xa8b8a0, 120, 1500);

  // Lichter
  const hemi = new THREE.HemisphereLight(0xbfd4e8, 0x3a4a2a, 0.9);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff2d8, 1.4);
  sun.position.set(300, 400, 150);
  scene.add(sun);

  const moon = new THREE.DirectionalLight(0x8aa0c8, 0.0);
  moon.position.set(-200, 300, -100);
  scene.add(moon);

  const ambientNight = new THREE.AmbientLight(0x20304a, 0.0);
  scene.add(ambientNight);

  // ---------- Terrain ----------
  const groundTex = groundTexture();
  groundTex.repeat.set(60, 60);
  const terrainGeo = new THREE.PlaneGeometry(4000, 4000, 130, 130);
  {
    const pos = terrainGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, terrainHeight(x, -y));
    }
    terrainGeo.computeVertexNormals();
  }
  const terrain = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshLambertMaterial({ map: groundTex })
  );
  terrain.rotation.x = -Math.PI / 2;
  scene.add(terrain);

  // ---------- Wald (instanced) ----------
  const treeCount = 2600;
  const barkTex = barkTexture();
  const trunkGeo = new THREE.CylinderGeometry(0.35, 0.55, 9, 5);
  const trunkMat = new THREE.MeshLambertMaterial({ map: barkTex });
  const trunkMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);

  const leafGeo = new THREE.ConeGeometry(2.6, 8, 6);
  const leafMat = new THREE.MeshLambertMaterial({ color: 0x3f6b2f });
  const leafMesh = new THREE.InstancedMesh(leafGeo, leafMat, treeCount);

  const leafGeo2 = new THREE.ConeGeometry(1.9, 6, 6);
  const leafMesh2 = new THREE.InstancedMesh(leafGeo2, leafMat, treeCount);

  const dummy = new THREE.Object3D();
  let placed = 0;
  while (placed < treeCount) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 40 + Math.sqrt(Math.random()) * 1150;
    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;
    const y = terrainHeight(x, z);
    const scale = 0.7 + Math.random() * 0.9;
    const rot = Math.random() * Math.PI * 2;

    dummy.position.set(x, y + 4.5 * scale, z);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    trunkMesh.setMatrixAt(placed, dummy.matrix);

    dummy.position.set(x, y + (9 + 3) * scale, z);
    dummy.updateMatrix();
    leafMesh.setMatrixAt(placed, dummy.matrix);

    dummy.position.set(x, y + (9 + 6.5) * scale, z);
    dummy.updateMatrix();
    leafMesh2.setMatrixAt(placed, dummy.matrix);

    placed++;
  }
  trunkMesh.instanceMatrix.needsUpdate = true;
  leafMesh.instanceMatrix.needsUpdate = true;
  leafMesh2.instanceMatrix.needsUpdate = true;
  scene.add(trunkMesh, leafMesh, leafMesh2);

  // Felsen
  const rockGeo = new THREE.DodecahedronGeometry(1.6, 0);
  const rockMat = new THREE.MeshLambertMaterial({ color: 0x6e6a60 });
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, 160);
  for (let i = 0; i < 160; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 30 + Math.sqrt(Math.random()) * 900;
    const x = Math.cos(angle) * dist, z = Math.sin(angle) * dist;
    const s = 0.5 + Math.random() * 1.8;
    dummy.position.set(x, terrainHeight(x, z) + 0.4 * s, z);
    dummy.rotation.set(Math.random(), Math.random(), Math.random());
    dummy.scale.set(s, s * 0.7, s);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.instanceMatrix.needsUpdate = true;
  scene.add(rocks);

  // ---------- Wachturm ----------
  const woodTex = woodTexture();
  const TOWER_H = 26;                    // Kabinen-Bodenhöhe
  const CABIN = 5.6;                     // Kantenlänge Kabinenboden
  const cabinGroup = new THREE.Group();
  scene.add(cabinGroup);

  const woodMat = new THREE.MeshLambertMaterial({ map: woodTex });
  const darkWoodMat = new THREE.MeshLambertMaterial({ color: 0x4a3520 });
  const metalMat = new THREE.MeshLambertMaterial({ color: 0x555a60 });

  // 4 Stützen
  const legGeo = new THREE.CylinderGeometry(0.28, 0.42, TOWER_H, 6);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const leg = new THREE.Mesh(legGeo, darkWoodMat);
    leg.position.set(sx * (CABIN / 2 - 0.5), TOWER_H / 2, sz * (CABIN / 2 - 0.5));
    leg.rotation.z = sx * -0.03;
    leg.rotation.x = sz * 0.03;
    cabinGroup.add(leg);
  });

  // Kabinenboden
  const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(CABIN + 2.6, 0.35, CABIN + 2.6), woodMat);
  floorMesh.position.y = TOWER_H;
  cabinGroup.add(floorMesh);

  // Galerie (Catwalk) mit Geländer
  const catRail = new THREE.Group();
  cabinGroup.add(catRail);
  const railH = 1.05;
  const walk = CABIN / 2 + 1.1;
  // Geländerpfosten + Handlauf je Seite
  const postGeo = new THREE.CylinderGeometry(0.05, 0.05, railH, 5);
  const handGeo = new THREE.BoxGeometry(walk * 2 + 0.1, 0.09, 0.09);
  for (let side = 0; side < 4; side++) {
    const rot = side * Math.PI / 2;
    for (let i = -1; i <= 1; i += 0.5) {
      const g = new THREE.Group();
      g.rotation.y = rot;
      const p = new THREE.Mesh(postGeo, metalMat);
      p.position.set(i * walk, TOWER_H + railH / 2, walk);
      g.add(p);
      catRail.add(g);
    }
    const hand = new THREE.Mesh(handGeo, metalMat);
    const g2 = new THREE.Group();
    g2.rotation.y = rot;
    hand.position.set(0, TOWER_H + railH, walk);
    g2.add(hand);
    catRail.add(g2);
  }

  // Kabinenwände: 4 Ecken-Säulen + halbhohe Verkleidung + große Fensteröffnung
  const wallH = 2.9;
  const pillarGeo = new THREE.BoxGeometry(0.3, wallH, 0.3);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const p = new THREE.Mesh(pillarGeo, darkWoodMat);
    p.position.set(sx * (CABIN / 2 - 0.15), TOWER_H + wallH / 2, sz * (CABIN / 2 - 0.15));
    cabinGroup.add(p);
  });

  // Brüstungs-Verkleidung (unter den Fenstern, innen 1.1 m hoch)
  const skirtH = 1.1;
  const skirtGeo = new THREE.BoxGeometry(CABIN, skirtH, 0.14);
  for (let side = 0; side < 4; side++) {
    const g = new THREE.Group();
    g.rotation.y = side * Math.PI / 2;
    const skirt = new THREE.Mesh(skirtGeo, woodMat);
    skirt.position.set(0, TOWER_H + skirtH / 2, CABIN / 2 - 0.07);
    g.add(skirt);
    cabinGroup.add(g);
  }

  // Dach (Pyramide) auf 4 Streben
  const roofPostGeo = new THREE.BoxGeometry(0.18, 1.5, 0.18);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const p = new THREE.Mesh(roofPostGeo, darkWoodMat);
    p.position.set(sx * (CABIN / 2 - 0.15), TOWER_H + wallH + 0.75, sz * (CABIN / 2 - 0.15));
    cabinGroup.add(p);
  });
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(CABIN * 0.82, 1.9, 4),
    new THREE.MeshLambertMaterial({ color: 0x51392a })
  );
  roof.position.y = TOWER_H + wallH + 1.5 + 0.95;
  roof.rotation.y = Math.PI / 4;
  cabinGroup.add(roof);

  // Inneneinrichtung: Tisch, Funkgerät, Tagebuch, Stuhl, Karte an der Wand
  const furniture = new THREE.Group();
  cabinGroup.add(furniture);

  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.0), woodMat);
  desk.position.set(0, TOWER_H + 1.02, -CABIN / 2 + 0.75);
  furniture.add(desk);
  [[-1.05, -0.35], [1.05, -0.35], [-1.05, 0.35], [1.05, 0.35]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.0, 0.09), darkWoodMat);
    leg.position.set(x, TOWER_H + 0.5, -CABIN / 2 + 0.75 + z);
    furniture.add(leg);
  });

  // Funkgerät
  const radio = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.5, 0.4), metalMat);
  radio.position.set(-0.6, TOWER_H + 1.32, -CABIN / 2 + 0.75);
  furniture.add(radio);
  const radioLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x33ff66 })
  );
  radioLamp.position.set(-0.35, TOWER_H + 1.5, -CABIN / 2 + 0.62);
  furniture.add(radioLamp);

  // Tagebuch auf dem Tisch
  const diaryMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.58),
    new THREE.MeshLambertMaterial({ color: 0x7a4a28 }));
  diaryMesh.position.set(0.55, TOWER_H + 1.11, -CABIN / 2 + 0.75);
  diaryMesh.rotation.y = 0.25;
  furniture.add(diaryMesh);

  // Stuhl
  const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 8), woodMat);
  stool.position.set(0, TOWER_H + 0.62, -CABIN / 2 + 1.7);
  furniture.add(stool);
  const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.6, 6), darkWoodMat);
  stoolLeg.position.set(0, TOWER_H + 0.3, -CABIN / 2 + 1.7);
  furniture.add(stoolLeg);

  // Innenlampe (warm, abends an)
  const lampBulb = new THREE.PointLight(0xffb45e, 0, 9, 2);
  lampBulb.position.set(0, TOWER_H + 2.4, 0);
  cabinGroup.add(lampBulb);
  const lampMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffd9a0 })
  );
  lampMesh.position.copy(lampBulb.position);
  cabinGroup.add(lampMesh);

  // Staubpartikel in der Kabine
  const dustCount = 90;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * CABIN;
    dustPos[i * 3 + 1] = TOWER_H + Math.random() * wallH;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * CABIN;
  }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xfff3d0, size: 0.03, transparent: true, opacity: 0.5
  }));
  cabinGroup.add(dust);

  // ---------- Sternenhimmel ----------
  const starCount = 1200;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.48;
    const r = 2800;
    starPos[i * 3] = Math.cos(theta) * Math.sin(phi + 0.15) * r;
    starPos[i * 3 + 1] = Math.cos(phi) * r * 0.8 + 300;
    starPos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi + 0.15) * r;
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xdfe8ff, size: 3.2, sizeAttenuation: false,
    transparent: true, opacity: 0, fog: false
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // ---------- Mysteriöse Lichter (nur nachts) ----------
  const glowTex = glowTexture();
  const mysteryLights = [];
  for (let i = 0; i < 6; i++) {
    const mat = new THREE.SpriteMaterial({
      map: glowTex, color: 0xbfe8d8, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const s = new THREE.Sprite(mat);
    s.scale.set(2.4, 2.4, 1);
    s.userData = {
      angle: Math.random() * Math.PI * 2,
      dist: 130 + Math.random() * 220,
      speed: 0.02 + Math.random() * 0.03,
      bob: Math.random() * Math.PI * 2
    };
    scene.add(s);
    mysteryLights.push(s);
  }

  // ---------- Tag/Nacht-Farbpaletten ----------
  const COL = {
    daySky:      new THREE.Color(0x9fc3e0),
    dayFog:      new THREE.Color(0xb5c4ae),
    duskSky:     new THREE.Color(0xd88a4a),
    duskFog:     new THREE.Color(0xb07850),
    nightSky:    new THREE.Color(0x0a1024),
    nightFog:    new THREE.Color(0x0d1522)
  };

  // ---------- Update ----------
  let dayT = 0.30;              // 0..1, Start am Vormittag
  let sunAngle = 0;

  function update(dt, focusPos) {
    dayT = (dayT + dt / DAY_LENGTH) % 1;

    // Sonnenbogen
    const ang = dayT * Math.PI * 2 - Math.PI / 2;
    sun.position.set(Math.cos(ang) * 600, Math.sin(ang) * 500, 200);
    sunAngle = Math.sin(ang);

    // nightFactor: 0 = Tag, 1 = tiefe Nacht
    let nf;
    const dayStart = 0.22, sunset = 0.68, nightFull = 0.78, dawn = 0.96;
    if (dayT >= nightFull && dayT < dawn) nf = 1;
    else if (dayT >= dawn || dayT < dayStart) {
      const prog = ((dayT - dawn + 1) % 1) / ((1 - dawn) + dayStart);
      nf = 1 - prog;
    }
    else if (dayT < sunset) nf = 0;
    else nf = (dayT - sunset) / (nightFull - sunset);      // Dämmerung
    nf = Math.min(1, Math.max(0, nf));

    // Dusk-Mischung für Sonnenuntergangsfarben
    let duskF = 0;
    if (dayT >= sunset - 0.08 && dayT < sunset + 0.04) duskF = 1;
    else if (dayT >= dayStart - 0.04 && dayT < dayStart) duskF = 1;

    // Farben
    const sky = new THREE.Color();
    const fogc = new THREE.Color();
    if (nf < 0.999) {
      sky.copy(COL.daySky).lerp(COL.nightSky, nf);
      fogc.copy(COL.dayFog).lerp(COL.nightFog, nf);
      if (duskF > 0 && nf < 0.6) {
        sky.lerp(COL.duskSky, duskF * (1 - nf / 0.6) * 0.85);
        fogc.lerp(COL.duskFog, duskF * (1 - nf / 0.6) * 0.85);
      }
    } else {
      sky.copy(COL.nightSky);
      fogc.copy(COL.nightFog);
    }
    scene.background = sky;
    scene.fog.color = fogc;
    scene.fog.near = 120 - nf * 60;
    scene.fog.far = 1500 - nf * 900;

    // Lichtstärken
    sun.intensity = Math.max(0, sunAngle) * 1.4 * (1 - nf);
    hemi.intensity = 0.9 * (1 - nf) + 0.08;
    moon.intensity = nf * 0.22;
    ambientNight.intensity = nf * 0.16;
    starMat.opacity = nf * 0.9;

    // Lampe: ab Dämmerung an
    lampBulb.intensity = nf * 1.6 + duskF * 0.4;
    lampMesh.material.color.setHex(lampBulb.intensity > 0.2 ? 0xffd9a0 : 0x776a55);

    // mysteriöse Lichter
    for (const s of mysteryLights) {
      const u = s.userData;
      u.angle += u.speed * dt;
      const x = Math.cos(u.angle) * u.dist;
      const z = Math.sin(u.angle) * u.dist;
      s.position.set(x, terrainHeight(x, z) + 2.2 + Math.sin(u.bob + performance.now() * 0.001) * 0.8, z);
      s.material.opacity = nf * 0.85;
    }

    // Staub treibt
    const dp = dust.geometry.attributes.position;
    for (let i = 0; i < dustCount; i++) {
      let y = dp.getY(i) + dt * 0.06;
      if (y > TOWER_H + wallH) y = TOWER_H;
      dp.setY(i, y);
    }
    dp.needsUpdate = true;

    return { dayT, nightFactor: nf };
  }

  function setDayT(v) { dayT = v % 1; }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return {
    scene, camera, renderer,
    terrainHeight, DAY_LENGTH, NIGHT_START,
    update, setDayT,
    TOWER_H, CABIN, wallH,
    smokeTexture, glowTexture
  };
})();
