/* DURDJAKS: subpages /skoly/ and /kontakt/ */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* reactions: one plays at a time, native controls once it runs */
  const videos = $$(".voice video");
  videos.forEach((v) => {
    const b = v.nextElementSibling;
    b.addEventListener("click", () => { v.controls = true; v.play(); });
    v.addEventListener("play", () => { b.hidden = true; videos.forEach((o) => o !== v && o.pause()); });
    v.addEventListener("ended", () => { v.controls = false; v.load(); b.hidden = false; });
  });

  /* trailer: nothing is loaded from YouTube until it is asked for */
  const tv = $(".tv"), open = $(".js-trailer");
  if (tv) {
    const box = $(".tv__in", tv);
    open.addEventListener("click", () => {
      videos.forEach((v) => v.pause());
      box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${open.dataset.yt}?autoplay=1&rel=0" title="Trailer" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
      tv.showModal(); if (window.lenis) window.lenis.stop();
    });
    tv.addEventListener("close", () => { box.innerHTML = ""; if (window.lenis) window.lenis.start(); });
    tv.addEventListener("click", (e) => { if (e.target === tv || e.target.closest(".tv__x")) tv.close(); });
  }

  /* no mouse: tap a screening to see the place, the audience and the date */
  const stops = $$(".stop");
  stops.forEach((s) => s.addEventListener("click", () => stops.forEach((o) => o.classList.toggle("is-open", o === s && !s.classList.contains("is-open")))));
})();
