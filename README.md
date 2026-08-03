# Al-Amin Balogun · Portfolio

Personal portfolio for **Al-Amin Balogun**, Co-Founder, Co-CEO and CTO of
[ALCHIVON](https://alchivon.com). Web and mobile app developer.

**Live:** [portfolio-alamin.alchivon.com](https://portfolio-alamin.alchivon.com)

## Stack

No framework, no build step, no package manager. Open `index.html` in a browser
and it runs.

- Plain HTML
- One external stylesheet, `css/styles.css`
- Vanilla JavaScript, `js/main.js`
- [Three.js](https://threejs.org) from a CDN via an import map, for the rotating
  wireframe globe behind the hero portrait

The import map is inline in `index.html`, which is what lets the Three.js module
resolve when the page is opened straight off disk rather than served.

## Layout

```
index.html            the whole page
css/styles.css        design system and every component
js/main.js            reel, modal, marquee, scroll effects, Three.js scene
assets/img/           portraits, project screenshots, vendor logos
assets/docs/          generated PDFs, do not edit these directly
CV/cv.html            source for assets/docs/cv.pdf
docs/portfolio.html   source for assets/docs/portfolio.pdf
docs/company-profile.html   source for assets/docs/company-profile.pdf
ASSETS-TODO.md        what is still outstanding, and how to rebuild the PDFs
```

## The PDFs

The three PDFs in `assets/docs/` are generated from the HTML sources listed
above. **Edit the HTML, never the PDF.**

In a browser: open the HTML, Ctrl+P, Save as PDF, A4, margins **None**,
**Background graphics on**. Without background graphics the dark pages print
white.

From a terminal, the exact flags and the two silent failure modes to watch for
are documented in `ASSETS-TODO.md`.

## Design system

Locked, and applied consistently across the site, the CV and both PDFs.

| Token | Value |
| --- | --- |
| Background | `#030303` |
| Card | `#0B0F14` |
| Primary | `#12D8FF` |
| Secondary | `#0B6CFF` |
| Muted text | `#A7A7A7` |
| Headings | Space Grotesk |
| Body | Inter |

## Contact

- [portfolio-alamin.alchivon.com](https://portfolio-alamin.alchivon.com)
- [baloalamin27@gmail.com](mailto:baloalamin27@gmail.com)
- [github.com/Alamin-Balogun](https://github.com/Alamin-Balogun)
