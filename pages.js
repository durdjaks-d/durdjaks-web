/* DURDJAKS: subpages /skoly/ and /kontakt/ */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* films and reactions: everything in view plays muted, one at a time has the sound */
  const boxes = $$(".js-vid"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let loud = false, voice = null;                      // sound wanted, and who has it now
  const players = boxes.map((box) => {
    const v = $("video", box), p = { box, v, ratio: 0, held: calm, heard: false };
    const state = () => { box.classList.toggle("is-playing", !v.paused); box.classList.toggle("is-loud", !v.muted && !v.paused); };
    ["play", "pause", "volumechange"].forEach((e) => v.addEventListener(e, state));
    p.start = () => {
      v.muted = !(loud && voice === p);
      const r = v.play();
      if (r) r.catch((e) => { if (e.name === "NotAllowedError" && !v.muted) { v.muted = true; v.play().catch(() => {}); } });
    };
    $(".play", box).addEventListener("click", () => { p.held = !v.paused; if (v.paused) p.start(); else v.pause(); });
    $(".snd", box).addEventListener("click", () => {
      const on = v.muted || v.paused;
      loud = on; voice = on ? p : null; p.held = false;
      players.forEach((o) => { if (o !== p) o.v.muted = true; });
      if (on && !p.heard) { p.heard = true; try { v.currentTime = 0; } catch (e) {} }   // from the first word
      p.start();
    });
    return p;
  });
  const look = () => {
    const seen = players.filter((p) => p.ratio > .45);
    if (loud && !seen.includes(voice)) { voice = seen.reduce((a, b) => (!a || b.ratio > a.ratio ? b : a), null); if (voice) voice.v.muted = false; }
    players.forEach((p) => { if (!seen.includes(p)) p.v.pause(); else if (p.v.paused && !p.held) p.start(); });
  };
  if (boxes.length) {
    const io = new IntersectionObserver((es) => { es.forEach((e) => { players[boxes.indexOf(e.target)].ratio = e.isIntersecting ? e.intersectionRatio : 0; }); look(); }, { threshold: [0, .25, .46, .6, .75, .9, 1] });
    boxes.forEach((b) => io.observe(b));
    document.addEventListener("visibilitychange", () => { if (document.hidden) players.forEach((p) => p.v.pause()); else look(); });
  }

  /* photo gallery */
  $$(".gal").forEach((g) => {
    const items = $$(".gal__i", g), nav = g.nextElementSibling, dots = $(".gal__dots", nav), btns = $$(".gal__b", nav);
    let at = -1;
    items.forEach(() => dots.append(document.createElement("i")));
    const mark = () => {
      const mid = g.scrollLeft + g.clientWidth / 2;
      const n = items.reduce((b, el, i) => { const d = Math.abs(el.offsetLeft - g.offsetLeft + el.offsetWidth / 2 - mid); return d < b[1] ? [i, d] : b; }, [0, 1e9])[0];
      if (n === at) return;
      at = n;
      items.forEach((el, i) => el.classList.toggle("is-on", i === n));
      [...dots.children].forEach((d, i) => d.classList.toggle("is-on", i === n));
      btns[0].disabled = n === 0; btns[1].disabled = n === items.length - 1;
    };
    const go = (n) => { const el = items[Math.max(0, Math.min(items.length - 1, n))]; g.scrollTo({ left: el.offsetLeft - g.offsetLeft - (g.clientWidth - el.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" }); };
    btns.forEach((b) => b.addEventListener("click", () => go(at + +b.dataset.d)));
    items.forEach((el, i) => el.addEventListener("click", () => { if (i !== at) go(i); }));
    g.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(at + (e.key === "ArrowRight" ? 1 : -1)); } });
    g.addEventListener("scroll", mark, { passive: true }); addEventListener("resize", mark);
    mark();
  });

  /* no mouse: tap a screening to see the place, the audience and the date */
  const stops = $$(".stop");
  stops.forEach((s) => s.addEventListener("click", () => stops.forEach((o) => o.classList.toggle("is-open", o === s && !s.classList.contains("is-open")))));
})();
