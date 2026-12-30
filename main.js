/* DURDJAKS — interactions */
(() => {
  /* Kontaktný e-mail na stránke. Prázdny = zobrazí sa „E-mail čoskoro“. */
  const CONTACT = "ahoj@durdjaks.com";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hasGsap = typeof gsap !== "undefined";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ---------------- i18n ---------------- */
  const EN = {
    cursor: "View", nav1: "Reel", nav2: "Repertoire", navS: "Schools", nav3: "Crew", nav4: "Slate", navCta: "Get in touch",
    ctaWork: "See the work", filmT: "The Summer When I Lost Everyone",
    heroLead: "We make films, commercials, music videos and photographs that don’t look like content. They look like something people remember.",
    
    manifest: "We don’t make content to scroll past. We make images that stop the thumb. Every project starts with what a person should feel, and only then do we talk camera, light and cut. Two layers, one image: your story and our craft.",
    stat1: "disciplines under one roof", stat2: "team from script to final mix", stat3: "fps. Because smoothness is a detail",
    workT1: "Selected", workT2: "frames", fAll: "All", fFoto: "Photo", fBrand: "Ads & brand",
    featT1: "The Summer When", featT2: "I Lost Everyone", polT: "Matej Gjacko, Polnoc",
    moT: "Zuzana Čaputová came to the Modra screening too.", moP: "Screening in the courtyard of Modra manor, 29 August 2026. Photo: Jaromír Marek",
    featTxt: "A 73-minute coming-of-age feature. Written and directed by Dávid Tibor Durdjak, camera Timofei Gumin, edited by Dušan Milko. Screenings in Trnava, Bratislava, Modra and Košice.",
    featCta: "I want a project like this →",
    polChip: "Music video, 2026",
    polTxt: "Music video for Matej Gjacko's single Polnoc (Midnight). Directed by Dávid Tibor Durdjak, camera Timofei Gumin. Shot in September 2026 at the Aeroklub Bratislava airfield, and we wrapped exactly at midnight. On-set photos by Jaromír Marek.",
    polCta: "Watch the video →",
    c1: "TSWILE.FILM premiere", c1t: "Event photography", c2: "Screenings Trnava × Modra", c2t: "Distribution & promo",
    c3: "History in 90 seconds", c3t: "Motion explainer and reels", c4t: "Recap video & identity", c5t: "Logo & visuals", c6t: "Logo & identity",
    srvT1: "What we", srvT2: "shoot",
    s1: "Film & short films", s1p: "From script, casting and the shoot to colour grading and the festival print.",
    s2: "Commercials & brand film", s2p: "Spots, brand films and campaigns that sell without shouting.",
    s3: "Music videos", s3p: "Concept, direction and an edit on the beat. For music that deserves a picture.",
    s4: "Photography", s4p: "Events, portraits, campaigns and on-set stills.",
    s5: "Motion & reels", s5p: "Logo animations, explainers and vertical video at 60 fps.",
    s6: "Sound & post", s6p: "Sound design, mix, colour and the final export for every platform.",
    p1: "Brief", p1p: "We listen. What should the viewer feel, and where will they see it.",
    p2: "Script", p2p: "Concept, storyboard, budget. Nothing gets shot blind.",
    p3: "Shoot", p3p: "Crew, kit, light. The day paper turns into picture.",
    p4: "Edit & final", p4p: "Cut, colour, sound and delivery for every platform.",
    teamT1: "People behind", teamT2: "the camera",
    founder: "director & screenwriter of The Summer When I Lost Everyone", 
    r1: "Camera & light", r1p: "Director of Photography", r2: "Sound & music", r2p: "Sound design and mix", r3: "Colour & post", r3p: "Colourist and VFX",
    join: "We’re looking for people", joinP: "Camera operators, editors, photographers. Send us your portfolio.", joinCta: "Join us →",
    ct1: "Let’s shoot", ct2: "your scene.", 
    schT1: "A film worth", schT2: "talking about",
    schLead: "Your students watch The Summer When I Lost Everyone in a cinema, then talk about it with the director, who is their age. The theme is growing up and mental health.",
    schF1: "Film", schF1v: "Feature, 73 minutes", schF2: "Programme", schF2v: "Screening and discussion, about 2 hours in the morning",
    schF3: "For", schF3v: "Secondary schools, also a good fit for years 1 to 3 during final exams", schF4: "Cast",
    schNote: "Around 1,900 people have seen the film, and it is entered for the Slovak national film award Slnko v sieti.",
    schMore: "Trailer, reactions and school dates", more: "More contacts",
    parLead: "These brands trust our projects. Thanks to them we can grow and bring", parC: "content", parF: "for", mailSoon: "E-mail coming soon",
    toTop: "Back to top ↑", footMade: "Made in Slovakia",
    ...window.DJ_EN, // subpages bring their own words
  };
  const SK = {};
  $$("[data-i18n]").forEach((el) => (SK[el.dataset.i18n] = el.innerHTML));
  if (CONTACT && $(".js-mail")) {
    const m = $(".js-mail");
    delete SK.mailSoon; m.removeAttribute("data-i18n");
    m.textContent = CONTACT; m.href = "mailto:" + CONTACT;
  }
  let lang = "sk";
  try { lang = localStorage.getItem("dj-lang") || "sk"; } catch (e) {}
  function setLang(l) {
    lang = l;
    const dict = l === "en" ? EN : SK;
    $$("[data-i18n]").forEach((el) => { const v = dict[el.dataset.i18n]; if (v != null) el.innerHTML = v; });
    document.documentElement.lang = l;
    $$(".lang b").forEach((b) => b.classList.toggle("is-on", b.dataset.l === l));
    try { localStorage.setItem("dj-lang", l); } catch (e) {}
    splitManifest();
    dispatchEvent(new CustomEvent("dj-lang", { detail: l }));
    if (hasGsap && window.ScrollTrigger) ScrollTrigger.refresh();
    dispatchEvent(new Event("resize"));
  }
  $(".lang").addEventListener("click", () => setLang(lang === "sk" ? "en" : "sk"));

  /* ---------------- manifest word split ---------------- */
  const accent = /^(obrazy|palec|cítiť|remeslo|images|thumb|feel|craft)/i;
  let fills = [];
  function splitManifest() {
    fills.forEach((t) => t.kill()); fills = [];
    $$("[data-split]").forEach((p) => {
      const text = p.textContent.trim();
      p.innerHTML = text.split(/[ \n]+/).map((w) => `<span class="w${accent.test(w) ? " ital-w" : ""}">${w}</span>`).join(" ");
      const words = $$(".w", p);
      if (!hasGsap || reduce) { words.forEach((w) => (w.style.opacity = 1)); return; }
      fills.push(ScrollTrigger.create({
        trigger: p, start: "top 80%", end: "bottom 45%", scrub: true,
        onUpdate: (self) => {
          const n = Math.round(self.progress * words.length);
          words.forEach((w, i) => (w.style.opacity = i < n ? 1 : 0.14));
        },
      }));
    });
  }

  /* ---------------- the logo move: the front D steps back and turns grey, a new one grows in its place ---------------- */
  const MOVE = { duration: 1000, easing: "cubic-bezier(.65,0,.35,1)", fill: "both" };
  const GROW = { duration: 1350, delay: 250, easing: "cubic-bezier(.25,1,.5,1)", fill: "both" };
  function zoomMark(svg) {
    if (reduce || svg.dataset.busy || !svg.animate) return;
    svg.dataset.busy = 1;
    const move = $(".dd-move", svg), grow = $(".dd-grow", svg);
    const a = move.animate([{ transform: "translateX(0)", fill: getComputedStyle(move).fill }, { transform: "translateX(52px)", fill: getComputedStyle($(".dd-back", svg)).fill }], MOVE);
    const b = grow.animate([{ transform: "scale(0)" }, { transform: "scale(1)" }], GROW);
    b.onfinish = () => { a.cancel(); b.cancel(); delete svg.dataset.busy; };
  }
  const loopMark = (svg, every) => {
    let seen = false;
    new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(svg);
    setInterval(() => { if (seen && !document.hidden) zoomMark(svg); }, every);
  };
  if (!reduce && window.IntersectionObserver) {
    const navMark = $(".nav__logo .dd-mark");
    loopMark(navMark, 7200);
    if ($(".card .dd-mark")) loopMark($(".card .dd-mark"), 3600);
    $(".nav__logo").addEventListener("mouseenter", () => zoomMark(navMark));
  }

  /* ---------------- hero monogram: the same move with film stills ---------------- */
  const SLIDES = [["still2", "filmT"], ["polnoc4", "polT"], ["still7", "filmT"], ["polnoc3", "polT"], ["still5", "filmT"], ["polnoc1", "polT"], ["still1", "filmT"], ["polnoc2", "polT"]]
    .map(([n, t]) => ({ src: `assets/img/${n}.jpg`, t }));
  const hero = $(".hero__mark"), front = $(".hm--front"), back = $(".hm--back");
  let hi = 0, busy = false;
  async function showHero() {
    busy = true;
    try { await swap(); } finally { busy = false; }
  }
  const caption = (d, s) => { const t = $(".hm__t", d); t.dataset.i18n = s.t; t.textContent = (lang === "en" ? EN : SK)[s.t]; };
  async function swap() {
    const now = SLIDES[hi], next = SLIDES[(hi + 1) % SLIDES.length];
    const layer = (cls, s) => {
      const d = document.createElement("div");
      d.className = `hm hm--front hm--tmp ${cls}`;
      d.innerHTML = `<div class="hm__in"><img src="${s.src}" alt="" /></div>`;
      return d;
    };
    const move = layer("", now), grow = layer("hm--grow", next);
    try { await Promise.all([$("img", move).decode(), $("img", grow).decode()]); } catch (e) { return; }
    if (hold()) return;
    hi = (hi + 1) % SLIDES.length;
    grow.style.transform = "scale(0)";
    hero.append(move, grow);
    front.style.opacity = 0;
    move.animate([{ transform: "translateX(0)" }, { transform: "translateX(51.515%)", boxShadow: "0 0 0 transparent" }], MOVE);
    await grow.animate([{ transform: "scale(0)" }, { transform: "scale(1)" }], GROW).finished;
    const f = $("img", front), b = $("img", back);
    f.src = next.src; b.src = now.src; caption(front, next); caption(back, now);
    try { await Promise.all([f.decode(), b.decode()]); } catch (e) {}
    front.style.opacity = "";
    requestAnimationFrame(() => { move.remove(); grow.remove(); });
  }
  const discs = $$(".hm__in");
  const hold = () => discs.some((d) => d.matches(".is-open, :hover, :focus-visible")); // keep the frame while its caption is read
  if (hero && !reduce && hero.animate) setInterval(() => { if (!busy && !hold() && !document.hidden && !$(".loader")) showHero(); }, 4800);
  /* no mouse: a tap opens the caption, a second tap or a tap elsewhere closes it */
  if (!finePointer) addEventListener("click", (e) => {
    const hit = e.target.closest(".hm__in");
    discs.forEach((d) => d.classList.toggle("is-open", d === hit && !d.classList.contains("is-open")));
  });

  /* ---------------- cursor ---------------- */
  const cursor = $(".cursor");
  if (finePointer) {
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; });
    const loop = () => { cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2; cursor.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
    loop();
    $$("[data-cursor]").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-big"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-big"));
    });

    /* services floating half-disc image */
    const float = $(".srv-float"), fimg = float && $("img", float);
    let fx = 0, fy = 0, tx = 0, ty = 0;
    $$(".srv li").forEach((li) => {
      li.addEventListener("mouseenter", () => { fimg.src = li.dataset.img; float.classList.add("is-on"); });
      li.addEventListener("mouseleave", () => float.classList.remove("is-on"));
    });
    if (float) addEventListener("mousemove", (e) => { tx = e.clientX + 40; ty = e.clientY; });
    const floop = () => { fx += (tx - fx) * 0.12; fy += (ty - fy) * 0.12; float.style.left = fx + "px"; float.style.top = fy + "px"; requestAnimationFrame(floop); };
    if (float) floop();
  }

  /* ---------------- eyes in the services list: they look at the pointer, on touch at the middle of the screen ---------------- */
  const eyes = $$(".eyes");
  if (eyes.length) {
    let px = innerWidth / 2, py = innerHeight / 2, queued = false;
    const look = () => {
      queued = false;
      eyes.forEach((e) => {
        const r = e.getBoundingClientRect();
        if (r.bottom < -80 || r.top > innerHeight + 80) return;
        const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = d / (d + 60);
        e.style.setProperty("--x", (dx / d) * k); e.style.setProperty("--y", (dy / d) * k);
      });
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(look); } };
    if (finePointer) addEventListener("mousemove", (e) => { px = e.clientX; py = e.clientY; ask(); });
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", () => { if (!finePointer) { px = innerWidth / 2; py = innerHeight / 2; } ask(); });
    look();
    const blink = (e) => { if (reduce) return; e.classList.add("is-shut"); setTimeout(() => e.classList.remove("is-shut"), 130); };
    eyes.forEach((e) => e.closest("li").addEventListener("mouseenter", () => blink(e)));
    setInterval(() => { if (!document.hidden) blink(eyes[Math.floor(Math.random() * eyes.length)]); }, 1900);
  }

  /* ---------------- partners: ... content for ... ---------------- */
  const sayBox = $(".js-swap");
  if (sayBox) {
    const WORDS = {
      sk: { how: ["iný", "lepší", "odvážnejší", "úprimnejší", "krajší"], who: ["divákov", "ľudí", "Slovensko", "Európu", "svet", "mladých", "starších", "náročnejších"] },
      en: { how: ["different", "better", "bolder", "more honest", "finer"], who: ["viewers", "people", "Slovakia", "Europe", "the world", "the young", "the older", "the demanding"] },
    };
    const slots = $$(".swap", sayBox), at = { how: 0, who: 0 };
    const fit = (slot) => { const w = slot.lastElementChild; slot.style.width = w.offsetWidth - 2 * parseFloat(getComputedStyle(w).paddingLeft) + 2 + "px"; };
    const put = (slot, still) => {
      const list = WORDS[lang][slot.dataset.k], old = slot.lastElementChild, w = document.createElement("i");
      w.className = "ital" + (still ? "" : " above"); w.textContent = list[at[slot.dataset.k] % list.length];
      if (still) { slot.replaceChildren(w); fit(slot); return; }
      slot.append(w); fit(slot);
      w.classList.remove("above"); old.classList.add("below");
      setTimeout(() => old.remove(), 1000);
    };
    const reset = () => { slots.forEach((s) => put(s, true)); sayBox.setAttribute("aria-label", lang === "en" ? "different content for viewers" : "iný obsah pre divákov"); };
    addEventListener("dj-lang", reset); addEventListener("resize", () => slots.forEach(fit));
    if (document.fonts) document.fonts.ready.then(() => slots.forEach(fit));
    if (!reduce && window.IntersectionObserver) {
      let turn = 0, timer = 0;
      new IntersectionObserver(([e]) => {
        clearInterval(timer);
        if (e.isIntersecting) timer = setInterval(() => { if (document.hidden) return; const s = slots[turn++ % 2]; at[s.dataset.k]++; put(s); }, 1700);
      }).observe(sayBox);
    }
  }

  /* ---------------- filters ---------------- */
  $$(".filters button").forEach((b) =>
    b.addEventListener("click", () => {
      $$(".filters button").forEach((x) => x.classList.toggle("is-on", x === b));
      const f = b.dataset.f;
      $$(".grid .card, .feature, .moment").forEach((c) => c.classList.toggle("is-dim", f !== "all" && c.dataset.cat !== f));
      $$(".feature").forEach((c) => (c.style.opacity = f === "all" || f === "film" ? 1 : 0.14));
    })
  );

  /* ---------------- menu ---------------- */
  $(".burger").addEventListener("click", () => document.body.classList.toggle("menu-open"));
  $$(".menu a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("menu-open")));
  addEventListener("keydown", (e) => { if (e.key === "Escape") document.body.classList.remove("menu-open"); });

  /* ---------------- smooth scroll + nav ---------------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    window.lenis = lenis;
    if (hasGsap) { lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
    $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const id = a.getAttribute("href"); if (id.length < 2) { e.preventDefault(); lenis.scrollTo(0); return; }
      const t = $(id); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -20 }); }
    }));
  }
  const nav = $(".nav");
  let lastY = 0;
  addEventListener("scroll", () => {
    const y = scrollY;
    nav.classList.toggle("is-scrolled", y > 40);
    nav.classList.toggle("is-hidden", y > 500 && y > lastY && !document.body.classList.contains("menu-open"));
    lastY = y;
    lightNav();
  }, { passive: true });

  /* the D-shaped pill marks the section you are in, and follows the pointer */
  const links = $$(".nav__links a"), pill = $(".nav__pill");
  const part = (a) => { const id = a.dataset.sec || a.getAttribute("href"); return id[0] === "#" ? $(id) : null; };
  let hovered = null;
  function lightNav() {
    const mid = innerHeight * 0.45;
    const here = links.filter((a) => { if (a.dataset.here) return true; const s = part(a); if (!s) return false; const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; })[0];
    const on = hovered || here;
    links.forEach((a) => {
      a.classList.toggle("is-lit", a === on);
      if (a === here) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    pill.style.opacity = on ? 1 : 0;
    if (on) { pill.style.width = on.offsetWidth + "px"; pill.style.transform = `translateX(${on.offsetLeft}px)`; }
  }
  links.forEach((a) => {
    a.addEventListener("mouseenter", () => { hovered = a; lightNav(); });
    a.addEventListener("mouseleave", () => { hovered = null; lightNav(); });
  });
  addEventListener("resize", lightNav);

  /* ---------------- GSAP choreography ---------------- */
  setLang(lang);
  lightNav();

  function intro() {
    document.body.classList.remove("is-loading");
    const loader = $(".loader");
    if (!hasGsap || reduce) { if (loader) loader.remove(); return; }
    gsap.registerPlugin(ScrollTrigger);
    if (loader) {
    const tl = gsap.timeline();
    const count = { v: 0 };
    zoomMark($(".loader .dd-mark"));
    tl.from(".loader__mark", { opacity: 0, duration: 0.3, ease: "power2.out" })
      .to(count, { v: 100, duration: 1.3, ease: "power2.inOut", onUpdate: () => ($(".loader__count span").textContent = Math.round(count.v)) }, 0)
      .to(".loader__mark", { scale: 1.15, duration: 0.5, ease: "power2.in" }, "+=0.3")
      .to(".loader", { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "expo.inOut" }, "-=0.15")
      .from(".hero__title .line > span", { yPercent: 45, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.09 }, "-=0.45")
      .from(".hm--front", { xPercent: -12, opacity: 0, duration: 1.3, ease: "expo.out" }, "-=1.1")
      .from(".hm--back", { xPercent: -52, opacity: 0, duration: 1.4, ease: "expo.out" }, "-=1.0")
      .from([".hero__lead", ".hero__cta", ".nav"], { opacity: 0, y: 20, duration: 0.9, ease: "expo.out", stagger: 0.08, clearProps: "transform,opacity" }, "-=1")
      .add(() => loader.remove());
    // hero drifts on scroll
    gsap.to(".hero__mark", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    // film strip: pinned horizontal scroll on desktop
    ScrollTrigger.matchMedia({
      "(min-width: 721px)": () => {
        $$(".feature").forEach((el) => {
          const track = $(".strip__track", el), box = $(".strip", el), dist = () => track.scrollWidth - box.clientWidth;
          gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: el, start: "center center", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true } });
        });
      },
    });
    }

    // big photos open up, film stills drift slowly
    $$(".moment__p").forEach((p) => {
      gsap.timeline({ scrollTrigger: { trigger: p, start: "top 95%", end: "top 22%", scrub: 0.6 } })
        .fromTo(p, { clipPath: "inset(14% 16% 14% 16% round 40px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power1.out" }, 0)
        .fromTo($("img", p), { scale: 1.22 }, { scale: 1, ease: "power1.out" }, 0);
    });
    $$(".scene > img").forEach((img) => {
      gsap.fromTo(img, { scale: 1.14 }, { scale: 1, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: 0.4 } });
    });
    // section titles rise
    $$(".big, .contact__title").forEach((h) => {
      gsap.from(h.children, { yPercent: 60, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: h, start: "top 85%" } });
    });
    // cards + rows
    gsap.utils.toArray(".card, .member, .process__step, .schools__img, .schools__txt, .rise").forEach((el) => {
      gsap.from(el, { y: 60, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%" } });
    });
    gsap.utils.toArray(".srv li").forEach((el, i) => {
      gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: "expo.out", delay: i * 0.04, scrollTrigger: { trigger: el, start: "top 92%" } });
    });
    // image parallax inside cards
    gsap.utils.toArray(".card__img img").forEach((img) => {
      gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentElement, scrub: true } });
    });
    // counters
    $$("[data-count]").forEach((el) => {
      const o = { v: 0 };
      gsap.to(o, { v: +el.dataset.count, duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" }, onUpdate: () => (el.textContent = String(Math.round(o.v)).replace(/\B(?=(\d{3})+$)/g, "\u00a0") + (el.dataset.unit || "")) });
    });
    // clapperboard: the top stick claps shut when the contact section arrives
    if ($(".slate")) gsap.fromTo(".clap__top", { rotation: -7 }, { rotation: 0, duration: 0.45, ease: "power4.in", scrollTrigger: { trigger: ".slate", start: "top 62%" } });
    // footer: the name rises from behind the bar
    gsap.fromTo(".wordmark--huge", { yPercent: 22, opacity: 0 }, { yPercent: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: ".footer__mark", start: "top 96%", end: "bottom 94%", scrub: 0.5 } });
  }

  /* ---------------- footer: We make ... art. ---------------- */
  $(".js-year").textContent = `© ${Math.max(2027, new Date().getFullYear())} DURDJAKS`;
  if (!reduce && window.IntersectionObserver) {
    const words = ["your", "different", "audiovisual", "honest", "moving", "fearless", "human", "cinematic", "loud", "timeless"];
    const slot = $(".say__slot");
    let n = 0, timer = 0;
    const next = () => {
      n = (n + 1) % words.length;
      const old = slot.lastElementChild, w = document.createElement("span");
      w.className = "say__word above"; w.textContent = words[n];
      slot.append(w); w.offsetWidth;
      w.classList.remove("above"); old.classList.add("below");
      setTimeout(() => old.remove(), 1100);
    };
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(next, 2600);
    }).observe(slot);
  }

  /* a link to a section (/#skoly): the pinned film strip adds height, so aim again once the layout is final */
  function start() {
    intro();
    const t = /^#[\w-]+$/.test(location.hash) && location.hash !== "#top" && $(location.hash);
    if (!t) return;
    if (hasGsap && window.ScrollTrigger) ScrollTrigger.refresh();
    if (lenis) { lenis.resize(); lenis.scrollTo(t, { offset: -20, immediate: true, force: true }); } else t.scrollIntoView();
  }
  if (document.readyState === "complete") start();
  else addEventListener("load", start);
})();
