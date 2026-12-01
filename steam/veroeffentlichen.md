# WALDWACHT auf Steam veröffentlichen — Schritt für Schritt

Realistischer Zeitplan: **2–6 Wochen**, Kosten: **100 $ einmalig** (Steam Direct).

---

## Phase 1 — Steamworks-Konto (nur du kannst das)

1. Gehe auf **https://partner.steamgames.com** → *Join Steamworks*
2. Firmen- oder Einzelperson-Konto anlegen (Einzelperson reicht völlig)
3. **Steam Direct Fee bezahlen: 100 $ pro Spiel** (einmalig, nicht rückerstattbar)
4. Steuerformular (W-8BEN für Deutschland) und Bankverbindung hinterlegen
5. Identitätsprüfung abwarten (meist wenige Tage)

> Wichtig: Valve überweist dein Geld an dieses Konto. Alle weiteren Schritte
> passieren in deinem Steamworks-Backend — ich kann alles andere vorbereiten,
> aber Anmelden/Bezahlen/Freischalten musst du selbst.

## Phase 2 — App anlegen

1. In Steamworks: **Apps → Create a new App**
2. App-Name: `WALDWACHT`, Typ: Game
3. Release-State bleibt solange "Coming Soon", bis alles fertig ist

## Phase 3 — Store-Seite einrichten

- Texte fertig kopieren aus **[store-texte.md](store-texte.md)** (DE + EN)
- Preis: **3,99 €** (Steam schlägt die äquivalenten Preise in anderen Währungen automatisch vor)
- Screenshots: 5+ Stück im Spiel machen (1920×1080):
  - Tag/Wald mit Fernglas
  - Nachthimmel mit Sternen
  - Brand mit Rauchsäule
  - Funkshop mit Upgrades
  - Tagebuchseite
- Altersfreigabe: keine Gewalt/Drogen → "keine Einstufung nötig" durchgehen

## Phase 4 — Das Spiel als Windows-Build verpacken

Das Spiel ist eine statische Web-App. Für Steam packst du sie in einen
Desktop-Wrapper. Zwei Wege:

### Variante A: Tauri (empfohlen — klein, ~10 MB)

```bash
# Voraussetzung: Rust installieren (rustup.rs), einmalig
npm create tauri-app@latest   # → statisches Frontend, Ordner: waldwacht
# tauri.conf.json anpassen:
#   "build": { "frontendDist": "../" }   (zeigt auf den Spielordner)
#   "identifier": "com.deinname.waldwacht"
npm run tauri build
# → erzeugt .exe / .msi unter src-tauri/target/release/bundle/
```

### Variante B: Electron (bekannter, größer ~150 MB)

```bash
npm init -y
npm install electron electron-packager
# package.json: "main": "main.cjs"
```

`main.cjs`:

```js
const { app, BrowserWindow } = require('electron');
app.whenReady().then(() => {
  const win = new BrowserWindow({ fullscreen: true, autoHideMenuBar: true });
  win.loadFile('index.html');
});
```

```bash
npx electron-packager . WALDWACHT --platform=win32 --arch=x64 --out dist
```

### Wrapper-Extras (für beide Varianten)

- Steam-Overlay funktioniert automatisch
- Optional später: `steamworks.js` (npm) für Achievements & Cloud-Saves

## Phase 5 — Build hochladen (SteamPipe)

1. Steamworks → deine App → **SteamPipe → Builds**
2. **steamcmd** herunterladen (https://developer.valvesoftware.com/wiki/SteamCMD)
3. `app_build_1000.vdf` anlegen (Valve zeigt dir im Backend eine Vorlage für deine App-ID)
4. Hochladen:

```bash
steamcmd +login DEIN_STEAMNAME +run_app_build ../scripts/app_build_1000.vdf +quit
```

5. Im Backend den Build auf **"default"** setzen → Spiel ist auf dem Zweig "Public"

## Phase 6 — Review & Release

1. **Store-Seite einreichen** → Valve prüft (1–5 Tage): Metadaten, Screenshots, Preis
2. **Build-Review** → Valve startet die .exe kurz (Web-Wrapper: kein Problem)
3. Release-Datum setzen: **Coming Soon** mindestens 2 Wochen VOR Release öffnen
   (wichtig für Wunschlisten!)
4. Release: State auf **"Released"** → das Spiel ist kaufbar für 3,99 €

## Geldfluss

- Verkäufe × 3,99 €, davon behält Valve 30 %, du 70 % → **2,79 € pro Verkauf**
- Auszahlung monatlich auf dein hinterlegtes Konto (ab 100 $ Guthaben… Valve zahlt ab ca. 100 $ aus; kleinere Beträge rollen in den nächsten Monat)

## Checkliste bis Release

- [ ] Steamworks-Konto + 100 $ Gebühr bezahlt
- [ ] App angelegt (App-ID notieren)
- [ ] Store-Texte (DE/EN) eingetragen
- [ ] 5+ Screenshots + Capsule-Grafiken hochgeladen
- [ ] Windows-Build mit Tauri/Electron erzeugt & selbst getestet
- [ ] Build per steamcmd hochgeladen
- [ ] Coming Soon mit Release-Datum
- [ ] Review bestanden
- [ ] Released 🎉
