# Outstanding items

Short list now. Everything else is built, wired and verified.

---

## 1. Two project screenshots

| Card | Path |
| --- | --- |
| SedOF Furnitures | `assets/img/projects/sedof.jpg` |
| Mee-Dah Publishers | `assets/img/projects/meedah.jpg` |

Both cards currently show a placeholder block. Replace the
`<div class="project-card__ph">…</div>` inside the card with:

```html
<img class="project-card__shot" src="assets/img/projects/sedof.jpg"
     alt="SedOF Furnitures storefront" loading="lazy" />
```

Or send me the URLs once they're deployed and I'll capture them - that's how
the other seven screenshots on the page were made.

## 2. If you swap the hero photo again

The site uses `assets/img/al-amin-hero.png`, generated from
`images/portfolio-img.png` - **not a straight copy**. The raw cutout's subject
sits at 44% across its canvas, not 50%, so dropping it in unmodified leaves
him visibly left of the glowing ring. It was shifted 25px right so the
subject's centre is the canvas centre.

`assets/img/al-amin-avatar.png` is a separate square crop of the head and
shoulders, used only for the circle on the CV. A full-body cutout in a circle
can't be centred reliably with `object-position` alone.

Send me the new cutout and I'll redo both. Doing it by hand means measuring
the subject's alpha bounding box first.

## 3. Signature image (optional, cosmetic)

`assets/img/signature.png` - a transparent PNG of your signature, shown under
the About reel. It removes itself silently when the file is absent, so the
page looks finished either way.

## 4. Your mobile stack is missing (please read)

The site, the CV and the portfolio PDF now say you build **mobile apps people
download from Google Play and the App Store**. Your skills section lists:

> React, Next.js, Vue, HTML/CSS, Tailwind, JavaScript, TypeScript, Go, Node.js,
> Laravel, MySQL, PostgreSQL, REST APIs, Auth, Git, Figma, Postman, VS Code,
> Vercel, Docker, Blender, Photoshop, Illustrator, CorelDRAW, Adobe Animate

There is no mobile framework anywhere in it. A technical client will read the
claim, look at the stack, and spot the gap in about four seconds.

**Tell me what you actually build mobile apps with** and I'll add it to the
skills grid, the tech marquee and the CV: React Native, Flutter, Kotlin, Swift,
Expo, or something else. I have not guessed, because guessing your stack is
exactly the kind of thing that falls apart on a call.

If the honest answer is that mobile is something ALCHIVON takes on as a team
rather than you personally, say so and I'll word it that way instead.

## 5. Decisions for you

**Whose demos are whose - settled.** alchivon.com lists seven demos. Three are
yours: Aurora Bistro (restaurant), Elevate Summit (conference), Prime Estates
(real estate). The other four - MediCare, LexFord Law, CreativeForge and
FitElite - are your partner's builds.

I had earlier suggested adding all seven to your portfolio. **Don't.** Your
site and CV name only your three. The company profile still lists all seven,
which is correct - that document speaks for ALCHIVON, not for you personally.

**The About video is HubSpot's.** It's on-topic and HubSpot is a neutral,
globally trusted marketing brand, so citing them lends credibility instead of
sending your prospects to a rival Nigerian agency. But it does have a
presenter talking, which is not what you asked for. I searched properly -
YouTube search, not guesswork - and every video that actually answers "why
does my business need a website" has a person delivering it. A music-only
motion piece on that exact topic does not appear to exist as a real,
embeddable video.

If you find one you like, changing it is one attribute. See below.

---

# Changing the About video

In `index.html`, on the `<button class="about__video">`:

- `data-yt` - the 11-character YouTube ID (from `youtube.com/watch?v=THIS`)
- `data-title` and the `aria-label`
- the two caption lines: the headline, and `Video by CHANNEL · plays on YouTube`

Then drop a 1120×630 poster at `assets/img/about-video-poster.jpg`.

Nothing is requested from Google until someone presses play. **Keep the credit
line** - it is what stops a visitor reading someone else's video as your work.

The best version of this is still a 60-second reel of your own builds with
music over it. ALCHIVON can shoot that in an afternoon and it would beat
anything borrowed.

---

# Re-exporting the documents

Sources live in `CV/cv.html`, `docs/portfolio.html` and
`docs/company-profile.html`. Edit those, never the PDFs.

