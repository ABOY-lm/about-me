# About-Me Website Implementation Plan (Live API)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Statische About-Me-Seite im Terminal-Look für `github.com/ABOY-lm`, die Repos und Contribution-Heatmap live von GitHub holt, als öffentliches Repo `ABOY-lm/about-me` veröffentlicht wird — ohne GitHub Pages.

**Architecture:** Drei Dateien in der Projektwurzel: `index.html` (semantisches Gerüst mit Lade-/Fehlerplätzen), `styles.css` (Terminal-Theme), `script.js` (reine Datenfunktionen plus DOM-Rendering und Live-Fetch). Kein Build, keine Dependencies. Am Ende wird das Verzeichnis zu einem Git-Repo und auf den Account gepusht.

**Tech Stack:** HTML5, CSS Custom Properties, vanilla JavaScript (ES2020, `fetch`), GitHub REST API, github-contributions-api v4, GitHub CLI für die Repo-Erstellung.

**Spec:** `docs/superpowers/specs/2026-11-29-about-me-design.md`

## Global Constraints

- Profil-URL exakt `https://github.com/ABOY-lm`; Avatar `https://avatars.githubusercontent.com/u/141421787?v=4` mit `AB`-Fallback.
- Nur Repos mit `visibility === "public"`; aktuell 14, davon 5 Forks. Keine Privaten.
- Repo-Endpunkt exakt: `https://api.github.com/users/ABOY-lm/repos?per_page=100&type=owner&sort=updated`.
- Contributions-Endpunkt exakt: `https://github-contributions-api.jogruber.de/v4/ABOY-lm`.
- Heatmap: letzte 371 Tage, 53 Wochen × 7 Tage, aufsteigend nach Datum sortiert.
- Heatmap-Stufen: 0 → 0; 1–3 → 1; 4–8 → 2; 9–19 → 3; ≥ 20 → 4.
- Fehlende Repo-Beschreibung → „—".
- Bei Fetch-Fehler: englischer Hinweis im betroffenen Bereich, kein leerer Bereich.
- Keine externen JS/CSS-Dateien, kein Framework, kein Build, kein Tracking, kein Token im Browser.
- `prefers-reduced-motion: reduce` deaktiviert Cursor-Blinken und Sektions-Animation.
- Öffentliches Repo `ABOY-lm/about-me`, **kein** GitHub Pages.
- Kein Test-Framework: Verifikation per `node --check`, `node -e`-Assertions, `grep` und Browseransicht.

## Review Focus

- **Private Repos:** dürfen nie gerendert werden — Test filtert in Task 3 explizit auf `visibility === "public"`.
- **Falscher Account:** alte `ABOYrbx`-URLs dürfen nicht vorkommen — `grep -r ABOYrbx` in Task 4.
- **Heatmap-Leerlauf:** 0 Contributions darf keine Grün-Stufe erzeugen — Stufenfunktion in Task 3 direkt geprüft.
- **API-Ausfall:** wenn ein Fetch scheitert, muss eine englische Fehlermeldung erscheinen — Browsercheck in Task 3.
- **Offline-Avatar:** Bild-Fallback `AB` muss greifen — Browsercheck in Task 3.
- **Reduced Motion / Mobile:** Animationen abgeschaltet, Tabellen und Heatmap scrollbar ohne Seitenbruch — Browsercheck in Task 2.

---

### Task 1: HTML-Gerüst `index.html`

**Files:**
- Create: `index.html`

**Interfaces:**
- Consumes: `styles.css`, `script.js` (Skript-Tag am Ende des `body`).
- Produces: Section-IDs `#whoami`, `#bio`, `#interests`, `#repos`, `#contributions`, `#links`; Container `#repo-table`, `#contrib-summary`, `#heatmap`, `#heatmap-legend`; Navigation mit sechs Terminal-Kommandos.

- [ ] **Step 1: Prüfe, dass das Gerüst fehlt**

Run: `test ! -f index.html && echo OK`
Expected: `OK`

- [ ] **Step 2: Schreibe `index.html`**

`<html lang="de">`, charset, viewport, `<title>ABOY — about me</title>`, Description-Meta. Header mit Avatar `<img src="https://avatars.githubusercontent.com/u/141421787?v=4" alt="ABOY">` und `onerror`-Fallback auf `AB`. Navigation mit den sechs Kommandos als Anchors. Sechs `<section>` mit den obigen IDs, `<h2>` als Kommando. `#repo-table` enthält Platzhalter `<p data-state="loading">lädt …</p>`. `#contrib-summary`, `#heatmap`, `#heatmap-legend` likewise mit Ladeplatzhalter. Footer mit Link `github.com/ABOY-lm` und „Made with ☕ & AI". Skript-Tag nur für `script.js`.

- [ ] **Step 3: Prüfe Struktur**

