# about-me

Eine kleine statische About-Me-Seite für **ABOY** (`github.com/ABOY-lm`) im Terminal-Look.
Repos und Contribution-Heatmap werden beim Laden **live** geholt — es gibt keine eingebackenen
Daten und keinen Build-Schritt.

## Dateien

- `index.html` — Struktur und Inhalte
- `styles.css` — Terminal-Theme, Responsive-Layout, Reduced Motion
- `script.js` — Live-Fetch und Rendering

## Lokal starten

Die Seite braucht einen lokalen Server, damit der Browser die API-Anfragen erlaubt:

```bash
python3 -m http.server 8000
```

Dann `http://localhost:8000` öffnen. `index.html` direkt per `file://` zu öffnen kann je nach
Browser an CORS scheitern.

## Live-Daten

- Repos: `https://api.github.com/users/ABOY-lm/repos?per_page=100&type=owner&sort=updated`
- Contributions: `https://github-contributions-api.jogruber.de/v4/ABOY-lm`

Ohne GitHub-Token gilt für die REST-API ein Limit von 60 Anfragen pro Stunde. Die Seite
macht pro Aufruf genau eine Repo-Anfrage. Nur Repos mit `visibility: public` werden gezeigt.
Fällt eine API aus, erscheint eine deutsche Fehlermeldung im jeweiligen Abschnitt.

## Hosting

Dieses Repo ist öffentlich, es ist **kein** GitHub Pages eingerichtet. Die Dateien können
unverändert auf einen beliebigen statischen Hoster oder einen eigenen Server kopiert werden.
