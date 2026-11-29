# about-me

A small static about-me page for **ABOY** (`github.com/ABOY-lm`) in a terminal look.
Repos and the contribution heatmap are fetched **live** on load — there is no baked-in
data and no build step.

## Files

- `index.html` — structure and content
- `styles.css` — terminal theme, responsive layout, reduced motion
- `script.js` — live fetch and rendering

## Run locally

The page needs a local server so the browser allows the API requests:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Opening `index.html` directly via `file://` may fail
with CORS depending on the browser.

## Live data

- Repos: `https://api.github.com/users/ABOY-lm/repos?per_page=100&type=owner&sort=updated`
- Contributions: `https://github-contributions-api.jogruber.de/v4/ABOY-lm`

Without a GitHub token the REST API allows 60 requests per hour. The page makes exactly
one repo request per load. Only repos with `visibility: public` are shown. If an API
fails, an error message appears in the affected section.

## Hosting

This repo is public; **GitHub Pages is not enabled**. The files can be copied unchanged
to any static host or your own server.
