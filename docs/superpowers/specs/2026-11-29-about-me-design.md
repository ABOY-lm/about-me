# About-Me-Seite für @ABOY-lm — Design (Live-API)

Datum: 2026-11-29

## Intent / Warum

Eine einzelne statische Seite für Menschen, die etwas über ABOY wissen möchten.
Kein Entwickler-Dashboard, keine Zahlen-Schau — die Person steht im Vordergrund.
Der Quellcode liegt als öffentliches Repo auf dem Account, die Seite wird aber
nicht auf GitHub Pages gehostet; zunächst lokal öffnen.

## Ziele

- Ein Link erklärt kurz, wer ABOY ist, was ihn interessiert und was er baut.
- Repos und Contribution-Tabelle werden **beim Laden live von GitHub gezogen**, nicht eingebacken.
- Alle öffentlichen Repos sind gelistet und verlinkt; private Repos erscheinen nie.
- Die Contribution-Tabelle der letzten 12 Monate ist sichtbar.
- Läuft ohne Build-Schritt und ohne Backend, direkt per `file://` im Browser.
- Quellcode als öffentliches Repo `ABOY-lm/about-me`, ohne GitHub Pages.

## Nicht-Ziele

- Eingebackene Statik-Daten (`data.js` entfällt).
- GitHub Pages Hosting.
- Token im Browser, Backend/Proxy, Tracking, externe JS/CSS-Abhängigkeiten.
- Komplizierte Animationen.

## Constraints

- Profil: `https://github.com/ABOY-lm` (am 29.11.2026 von ABOYrbx umbenannt, gleiche User-ID `141421787`).
- Avatar: `https://avatars.githubusercontent.com/u/141421787?v=4`, Fallback `AB`.
- Texte auf Englisch (vom User am 29.11.2026 gewünscht); der GitHub-Bio-Satz bleibt original.
- Reines HTML/CSS/JS, keine Dependencies, kein Build.
- Live-Endpoints (beide mit `Access-Control-Allow-Origin: *`, geprüft):
  - Repos: `https://api.github.com/users/ABOY-lm/repos?per_page=100&type=owner&sort=updated`
  - Contributions: `https://github-contributions-api.jogruber.de/v4/ABOY-lm`
    (JSON, `contributions: [{date, count, level}]`, liefert 1461 Tage 2023-12-31 … 2026-12-31)
- GitHub selbst bietet keinen öffentlichen Contribution-Endpoint ohne Token — daher der Drittanbieter.
- Unauthentifiziertes GitHub-API-Rate-Limit: 60 Requests/Stunde; die Seite macht genau einen Repo-Call.
- Bei Fehlern: klare englische Fehlermeldung im jeweiligen Bereich, kein leerer Bildschirm.
- `prefers-reduced-motion: reduce` schaltet alle Bewegung ab.
- Kein Git-Repo im Ausgangsverzeichnis — Repo wird erst am Ende erstellt.

## Ansätze

1. **Statisch + Client-Fetch (gewählt).** HTML/CSS/JS liegen statisch vor, `script.js` holt
   Repos und Contributions beim Laden. Kein Build, überall deploybar, Live-Daten.
2. Eingebackene Daten per `gh` — verworfen: nicht live, wie vom User korrigiert.
3. Eigener Server-Proxy mit GitHub-Token — verworfen: Backend nötig, kein Token im Browser;
   die gewählte Seite soll ohne Backend laufen.

## Look

**Terminal-Retro (gewählt):** schwarzer Hintergrund, grüner Monospace-Text, blinkender Cursor,
dezente gestaffelte Sektions-Einblendung. Abgelehnt: Klar & warm, Dark/Dot-Matrix,
Bold editorial, Bento-Grid, Gradient & Glass.

## Inhalt (Terminal-Ausgabe)

- `whoami` — ABOY, `@ABOY-lm`, Avatar, ein Satz zu dir.
- `cat bio.txt` — originaler GitHub-Bio: „most of the code you find here is made by ai ;)"
  plus zwei kurze Absätze auf Englisch.
- `ls interests/` — Home Assistant & Smart Home, 3D-Druck (Bambu Lab), AI-Agenten,
  Cross-Platform-Apps (Swift), Self-Hosting.
- `ls repos/` — Tabelle aller öffentlichen Repos (live), Name verlinkt, Sprache, Beschreibung,
  Fork-Markierung.
- `cat contributions.txt` — Heatmap der letzten 371 Tage (53 Wochen × 7), live, 5 Grün-Stufen,
  Legende, Gesamtzahl und Zeitraum.
- `cat links` — Link zu `github.com/ABOY-lm`.

## Layout (Ergänzung 29.11.2026)

Zwei Spalten: Terminal (Chips, Eingabe, Ausgabe) links, „about me"-Karte mit Avatar,
Name und Kurztext oben rechts. Unter 860 px wird die Karte über das Terminal gestellt.
Die Eingabezeile ist sichtbar umrandet und erhält beim Laden den Fokus.

## Command-Mode (Ergänzung 29.11.2026)

- Oben klickbare Chips und eine Eingabezeile `visitor@about-me:~$`.
- Befehle: `whoami`, `bio`, `interests`, `repos`, `contributions`, `links`, `help`, `clear`.
- Enter führt den Befehl aus, Pfeil-hoch/runter blättert durch die History; Chips lösen denselben Befehl aus.
- Tippen funktioniert ohne vorherigen Klick: ein globaler Keydown-Handler leitet Zeichen, Backspace, Enter und Pfeiltasten an das Eingabefeld weiter, solange kein Modifier gedrückt ist und kein Button fokussiert ist.
- Die Ausgabe zeigt nur den gewählten Befehl, jeweils mit Echo der Eingabe.
- `help` listet alle Befehle, `clear` leert die Ausgabe, unbekannte Befehle zeigen `command not found: xyz — try help`.
- `repos` und `contributions` werden beim ersten Aufruf live geholt und im Speicher gehalten; Lade- und Fehlerzustände erscheinen in der Ausgabe.
- Statische Inhalte liegen in `<template>`-Elementen und werden per `cloneNode` eingefügt (kein `innerHTML`).

## Entscheidungen des Builders

- Heatmap-Stufen: 0 → 0; 1–3 → 1; 4–8 → 2; 9–19 → 3; ≥ 20 → 4.
- Fehlende Repo-Beschreibung → „—".
- Die Contribution-Antwort wird auf die letzten 371 Tage gefiltert und aufsteigend nach Datum sortiert.
- Ladezustand: Platzhaltertext „loading …"; Fehler: englischer Hinweis im betroffenen Bereich.
- Repo-Erstellung und Push sind vom User ausdrücklich gewünscht; kein Pages-Setup.
