/* DURDJAKS: subpages /skoly/ and /kontakt/ */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* films and reactions: play muted while in view, stop when scrolled away; one tap turns the sound on */
  const boxes = $$(".js-vid"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let loud = false;                                    // once someone wants sound, the next videos keep it
  const players = boxes.map((box) => {
    const v = $("video", box), p = { box, v, ratio: 0, held: calm, heard: false };
    const state = () => { box.classList.toggle("is-playing", !v.paused); box.classList.toggle("is-loud", !v.muted); };
    ["play", "pause", "volumechange"].forEach((e) => v.addEventListener(e, state));
    p.start = () => {
      v.muted = !loud;
      const r = v.play();
      if (r) r.catch((e) => { if (e.name === "NotAllowedError" && !v.muted) { v.muted = true; v.play().catch(() => {}); } });
    };
    $(".play", box).addEventListener("click", () => { p.held = !v.paused; if (v.paused) { active = p; players.forEach((o) => o !== p && o.v.pause()); p.start(); } else v.pause(); });
    $(".snd", box).addEventListener("click", () => {
      loud = v.muted || v.paused; p.held = false;
      if (loud && !p.heard) { p.heard = true; try { v.currentTime = 0; } catch (e) {} }   // from the first word
      active = p; players.forEach((o) => o !== p && o.v.pause()); p.start();
    });
    return p;
  });
  let active = null;
  const pick = () => {
    const best = players.reduce((a, b) => (b.ratio > (a ? a.ratio : .45) ? b : a), null);
    if (best === active) return;
    if (active) active.v.pause();
    active = best;
    if (best && !best.held) best.start();
  };
  if (boxes.length) {
    const io = new IntersectionObserver((es) => { es.forEach((e) => { players[boxes.indexOf(e.target)].ratio = e.isIntersecting ? e.intersectionRatio : 0; }); pick(); }, { threshold: [0, .25, .5, .6, .75, .9, 1] });
    boxes.forEach((b) => io.observe(b));
    document.addEventListener("visibilitychange", () => { if (!active) return; if (document.hidden) active.v.pause(); else if (!active.held) active.start(); });
  }

  /* no mouse: tap a screening to see the place, the audience and the date */
  const stops = $$(".stop");
  stops.forEach((s) => s.addEventListener("click", () => stops.forEach((o) => o.classList.toggle("is-open", o === s && !s.classList.contains("is-open")))));
})();