**In a browser:** open the HTML, Ctrl+P → Save as PDF → A4 → margins **None**
→ **Background graphics ON** (without it the dark pages print white). Save
over the file in `assets/docs/`.

**From a terminal** (what I used - needs the page served over http, not
opened from disk, or the web fonts won't load):

```
python -m http.server 8901
chrome --headless=new --no-pdf-header-footer --virtual-time-budget=15000 \
       --print-to-pdf="assets/docs/cv.pdf" "http://127.0.0.1:8901/CV/cv.html"
```

`docs/company-profile.html` has **no** yellow-flagged gaps left. Page 4 is
complete: both founder bios, Registration No. 9577449, and a "How we work"
card in place of the office address.

**Two Chrome gotchas when re-exporting from a terminal.** Both fail the same
silent way: Chrome prints its own `ERR_CONNECTION_REFUSED` error page as a
~50 KB **one-page** PDF that overwrites the real document, and the command
still reports success. Always check the output is ~870 KB and 4 pages.

1. Pass `--no-proxy-server`. Without it Chrome tries the system proxy and
   never reaches your local server, even though `curl` and the browser can.
2. Keep `--user-data-dir` short, e.g. `C:\Temp\cprof`. A long path makes
   Chrome fail to create its cache directory ("filename or extension is too
   long") and bail out.

---

# Already delivered

- Copy says **web/app developer** throughout - site, CV, both PDFs
- Hero photo enlarged; stats bar overlaps its lower edge on desktop
- Live work reel in the hero: five deployed sites, auto-cycling, each a link
- Scroll indicator restored, sitting above the stats bar
- About section holds the video, stretched to the full height of the text
  column beside it and letterboxed over a blurred fill so nothing is cropped
- Testimonial carries BLVCKMRKT's real logo instead of initials
- CV lists demo builds as one line, so it needs no edit when you build more
- CV gained **What I Build** and **Availability** in the sidebar and
  **How I Work** in the main column - the two blank areas are gone
- "More About Me" opens a full bio modal, and now carries the long-form
  About copy that used to sit on the page

**Mobile hero, rebuilt:**
- Portrait on top, headline and buttons underneath
- The rotating 3D wireframe globe now renders on phones. It used to be switched
  off below 900px; it is re-aimed and scaled to the narrow frustum instead
- The stats strip (03 / 20+ / 200L) breaks the bottom edge of the portrait,
  doing the same job the page-level stats bar does on desktop
- The work reel is hidden on phones - the Projects grid shows the same builds
  larger, a screen later
- Nine project cards, each grid row a single status: live / demos / in build
- Real screenshots of BLVCKMRKT, ALCHIVON, Aurora, Elevate Summit, Prime Estates
- Tommiwa's testimonial published
- Real vendor logos in the tech marquee, stored locally in `assets/img/tech/`
- Call vs WhatsApp numbers separated, and every `wa.me` link corrected
- CV rebuilt icon-for-icon against `CV/CV-template.png`, schools filled in
- Portfolio PDF (4 pages) and ALCHIVON Company Profile (4 pages) built
- **BLVCKMRKT's URL corrected** - see the warning below
- Verified: zero horizontal overflow at 320 / 360 / 390 / 414 / 480 / 600 /
  768 / 900 / 1024 / 1280, measured inside real fixed-width iframes

**How to re-run the responsive check.** Chrome enforces a minimum window width
on Windows, so `--window-size=390` lays the page out at ~500px and crops the
screenshot - it looks catastrophically broken when it isn't. Measure inside an
iframe instead, and when listing offending elements do **not** skip elements
inside an `overflow-x: hidden` ancestor: `body` has exactly that, so the filter
excludes the whole page and always reports "clean".

---

# Two warnings

**1. `blvckmrkt.com` is not your client's site.** It has no working server -
the name resolves to parked AWS addresses. The live BLVCKMRKT is
**`blvckmrktng.com`**, which is also what alchivon.com links to. Every
reference has been corrected. Worth checking wherever else you've published
the old one.

**2. `index.html` was overwritten once during an earlier build** by an editor
saving a stale copy over it. If you keep it open in VS Code, close the tab or
revert before editing - a save can wipe newer changes.
