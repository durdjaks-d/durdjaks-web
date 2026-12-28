(() => {
  const WORDS = ["your", "different", "audiovisual", "honest", "moving", "fearless", "human", "cinematic", "loud", "timeless"];
  const $ = (s) => document.querySelector(s);

  /* ---- striedanie slov zhora nadol ---- */
  const slot = $(".slot");
  let word = $(".word"), n = 0;
  const fit = () => { slot.style.width = word.offsetWidth + "px"; };
  fit();
  if (document.fonts) document.fonts.ready.then(fit);
  addEventListener("resize", fit);
  const timer = setInterval(() => {
    n = (n + 1) % WORDS.length;
    const old = word;
    word = document.createElement("span");
    word.className = "word above";
    word.textContent = WORDS[n];
    slot.append(word);
    word.offsetWidth;
    word.classList.remove("above");
    old.classList.add("below");
    fit();
    setTimeout(() => old.remove(), 1000);
  }, 2800);

  /* ---- login: obsah webu je v site.bin zašifrovaný (PBKDF2 + AES-256-GCM) ---- */
  const form = $("#form"), msg = $("#msg"), go = $("#go"), open = $("#open");
  open.addEventListener("click", () => {
    if (!window.isSecureContext) { location.protocol = "https:"; return; }
    open.hidden = true; open.setAttribute("aria-expanded", "true");
    form.hidden = false; $("#user").focus();
  });

  async function unlock(user, pass) {
    const res = await fetch("site.bin", { cache: "no-cache" });
    if (!res.ok) throw new Error("net");
    const buf = new Uint8Array(await res.arrayBuffer());
    const iter = new DataView(buf.buffer).getUint32(0);
    const salt = buf.slice(4, 20), iv = buf.slice(20, 32), body = buf.slice(32);
    const enc = new TextEncoder();
    const base = await crypto.subtle.importKey("raw", enc.encode(user.trim().toLowerCase() + "\n" + pass), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, body));
  }

  function show(data) {
    const size = new DataView(data.buffer).getUint32(0);
    const dec = new TextDecoder();
    const list = JSON.parse(dec.decode(data.slice(4, 4 + size)));
    let at = 4 + size, html = "";
    const urls = [];
    const link = (t) => urls.reduce((s, [p, u]) => s.split('"' + p + '"').join('"' + u + '"'), t);
    for (const { path, type, len } of list) {
      let part = data.slice(at, at + len); at += len;
      if (/^text\//.test(type)) part = link(dec.decode(part));
      if (path === "index.html") html = part;
      else urls.push([path, URL.createObjectURL(new Blob([part], { type }))]);
    }
    clearInterval(timer);
    removeEventListener("resize", fit);
    document.open(); document.write(html); document.close();
    scrollTo(0, 0);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    go.disabled = true; msg.textContent = "otváram…";
    try { show(await unlock($("#user").value, $("#pass").value)); }
    catch (err) {
      msg.textContent = err.name === "OperationError" ? "Nesprávny login alebo heslo." : "Web sa nepodarilo načítať. Skús to znova.";
      go.disabled = false; $("#pass").select();
    }
  });
})();
