/* ============================================================
   AL-AMIN - Portfolio interactions
   No framework, no build step. Everything degrades to a
   readable static page if JS or WebGL is unavailable.
   ============================================================ */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $  = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

  /* ---------- Placeholder art for assets not yet supplied ----------
     Marked, obviously synthetic, and replaced the moment a real file
     lands at the path the markup already points to. */
  const SILHOUETTE =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 380'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%231b2735'/%3E%3Cstop offset='1' stop-color='%230a1018'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath fill='url(%23g)' d='M150 44c30 0 53 24 53 56 0 22-8 41-21 53 41 14 69 44 79 84 4 16 6 34 6 52H33c0-18 2-36 6-52 10-40 38-70 79-84-13-12-21-31-21-53 0-32 23-56 53-56z'/%3E%3C/svg%3E";
  const SILHOUETTE_WIDE =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%2312202e'/%3E%3Cstop offset='1' stop-color='%23070b10'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='300' fill='url(%23g)'/%3E%3Cpath fill='%231d2c3d' d='M200 96c19 0 34 15 34 34 0 14-5 26-14 33 26 9 44 28 50 53 3 10 4 21 4 32H126c0-11 1-22 4-32 6-25 24-44 50-53-9-7-14-19-14-33 0-19 15-34 34-34z'/%3E%3C/svg%3E";

  function markPlaceholder(img, src, label) {
    img.src = src;
    img.setAttribute("data-placeholder", "");
    const holder = img.closest(".holo, .about__media");
    if (!holder || holder.querySelector(".ph-tag, .holo__tag")) {
      if (holder) holder.classList.add("is-placeholder");
      return;
    }
    holder.classList.add("is-placeholder");
    const tag = document.createElement("span");
    tag.className = "ph-tag";
    tag.textContent = label;
    holder.appendChild(tag);
  }

  $$("img[data-fallback]").forEach((img) => {
    const wide = img.dataset.fallback === "silhouette-wide";
    const apply = () => markPlaceholder(img, wide ? SILHOUETTE_WIDE : SILHOUETTE, "Placeholder - real photo pending");
    img.addEventListener("error", apply, { once: true });
    /* Already failed before this script ran (cached 404 / file:// miss). */
    if (img.complete && img.naturalWidth === 0) apply();
  });

  /* ---------- Year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Nav: scrolled state ---------- */
  const nav = $("#nav");
  const onScroll = () => { if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 20); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Nav: mobile menu ---------- */
  const navToggle = $("#navToggle");
  const navLinks = $("#navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navLinks.classList.contains("is-open")) {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* ---------- Nav: scroll spy ---------- */
  const sections = $$("main section[id]");
  const linkFor = {};
  $$("#navLinks a").forEach((a) => {
    const id = a.getAttribute("href").slice(1);
    if (id) linkFor[id] = a;
  });
  if (sections.length && "IntersectionObserver" in window) {
    /* Several sections can straddle the band at once. Rather than letting
       whichever entry the callback happens to process last win, keep the set
       of visible sections and highlight the one nearest the top of the band. */
    const inView = new Set();
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) inView.add(en.target);
          else inView.delete(en.target);
        });

        let best = null, bestDist = Infinity;
        inView.forEach((el) => {
          const d = Math.abs(el.getBoundingClientRect().top - 140);
          if (d < bestDist) { bestDist = d; best = el; }
        });
        if (!best) return;

        const active = linkFor[best.id];
        Object.values(linkFor).forEach((l) => l.classList.remove("is-active"));
        if (active) active.classList.add("is-active");
      },
      { rootMargin: "-10% 0px -55% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ============================================================
     TEXT ANIMATION PRIMITIVES
     ============================================================ */

  /* Split into words (so wrapping stays natural) then characters. */
  function splitChars(el) {
    const text = el.dataset.text || el.textContent;
    el.textContent = "";
    const chars = [];
    text.split(/(\s+)/).forEach((token) => {
      if (!token) return;
      if (/^\s+$/.test(token)) { el.appendChild(document.createTextNode(token)); return; }
      const word = document.createElement("span");
      word.className = "word";
      for (const ch of token) {
        const span = document.createElement("span");
        span.className = "char";
        span.textContent = ch;
        word.appendChild(span);
        chars.push(span);
      }
      el.appendChild(word);
    });
    return chars;
  }

  function revealChars(chars, step = 28) {
    chars.forEach((c, i) => { c.style.animationDelay = i * step + "ms"; c.classList.add("is-in"); });
    return chars.length * step + 600;
  }

  /* Typing effect across a list of segments, in document order.
     Segments keep their own styling (the gradient word stays gradient).

     Driven by elapsed time on rAF rather than a chain of setTimeouts. Two
     reasons: background tabs throttle timers to ~1s, which stretched a 1.5s
     reveal into a minute and let the safety-net finisher collide with it; and
     because each frame rewrites state from scratch rather than appending, the
     whole thing is idempotent - running it twice can't double the text. */
  let heroTextSettled = false;

  function typeSegments(segs, charsPerSecond, done) {
    const caret = document.createElement("span");
    caret.className = "type-caret";
    caret.setAttribute("aria-hidden", "true");

    const full = segs.map((s) => s.dataset.text || s.textContent);
    const total = full.reduce((n, t) => n + t.length, 0);
    const duration = (total / charsPerSecond) * 1000;
    segs.forEach((s) => { s.textContent = ""; });

    let start = null;
    function frame(now) {
      if (heroTextSettled) { caret.remove(); return; }
      if (start === null) start = now;

      const p = Math.min((now - start) / duration, 1);
      const shown = Math.round(total * p);

      let placed = 0, active = segs[0];
      for (let i = 0; i < segs.length; i++) {
        const take = Math.max(0, Math.min(full[i].length, shown - placed));
        const text = full[i].slice(0, take);
        if (segs[i].textContent !== text) segs[i].textContent = text;
        if (take > 0) active = segs[i];
        placed += full[i].length;
      }
      if (p < 1) {
        active.appendChild(caret);
        requestAnimationFrame(frame);
      } else {
        caret.remove();
        heroTextSettled = true;
        if (done) done();
      }
    }
    requestAnimationFrame(frame);
  }

  /* ============================================================
     HERO LOAD SEQUENCE
     black screen → portrait → label (letter by letter)
     → headline (typing) → floating cards
     ============================================================ */
  const boot = $("#boot");
  const holo = $("#holo");
  const heroLabel = $("#heroLabel");
  const heroTitle = $("#heroTitle");
  const heroSegs = heroTitle ? $$("[data-text]", heroTitle) : [];
  const orbits = $$(".orbit");
  const heroSeq = $$(".hero__inner .seq");

  /* Screen readers get the finished headline immediately - they should not
     have to wait out a decorative typing animation. */
  if (heroTitle) {
    const full = heroSegs.map((s) => s.dataset.text || "").join("");
    heroTitle.setAttribute("aria-label", full);
    heroSegs.forEach((s) => s.setAttribute("aria-hidden", "true"));
  }

  /* Jump straight to the finished state. Setting heroTextSettled first stops
     any in-flight typing loop, so the two can never write over each other. */
  function finishHero() {
    heroTextSettled = true;
    document.body.classList.add("is-booted");
    heroSeq.forEach((el) => el.classList.add("is-in"));
    if (holo) holo.classList.add("is-in");
    heroSegs.forEach((s) => { s.textContent = s.dataset.text || s.textContent; });
    orbits.forEach((o) => o.classList.add("is-in"));
  }

  /* Must run exactly once. The `load` event can land after the fallback timer
     when the Three.js CDN or Google Fonts are slow, and two concurrent typing
     loops writing into the same element interleave into doubled words. */
  let heroStarted = false;

  function runHeroSequence() {
    if (heroStarted) return;
    heroStarted = true;

    if (boot) boot.classList.add("is-done");
    document.body.classList.add("is-booted");

    if (reduceMotion) { finishHero(); return; }

    /* 1 - portrait fades up out of the particle field */
    setTimeout(() => { if (holo) holo.classList.add("is-in"); }, 140);

    /* 2 - label, letter by letter */
    let labelDone = 900;
    if (heroLabel) {
      setTimeout(() => {
        heroLabel.classList.add("is-in");
        const chars = splitChars(heroLabel);
        revealChars(chars, 22);
      }, 420);
      labelDone = 420 + heroLabel.textContent.length * 22;
    }

    /* 3 - headline types itself in */
    setTimeout(() => {
      if (!heroSegs.length || heroTextSettled) return;
      typeSegments(heroSegs, 38, () => {
        /* 4 - the cards arrive once the sentence has landed */
        orbits.forEach((o, i) => setTimeout(() => o.classList.add("is-in"), i * 90));
      });
    }, Math.min(labelDone + 180, 1500));

    /* 5 - supporting copy and buttons ride in under the headline */
    heroSeq.forEach((el, i) => setTimeout(() => el.classList.add("is-in"), 520 + i * 120));

    /* Safety net: if anything above throws or stalls, nothing stays invisible. */
    setTimeout(finishHero, 6000);
  }

  if (document.readyState === "complete") {
    setTimeout(runHeroSequence, 60);
  } else {
    window.addEventListener("load", () => setTimeout(runHeroSequence, 60));
    /* Slow connection - don't hold a black screen hostage to a font or a CDN. */
    setTimeout(runHeroSequence, 1400);
  }

  /* ---------- CTA headline: letter by letter on scroll ---------- */
  const ctaTitle = $("#ctaTitle");
  if (ctaTitle && "IntersectionObserver" in window) {
    const segs = $$("[data-text]", ctaTitle);
    const label = segs.map((s) => s.dataset.text).join(" ");
    ctaTitle.setAttribute("aria-label", label);
    if (reduceMotion) {
      segs.forEach((s) => { s.textContent = s.dataset.text; });
    } else {
      const all = [];
      segs.forEach((s) => { s.setAttribute("aria-hidden", "true"); all.push(...splitChars(s)); });
      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          revealChars(all, 24);
          obs.unobserve(en.target);
        });
      }, { threshold: 0.4 });
      io.observe(ctaTitle);
    }
  }

  /* ============================================================
     SCROLL REVEALS
     ============================================================ */
  /* A reveal must never be the reason content is missing.
     Two independent paths get an element to its visible state:
       1. IntersectionObserver, which gives the nice staggered entrance;
       2. a scroll/load position check, which does not depend on the rendering
          pipeline running at all.
     Observer callbacks are delivered during the rendering steps, so a
     backgrounded tab or a frozen renderer never fires them - path 2 covers
     that, and the `is-settled` timer pins the end state in case the transition
     itself never plays. */
  const revealables = $$(".reveal-up, .stagger");
  let pending = revealables.length;

  function reveal(el) {
    if (el.classList.contains("is-in")) return;
    el.classList.add("is-in");
    pending--;
    /* Longest stagger delay (420ms) plus its 520ms transition. */
    setTimeout(() => el.classList.add("is-settled"), 1200);
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          reveal(en.target);
          obs.unobserve(en.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    revealables.forEach((el) => io.observe(el));

    let lastSweep = 0;
    const sweep = () => {
      if (pending <= 0) return;
      const now = Date.now();
      if (now - lastSweep < 150) return;
      lastSweep = now;
      revealables.forEach((el) => {
        if (el.classList.contains("is-in")) return;
        if (el.getBoundingClientRect().top < window.innerHeight) reveal(el);
      });
    };
    window.addEventListener("scroll", sweep, { passive: true });
    window.addEventListener("resize", sweep, { passive: true });
    if (document.readyState === "complete") sweep();
    else window.addEventListener("load", sweep);
  } else {
    revealables.forEach((el) => el.classList.add("is-in", "is-settled"));
  }

  /* ============================================================
     COUNT-UP STATS
     ============================================================ */
  /* data-pad="2" keeps a single-digit figure sitting on the same optical weight
     as its neighbours in the bar - "03" rather than a lonely "3". */
  function statFinal(el) {
    const pad = parseInt(el.dataset.pad, 10) || 0;
    return String(el.dataset.count).padStart(pad, "0") + (el.dataset.suffix || "");
  }

  function countUp(el) {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || "";
    const pad = parseInt(el.dataset.pad, 10) || 0;
    const fmt = (n) => String(n).padStart(pad, "0") + suffix;
    if (isNaN(target)) return;
    if (reduceMotion) { el.textContent = fmt(target); return; }

    const dur = 1500;
    /* Anchored to the first frame's own timestamp, not to performance.now().
       A rAF callback is handed the time the frame's rendering *began*, which
       can be earlier than a performance.now() taken moments before scheduling
       it - comparing the two produced a negative elapsed time and counted the
       stats down into the negatives. The clamp is belt and braces. */
    let start = null;
    const step = (now) => {
      if (start === null) start = now;
      const p = Math.min(Math.max((now - start) / dur, 0), 1);
      const eased = 1 - Math.pow(1 - p, 3);      // easeOutCubic
      el.textContent = fmt(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);

    /* rAF is suspended outright in a backgrounded or occluded tab, so `step`
       may never run even once and the figure would sit on its "0" placeholder.
       Timers are only throttled, not suspended, so this always lands. It writes
       the same value the animation ends on, which makes it a no-op when the
       animation did play. */
    setTimeout(() => {
      const done = statFinal(el);
      if (el.textContent !== done) el.textContent = done;
    }, dur + 600);
  }

  const statNums = $$(".stat__num[data-count]");
  const statsRun = new WeakSet();

  function runStat(el) {
    if (statsRun.has(el)) return;
    statsRun.add(el);
    countUp(el);
  }

  if (statNums.length) {
    /* Two independent paths, same reasoning as the reveals: the observer gives
       the nice count when the bar scrolls into view, and the position sweep
       covers the cases the observer cannot see - a deep link straight past the
       bar, a restored scroll position, or a load in a background tab. */
    if ("IntersectionObserver" in window) {
      const statIO = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            runStat(en.target);
            obs.unobserve(en.target);
          });
        },
        { threshold: 0.6 }
      );
      statNums.forEach((n) => statIO.observe(n));
    }

    const statSweep = () => {
      const h = window.innerHeight || document.documentElement.clientHeight;
      statNums.forEach((n) => {
        if (statsRun.has(n)) return;
        const r = n.getBoundingClientRect();
        if (r.top < h * 0.92 && r.bottom > 0) runStat(n);
      });
    };
    ["scroll", "resize", "load"].forEach((e) =>
      window.addEventListener(e, statSweep, { passive: true })
    );
    document.addEventListener("visibilitychange", statSweep);
    statSweep();
  }

  /* ============================================================
     TIMELINES (Journey + Work Process)
     The line sweeps left to right and each node lights as it passes.
     ============================================================ */
  function wireTimeline(wrapId, fillId) {
    const wrap = $("#" + wrapId);
    const fill = $("#" + fillId);
    if (!wrap || !fill || !("IntersectionObserver" in window)) return;

    const steps = $$(".tl-step", wrap);
    const DURATION = 1600;

    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          fill.style.width = "100%";
          steps.forEach((s, i) => {
            const at = reduceMotion ? 0 : (i / Math.max(steps.length - 1, 1)) * DURATION;
            setTimeout(() => s.classList.add("is-lit"), at);
          });
          obs.unobserve(en.target);
        });
      },
      { threshold: 0.3 }
    );
    io.observe(wrap);
  }
  wireTimeline("journeyTimeline", "journeyFill");
  wireTimeline("processTimeline", "processFill");

  /* ============================================================
     SKILL LEVEL DOTS
     ============================================================ */
  $$(".skill-dots").forEach((holder) => {
    const level = Math.max(0, Math.min(5, parseInt(holder.dataset.level, 10) || 0));
    holder.innerHTML = "";
    for (let i = 0; i < 5; i++) {
      const dot = document.createElement("i");
      if (i < level) dot.className = "on";
      holder.appendChild(dot);
    }
  });

  /* ============================================================
     INFINITE MARQUEES
     The track translates -50%, so its content must be duplicated
     exactly once for the loop to be seamless.
     ============================================================ */
  ["#testiTrack", "#stackTrack"].forEach((sel) => {
    const track = $(sel);
    if (!track || track.dataset.cloned) return;
    const clone = track.cloneNode(true);
    Array.from(clone.children).forEach((child) => {
      child.setAttribute("aria-hidden", "true");
      /* Duplicated interactive content must not be reachable by keyboard. */
      $$("a, button", child).forEach((el) => el.setAttribute("tabindex", "-1"));
      track.appendChild(child);
    });
    track.dataset.cloned = "1";
  });

  /* ============================================================
     CERTIFICATE LIGHTBOX
     ============================================================ */
  const lightbox = $("#lightbox");
  const lbPanel = $("#lightboxPanel");
  const lbBody = $("#lightboxBody");
  const lbTitle = $("#lightboxTitle");
  const lbClose = $("#lightboxClose");
  let lastFocus = null;

  function openLightbox(src, title, file) {
    if (!lightbox) return;
    lastFocus = document.activeElement;
    lbTitle.textContent = title;
    lbBody.innerHTML = "";

    /* The original PDF, when there is one. A rendered JPEG proves nothing on
       its own; the downloadable original is what makes the claim checkable. */
    const orig = file
      ? '<a class="lightbox__orig" href="' + file + '" target="_blank" rel="noopener">' +
        "Download the original PDF</a>"
      : "";

    const img = new Image();
    img.alt = title;
    img.onload = () => { lbBody.innerHTML = ""; lbBody.appendChild(img); lbBody.insertAdjacentHTML("beforeend", orig); };
    img.onerror = () => {
      lbBody.innerHTML =
        '<div class="lightbox__empty">' +
        '<span class="icon-box" data-icon="cert" aria-hidden="true"></span>' +
        "<p>This certificate hasn't been uploaded yet. Drop the scan at " +
        "<code>" + src + "</code> and it will appear here automatically.</p>" +
        "</div>" + orig;
    };
    img.src = src;

    lightbox.hidden = false;
    /* Reading a layout property flushes styles, which gives the transition a
       starting state to animate from. This used to wait for the next animation
       frame instead - but rAF is suspended outright in a backgrounded or
       occluded tab, and the dialog would then un-hide at opacity 0 while still
       trapping focus and locking page scroll: an invisible modal the page
       appears to freeze behind. A style flush is synchronous and can't stall. */
    void lightbox.offsetWidth;
    lightbox.classList.add("is-open");
    /* Second flush before focusing. `.lightbox` is visibility:hidden until
       `is-open` lands, and focus() on a visibility:hidden element is silently
       ignored - which would leave a keyboard user's focus outside a dialog
       whose Tab handler assumes it is inside. */
    void lightbox.offsetWidth;
    lbClose.focus();
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(() => { lightbox.hidden = true; lbBody.innerHTML = ""; }, 240);
    if (lastFocus) lastFocus.focus();
  }

  $$(".cert-card[data-cert]").forEach((card) => {
    card.addEventListener("click", () =>
      openLightbox(card.dataset.cert, card.dataset.certTitle || "Certificate", card.dataset.certFile));
  });
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  }
  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") { closeLightbox(); return; }
    /* Keep focus inside the dialog while it is open. */
    if (e.key === "Tab") {
      const focusables = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', lbPanel);
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ============================================================
     HERO WORK REEL
     Cross-fades real captures of the sites that are live now.
     Lives in the hero, floating beside the portrait.
     ============================================================ */
  const reel = $("#workReel");
  if (reel) {
    const slides = $$(".reel__slide", reel);
    const dots = $("#reelDots");
    const urlEl = $("#reelUrl"), labelEl = $("#reelLabel"), noteEl = $("#reelNote");
    let idx = 0, timer = null, paused = false;

    const show = (n) => {
      idx = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
      const s = slides[idx];
      if (urlEl) urlEl.textContent = s.dataset.url || "";
      if (labelEl) labelEl.textContent = s.dataset.label || "";
      /* data-note carries an HTML entity for the separator, so it has to be
         written as markup rather than text. It is authored in this file, not
         user input. */
      if (noteEl) noteEl.innerHTML = s.dataset.note || "";
      $$(".reel__dot", dots).forEach((d, i) =>
        d.setAttribute("aria-selected", i === idx ? "true" : "false"));
    };

    if (dots) {
      slides.forEach((s, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "reel__dot";
        b.setAttribute("role", "tab");
        b.setAttribute("aria-selected", i === 0 ? "true" : "false");
        b.setAttribute("aria-label", "Show " + (s.dataset.label || "slide " + (i + 1)));
        b.addEventListener("click", () => { show(i); restart(); });
        dots.appendChild(b);
      });
    }

    /* A timer, not rAF: rAF is suspended outright in a backgrounded tab, and a
       reel that silently stops the moment someone switches tabs is the same
       class of bug already fixed twice on this page. Timers only throttle.

       Self-scheduling setTimeout rather than setInterval, because a throttled
       setInterval fires its missed ticks back-to-back on resume - the reel
       would rip through four slides in a few hundred milliseconds, stacking
       cross-fades on top of each other. */
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function restart() {
      clearTimeout(timer);
      if (still) return;                 /* one frame, held - no motion at all */
      const tick = () => {
        if (!paused) show(idx + 1);
        timer = setTimeout(tick, 3600);
      };
      timer = setTimeout(tick, 3600);
    }
    reel.addEventListener("mouseenter", () => { paused = true; });
    reel.addEventListener("mouseleave", () => { paused = false; });
    /* Pause while a keyboard user is reading a frame, or the link they are
       about to activate will change under them. */
    reel.addEventListener("focusin", () => { paused = true; });
    reel.addEventListener("focusout", () => { paused = false; });
    show(0);
    restart();
  }

  /* ============================================================
     ABOUT VIDEO - click-to-load facade
     Inactive by default: the reel above occupies this slot. Kept
     wired so switching to a YouTube video is a markup-only change.
     Nothing is requested from Google until the user presses play.
     ============================================================ */
  const videoBtn = $(".about__video");
  if (videoBtn) {
    videoBtn.addEventListener("click", () => {
      const id = videoBtn.dataset.yt;
      if (!id) return;

      /* Opened straight from the filesystem the page origin is "null", and
         YouTube refuses to frame itself into one - the embed would render a
         permanent "Video unavailable" panel with no way to detect it from
         here (the iframe is cross-origin, so load errors are invisible).
         Locally we therefore hand off to a real tab, which always works. */
      if (location.protocol === "file:") {
        window.open("https://www.youtube.com/watch?v=" + encodeURIComponent(id),
                    "_blank", "noopener");
        return;
      }

      const frame = document.createElement("iframe");
      frame.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) +
                  "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
      frame.title = videoBtn.dataset.title || "Video";
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; " +
                    "gyroscope; picture-in-picture; web-share";
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.allowFullscreen = true;
      videoBtn.replaceWith(frame);
      frame.focus();
    });
  }

  /* ============================================================
     ABOUT ME MODAL
     Same open/close choreography as the certificate lightbox - two
     synchronous style flushes rather than a rAF, because rAF never
     fires in a backgrounded tab and focus() is ignored while the
     dialog is still computed visibility:hidden.
     ============================================================ */
  const aboutModal = $("#aboutModal");
  const aboutPanel = $("#aboutModalPanel");
  const aboutClose = $("#aboutModalClose");
  let aboutLastFocus = null;

  function openAbout() {
    if (!aboutModal) return;
    aboutLastFocus = document.activeElement;
    aboutModal.hidden = false;
    void aboutModal.offsetWidth;
    aboutModal.classList.add("is-open");
    void aboutModal.offsetWidth;
    if (aboutClose) aboutClose.focus();
    /* The panel scrolls internally; locking the body stops the page behind it
       scrolling away under the reader's finger on touch. */
    document.body.style.overflow = "hidden";
  }

  function closeAbout() {
    if (!aboutModal) return;
    aboutModal.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(() => { aboutModal.hidden = true; }, 240);
    if (aboutLastFocus) aboutLastFocus.focus();
  }

  $$("[data-open-about]").forEach((btn) => {
    btn.addEventListener("click", (e) => { e.preventDefault(); openAbout(); });
  });
  if (aboutClose) aboutClose.addEventListener("click", closeAbout);
  if (aboutModal) {
    aboutModal.addEventListener("click", (e) => { if (e.target === aboutModal) closeAbout(); });
  }
  document.addEventListener("keydown", (e) => {
    if (!aboutModal || aboutModal.hidden) return;
    if (e.key === "Escape") { closeAbout(); return; }
    if (e.key === "Tab") {
      const focusables = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', aboutPanel);
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ============================================================
     PENDING LINKS
     Project demo links have no destination yet. Rather than let a
     "#" quietly jump the page to the top, say what's going on.
     ============================================================ */
  $$("[data-demo-pending]").forEach((link) => {
    const label = link.textContent;
    link.addEventListener("click", (e) => {
      e.preventDefault();
      link.textContent = "Link coming soon";
      setTimeout(() => { link.textContent = label; }, 1600);
    });
  });

  /* ============================================================
     FAQ - one panel open at a time keeps the two columns from
     jumping around as the user reads.
     ============================================================ */
  const faqItems = $$(".faq-item");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => { if (other !== item) other.open = false; });
    });
  });

})();
