// ============================================================
// WALDWACHT — Upgrade-Definitionen
// Jedes Upgrade: id, Name, Beschreibung, Kosten (exponentiell), Max-Stufe
// Effekte werden in gameplay.js ausgewertet.
// ============================================================

const UPGRADES = [
  {
    id: "binocular",
    name: "Fernglas",
    desc: "Bessere Optik aus dem Forstamt-Depot. Größere Reichweite beim Erkennen von Rauchsäulen.",
    effect: lvl => `Erkennungsreichweite ${Math.round(520 + lvl * 260)} m`,
    baseCost: 260,          // Stufe 1 ist kostenlose Start-Ausrüstung (Sonderfall in canBuy/buy)
    costMult: 2.6,
    maxLevel: 5
  },
  {
    id: "radio",
    name: "Funkgerät",
    desc: "Geknackte Frequenz der Forstamt-Zentrale. Prämien pro Meldung steigen.",
    effect: lvl => `+${lvl * 12} € Prämie pro Meldung`,
    baseCost: 140,
    costMult: 2.3,
    maxLevel: 5
  },
  {
    id: "patrol",
    name: "Streifenwagen",
    desc: "Zwei zusätzliche Augen im Wald. Erhöht die bewachte Fläche pro Minute.",
    effect: lvl => `+${lvl * 45} ha/Min bewachte Fläche`,
    baseCost: 200,
    costMult: 2.4,
    maxLevel: 8
  },
  {
    id: "drone",
    name: "Beobachtungsdrohne",
    desc: "Kunstflug-Drohne mit Wärmebildkamera. Findet Brände automatisch — auch nachts.",
    effect: lvl => lvl === 1 ? "Auto-Erkennung alle 25 s" : `Auto-Erkennung alle ${Math.max(6, 25 - (lvl - 1) * 4)} s`,
    baseCost: 900,
    costMult: 2.8,
    maxLevel: 4
  },
  {
    id: "plane",
    name: "Löschflugzeug",
    desc: "Gekaufte Löschwasser-Einsätze. Nach der Meldung löschst du Brände selbst per Abwurf — sofort.",
    effect: lvl => lvl === 1 ? "Abwurf: löscht gemeldete Brände (E)" : `Abwurf-Radius ${120 + lvl * 80} m, Nachladen ${(4 - lvl * 0.6).toFixed(1)} s`,
    baseCost: 1600,
    costMult: 3.1,
    maxLevel: 3
  },
  {
    id: "lookout",
    name: "Sichtturm-Reparatur",
    desc: "Höherer Standpunkt, klarere Sicht. Erhöht passiv die Prämie je gelöschtem Brand.",
    effect: lvl => `+${lvl * 35} € pro gelöschtem Brand`,
    baseCost: 480,
    costMult: 2.6,
    maxLevel: 5
  },
  {
    id: "rain",
    name: "Regenmaschine",
    desc: "Das Amt nennt es „kontrollierte Bewölkung“. Der Wald nennt es Regen. Brände entstehen seltener.",
    effect: lvl => `−${lvl * 12}% Brandgefahr`,
    baseCost: 2200,
    costMult: 3.0,
    maxLevel: 4
  },
  {
    id: "coffee",
    name: "Kaffee, stark",
    desc: "Der Wärter-Klassiker. Fokus-Modus: Doppelte Meldungs-Prämie für 60 Sekunden.",
    effect: lvl => lvl === 1 ? "Fokus 60 s (Taste Q)" : `Fokus 60 s (Q), Abklingzeit ${(120 - lvl * 15)} s`,
    baseCost: 350,
    costMult: 2.2,
    maxLevel: 4
  }
];

// Startbestand: Fernglas Stufe 1
const START_LEVELS = { binocular: 1 };
