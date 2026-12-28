/* Úvodná clona do 1. 1. 2027. */
(() => {
  const WORDS = ["your", "different", "audiovisual", "honest", "moving", "fearless", "human", "cinematic", "loud", "timeless"];
  const root = document.documentElement, cover = document.querySelector(".cover");
  if (root.classList.contains("no-cover")) return;
  const slot = cover.querySelector(".cover__slot");
  const behind = [...document.body.children].filter((e) => e !== cover && e.tagName !== "SCRIPT");
  let word = slot.firstElementChild, n = 0;

  behind.forEach((e) => (e.inert = true));
  const bar = document.querySelector('meta[name="theme-color"]'), barLight = bar.content;
  bar.content = "#3a3a3a";
  root.style.overflow = "hidden";
  if (window.lenis) lenis.stop();
  scrollTo(0, 0);

  const timer = setInterval(() => {
    n = (n + 1) % WORDS.length;
    const old = word;
    word = document.createElement("span");
    word.className = "cover__word above";
    word.textContent = WORDS[n];
    slot.append(word);
    word.offsetWidth;
    word.classList.remove("above");
    old.classList.add("below");
    setTimeout(() => old.remove(), 1100);
  }, 2600);

  cover.querySelector(".cover__go").addEventListener("click", () => {
    clearInterval(timer);
    behind.forEach((e) => (e.inert = false));
    root.style.overflow = "";
    bar.content = barLight;
    if (window.lenis) lenis.start();
    cover.classList.add("is-off");
    try { sessionStorage.setItem("dj-cover", "off"); } catch (e) {}
    setTimeout(() => cover.remove(), 1000);
  });
})();
