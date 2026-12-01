# WALDWACHT

**Eine Million Hektar. Ein Turm. Du.**

Ein First-Person-Incremental-Spiel: Du bist der neue Wärter eines Feuerwachturms
am Ende des Tals. Scanne den Wald mit dem Fernglas, melde Brände, lösche sie,
kaufe Upgrades — und finde währenddessen heraus, was mit deinem Vorgänger
Werner Halm passiert ist, der 14.612 Tage Wacht gehalten hat.

- **Solo:** Alles in einer Hand — Beobachten, Melden, Löschen.
- **Koop (im vollen Spiel):** Einer beobachtet und funkt, einer löscht.
- **Atmosphäre:** Gemütliche Tage im warmen Turm, mystische Nächte,
  in denen Lichter zwischen den Bäumen stehen.

---

## Schnellstart (spielen)

Das Spiel ist **komplett statisch** — keine Installation, kein Build, kein Internet nötig:

1. Diese Datei herunterladen / das Repo klonen.
2. **`index.html` doppelklicken.** Fertig.

Alternativ mit einem lokalen Server (empfohlen für Entwicklung):

```bash
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

## Steuerung

| Eingabe | Aktion |
|---|---|
| Maus | Umsehen |
| WASD (+ Shift) | Gehen (auf der Turmgalerie) |
| F / Rechte Maustaste | Fernglas |
| E | Brand melden / Löschabwurf |
| Q | Kaffee-Fokus (wenn gekauft) |
| TAB | Funkshop & Upgrades |
| J | Tagebuch |
| ESC | Pause |

## Spielziel (Prototyp)

- **5 Tage überstehen** und Werners Geschichte lesen (danach: Endlos-Modus)
- **1.000.000 ha bewachen** (Fortschrittsbalken oben links — das langfristige Ziel)
- Brände **melden** (Prämie) und **löschen** (größere Prämie)
- **Waldgesundheit** über 30 % halten — unbeachtete Brände fressen den Wald

## Upgrades

| Upgrade | Effekt |
|---|---|
| Fernglas | Reichweite & Zoom beim Erkennen |
| Funkgerät | Höhere Prämie pro Meldung |
| Streifenwagen | Mehr bewachte Hektar pro Minute |
| Beobachtungsdrohne | Findet Brände automatisch |
| Löschflugzeug | Lösche gemeldete Brände selbst per Abwurf (E) |
| Sichtturm-Reparatur | Höhere Prämie pro Löschung |
| Regenmaschine | Brände entstehen seltener |
| Kaffee, stark | 60 s doppelte Meldungs-Prämie |

## Technik

- **Three.js (r147, lokal gebündelt)** — keine externen Assets, keine Lizenzen,
  keine Netzwerkabhängigkeit. Alles (Texturen, Sound) wird prozedural erzeugt.
- Läuft in jedem modernen Browser. Speicherung in `localStorage`.

```
index.html          Einstieg + UI-Overlays
css/style.css       Interface-Design
js/three.min.js     Three.js r147 (MIT)
js/world.js         3D-Welt: Terrain, Wald, Turm, Tag/Nacht, Sterne
js/gameplay.js      Brände, Meldesystem, Economy, Upgrades, Speicherstände
js/story.js         Briefe, Tagebuch, Funk-Texte
js/upgrades.js      Upgrade-Definitionen
js/audio.js         Prozedurale Sounds (Wind, Vögel, Feuer, Funk)
js/ui.js            HUD, Shop, Tagebuch, Kompass
js/main.js          Steuerung, Kamera, Spielschleife
```

## Steam-Veröffentlichung

Siehe **[steam/veroeffentlichen.md](steam/veroeffentlichen.md)** (Schritt-für-Schritt)
und **[steam/store-texte.md](steam/store-texte.md)** (fertige Store-Texte DE/EN).

---

## Lizenz

- Spielcode: dein Eigentum (dieses Projekt)
- Three.js: MIT-License (in `js/three.min.js` enthalten, Copyright-Hinweis in der Datei)
- Alle Grafiken & Sounds: prozedural im Spiel erzeugt — keine Drittanbieter-Assets,
  keine Upload-Pflichten, keine Lizenzprobleme bei Steam.
