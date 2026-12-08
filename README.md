# A Preferred Learning Future for In-House Counsel

Interactive site for DBA 8122 (Human Learning × AI), Babson College, Fall 2026.
It presents a 3–5 year preferred learning future for in-house corporate counsel
at a small commercial real estate company.

## Structure

| File | What it is |
|---|---|
| `index.html` | Main page: persona, learning, context, AI capabilities, preferred future, stakes, risks, assumptions |
| `sources.html` | Linked sources and where each one is used |
| `discuss.html` | Discussion board (name + comment) |
| `css/site.css` | Shared styles (light and dark mode) |
| `js/main.js` | Home-page interactions (capability explorer, timeline, stakes toggle) |
| `js/board.js` | Discussion board. Storage sits behind `BoardStore`, which uses localStorage until a backend is connected |

Plain static HTML/CSS/JS, so there is no build step.

## Run locally

```
python -m http.server 8766
```

## Deploy

Vercel → Add New Project → import this GitHub repo → Framework preset **Other**,
no build command, output directory `.` (root). Every push to `main` redeploys.

## To do

- Add the welcome video embed (placeholder in `index.html`, `#welcome-video`).
- Add the AI-generated persona photo (`.avatar` in `index.html`).
- Connect the discussion board to a shared backend (replace `BoardStore.list` / `BoardStore.add`).