Run: `grep -o 'id="[a-z-]*"' index.html | sort -u`
Expected: enthält `about-me`, `bio`, `contributions`, `contrib-summary`, `heatmap`, `heatmap-legend`, `interests`, `links`, `repo-table`, `repos`, `whoami`.

### Task 2: Terminal-Theme `styles.css`

**Files:**
- Create: `styles.css`

**Interfaces:**
- Consumes: IDs aus Task 1, Klassen `.lvl-0` … `.lvl-4`, `.repo-table`, `.heatmap-scroll`, `[data-state="error"]` aus Task 3.

- [ ] **Step 1: Prüfe, dass die Datei fehlt**

Run: `test ! -f styles.css && echo OK`
Expected: `OK`

- [ ] **Step 2: Schreibe `styles.css`**

CSS-Variablen: Hintergrund `#060b07`, Primär `#86f59a`, Sekundär `#5c9e6b`, Akzent `#d6ffdd`. System-Monospace-Stack. `@keyframes blink` für den Cursor, gestaffelte Sektions-Einblendung. `.repo-table` und `.heatmap-scroll`: `overflow-x: auto`. Heatmap-Grid: `display: grid`, `grid-auto-flow: column`, `grid-template-rows: repeat(7, 11px)`, 3px Spaltenabstand; `.cell` 11px, `.lvl-0` … `.lvl-4` fünf Grüntöne von `#161b16` bis `#39d353`. Lade- und Fehlerzustände ([data-state]) gut lesbar. Alle Animationen in `@media (prefers-reduced-motion: reduce)` abschalten. Responsive: Navigation umbrechen, Tabellen scrollen.

- [ ] **Step 3: Prüfe Theme-Regeln**

Run: `grep -c 'prefers-reduced-motion\|lvl-4\|overflow-x: auto\|grid-auto-flow: column' styles.css`
Expected: `>= 4`

- [ ] **Step 4: Browsercheck**

`index.html` öffnen: schwarzer Hintergrund, grüner Text, keine horizontale Seiten-Sprengung. Bei emuliertem `prefers-reduced-motion: reduce` keine Animation.

### Task 3: Live-Datenlogik `script.js`

**Files:**
- Create: `script.js`

**Interfaces:**
- Consumes: IDs aus Task 1, `.lvl-*` aus Task 2.
- Produces: reine Funktionen `contributionLevel(count) → 0..4`, `buildWeeks(entries, today) → {weeks, total, max, from, to}`, `publicRepos(repos) → repos[]`; DOM-Rendering in `#repo-table`, `#contrib-summary`, `#heatmap`, `#heatmap-legend`.

- [ ] **Step 1: Prüfe, dass die Datei fehlt**

Run: `test ! -f script.js && echo OK`
Expected: `OK`

- [ ] **Step 2: Schreibe die reinen Funktionen**

Ganz oben in `script.js`, danach Kommentar `// DOM`, erst darunter DOM-Code:
- `contributionLevel(count)`: 0 → 0, 1–3 → 1, 4–8 → 2, 9–19 → 3, ≥ 20 → 4.
- `publicRepos(repos)`: filtert `visibility === "public"`.
- `buildWeeks(entries, today)`: filtert Einträge der letzten 371 inkl. heute, sortiert aufsteigend, gruppiert in 7-Tage-Wochen, liefert `{weeks, total, max, from, to}`.

- [ ] **Step 3: Prüfe die reinen Funktionen**

Run:
```bash
node -e "const src=require('fs').readFileSync('script.js','utf8').split('// DOM')[0]; const f=Function(src+'; return {contributionLevel,publicRepos,buildWeeks};')(); console.log([0,1,3,4,8,9,19,20,224].map(f.contributionLevel).join(',')); console.log(f.publicRepos([{visibility:'public'},{visibility:'private'}]).length); const w=f.buildWeeks(Array.from({length:400},(_,i)=>({date:new Date(Date.UTC(2025,6,1+i*86400000)).toISOString().slice(0,10),count:i%5})),new Date('2026-11-29T00:00:00Z')); console.log(w.weeks.length,w.weeks.every(x=>x.length===7),w.total,w.max)"
```
Expected: `0,1,1,2,2,3,3,4,4`, `1`, `53 true <zahl> 4`

- [ ] **Step 4: Schreibe den DOM-Teil**

Zwei `fetch`-Aufrufe beim Laden: Repos-Endpoint und Contributions-Endpoint. Bei Erfolg Repos als Tabelle rendern (Name als `<a href>`, Sprache, Beschreibung „—" bei null, „fork" bei `fork`), Heatmap mit 53 Spalten und `title` = Datum + „N Contributions", Monatsmarkierungen, Legende, Zusammenfassung (total, Zeitraum). Bei Fehlern `data-state="error"` setzen und englischen Hinweis schreiben. Alle Inhalte per `textContent`/`createElement` einfügen.

- [ ] **Step 5: Browsercheck**

