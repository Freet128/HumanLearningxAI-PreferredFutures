# A Preferred Learning Future for In-House Counsel

Interactive site for DBA 8122 (Human Learning × AI), Babson College, Fall 2026.
It presents a 3–5 year preferred learning future for in-house corporate counsel
at a small commercial real estate company.

## Structure

| File | What it is |
|---|---|
| `index.html` | Main page: persona, learning, context, AI capabilities, preferred future, stakes, risks, assumptions |
| `sources.html` | Linked sources and where each one is used |
| `discuss.html` | Discussion board (name + comment, replies). The synthetic respondents' posts are hard-coded in the page between `SEED:START` / `SEED:END` |
| `synthetic.html` | Five synthetic respondent profiles, method, and at-a-glance table |
| `css/site.css` | Shared styles (light and dark mode) |
| `js/main.js` | Home-page interactions: menu, tab highlighting, panel toggles (content itself is in the HTML) |
| `js/board.js` | Discussion board. Storage sits behind `BoardStore`, which uses localStorage until a backend is connected |
| `llms.txt` | Plain-text version of all content, organized by assignment requirement, for AI readers |
| `robots.txt`, `sitemap.xml` | Crawler access and page list |
| `images/` | Persona portrait |

All content is in the HTML; JavaScript only switches panels, so the site reads fully without it.
When changing CSS or JS, bump the `?v=` number on the asset links so browsers fetch the new file.

Plain static HTML/CSS/JS, so there is no build step.

## Run locally

```
python -m http.server 8766
```

## Deploy

Vercel → Add New Project → import this GitHub repo → Framework preset **Other**,
no build command, output directory `.` (root). Every push to `main` redeploys.

## To do

- Welcome video: `media/welcome.mp4` (compressed from the 265 MB original with ffmpeg: H.264 CRF 24, AAC 128k, faststart) and poster `media/welcome-poster.jpg`.
- Connect the discussion board to a shared backend (replace `BoardStore.list` / `BoardStore.add`).