`index.html` öffnen: 14 Repo-Zeilen, 53 Heatmap-Spalten, Tooltips mit Datum/Zahl, Konsole ohne Fehler. `fetch` auf `file://` func_tional prüfen; falls der Browser CORS/blockiert, Seite über `python3 -m http.server` öffnen und das in die README schreiben.

### Task 4: README und Endprüfung

**Files:**
- Create: `README.md`

**Interfaces:**
- Consumes: alle Dateien aus Tasks 1–3.

- [ ] **Step 1: Prüfe, dass die README fehlt**

Run: `test ! -f README.md && echo OK`
Expected: `OK`

- [ ] **Step 2: Schreibe `README.md`**

Kurz: Zweck, Dateien, lokales Starten (`python3 -m http.server 8000`, dann `http://localhost:8000`), Hinweis dass die Daten live von GitHub kommen und 60 Requests/Stunde ohne Token gelten, und dass kein GitHub Pages eingerichtet ist.

- [ ] **Step 3: Endprüfung**

Run:
```bash
grep -ri 'ABOYrbx' . --exclude-dir=.git || echo "keine alten URLs"
node --check script.js
ls -1
```
Expected: `keine alten URLs`, keine Syntaxfehler, Dateien `README.md`, `index.html`, `script.js`, `styles.css` plus `docs/`.

### Task 5: Öffentliches Repo erstellen und pushen

**Files:** keine neuen Dateien; Git-Metadaten im Projektverzeichnis.

**Interfaces:**
- Consumes: Dateien aus Tasks 1–4.

- [ ] **Step 1: Prüfe Auth und Repo-Namen**

Run: `gh auth status && gh repo view ABOY-lm/about-me >/dev/null 2>&1 || echo "Repo existiert noch nicht"`
Expected: eingeloggt als ABOY-lm; „Repo existiert noch nicht".

- [ ] **Step 2:_repo erstellen und pushen**

Run:
```bash
git init -b main
git add index.html styles.css script.js README.md docs/
git commit -m "Add live about-me site"
gh repo create ABOY-lm/about-me --public --source=. --remote=origin --push
```
Expected: Repo `https://github.com/ABOY-lm/about-me` öffentlich, Dateien gepusht.

- [ ] **Step 3: Verifikation**

Run: `gh api repos/ABOY-lm/about-me --jq '{name,private,html_url,default_branch}' && gh api repos/ABOY-lm/about-me/contents --jq '.[].name'`
Expected: `private: false`, `about-me`, Dateien `README.md`, `index.html`, `script.js`, `styles.css`, `docs`.

- [ ] **Step 4: Sicherstellen, dass kein Pages aktiv ist**

Run: `gh api repos/ABOY-lm/about-me --jq '.has_pages'`
Expected: `false`

---

### Task 6: Interaktiver Command-Modus

**Files:**
- Modify: `index.html`, `styles.css`, `script.js`
- Modify: `docs/superpowers/specs/2026-11-29-about-me-design.md`

**Interfaces:**
- Consumes: `REPOS_URL`, `CONTRIBUTIONS_URL`, `contributionLevel`, `publicRepos`, `buildWeeks`, `el` aus Task 3.
- Produces: `#command-chips`, `#command-input`, `#output`; `runCommand(raw)`; `COMMANDS`; `clear` / `help` / unbekannte Befehle.

- [ ] **Step 1: Roten Test laufen lassen**

Run: `grep -q 'id="command-input"' index.html && grep -q 'function runCommand' script.js && echo OK`
Expected: Fehlschlag (vorher nicht vorhanden).

- [ ] **Step 2: HTML umbauen**

Hero bleibt. `#command-chips` mit Buttons `data-command` für whoami, bio, interests, repos, contributions, links, help, clear. Prompt-Zeile mit `<input id="command-input">`. `<main id="output">` als Ausgabebereich. Statische Inhalte in `<template id="tpl-whoami">`, `tpl-bio`, `tpl-interests`, `tpl-links`. Footer bleibt.

- [ ] **Step 3: Command-Logik ergänzen**

`COMMANDS`, `runCommand(raw)`, Cache für Repos/Contributions, `renderHelp`, `renderRepos(target, repos)`, `renderContributions(target, result)`, Chip-Klicks, Enter und Pfeil-hoch/runter für History. `clear` leert, unbekannte Befehle zeigen `command not found: xyz`.

- [ ] **Step 4: CSS ergänzen**

Chips, Prompt-Eingabe, Ausgabebereich, Help-Liste,Fehlerzeile. Reduced-Motion-Regel bleibt global.

- [ ] **Step 5: Grüne Verifikation**

Run: grep-Check aus Step 1 plus `node --check script.js`, Pure-Function-Test und DOM-Stub-Test mit echten Live-Fetches (`repos`, `contributions`, `help`, unbekannter Befehl).
Expected: alle grün, 0 Fehler.
