(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;
  if (lowEnd) document.documentElement.classList.add("lite");

  /* ---------------- fireflies (cheap canvas, capped) ---------------- */
  const fx = (function () {
    const cv = $("#fireflies"), ctx = cv.getContext("2d");
    let w = 0, h = 0, flies = [], running = false, last = 0;
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, lowEnd ? 1 : 2);
      w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(lowEnd ? 22 : 45, (w * h) / 22000));
      flies = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.8 + 0.7,
        vy: Math.random() * 0.25 + 0.08, vx: (Math.random() - 0.5) * 0.2,
        p: Math.random() * 6.28, a: Math.random() * 0.55 + 0.25,
      }));
    }
    function frame(t) {
      if (!running) return;
      requestAnimationFrame(frame);
      const dt = Math.min(48, t - last || 16); last = t;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ffd9a0";
      for (const f of flies) {
        f.y -= f.vy * dt * 0.06; f.p += dt * 0.002; f.x += Math.sin(f.p) * 0.3 + f.vx;
        if (f.y < -6) { f.y = h + 6; f.x = Math.random() * w; }
        ctx.globalAlpha = f.a * (0.6 + 0.4 * Math.sin(f.p * 2));
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      }
    }
    let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(size, 200); });
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    function start() { if (running || reduced) return; running = true; last = 0; requestAnimationFrame(frame); }
    function stop() { running = false; }
    size(); start();
    return { start, stop };
  })();


  /* ---------------- soft chimes (Web Audio, no files to download) ---------------- */
  const sfx = (function () {
    let ctx = null, out = null, muted = false;
    try { muted = localStorage.getItem("mute") === "1"; } catch (e) {}
    function init() {
      if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      out = ctx.createGain(); out.gain.value = 0.9;
      // a little echo so the notes shimmer
      const delay = ctx.createDelay(); delay.delayTime.value = 0.28;
      const fb = ctx.createGain(); fb.gain.value = 0.28;
      const wet = ctx.createGain(); wet.gain.value = 0.35;
      out.connect(ctx.destination); out.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(ctx.destination);
    }
    function tone(f, at = 0, dur = 1, vol = 0.06, type = "sine") {
      if (muted || !ctx) return;
      const t = ctx.currentTime + at;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
    }
    const CHORDS = [
      [329.63, 392.0, 493.88, 587.33, 659.25],
      [261.63, 329.63, 392.0, 523.25, 659.25],
      [293.66, 369.99, 440.0, 587.33, 739.99],
    ];
    const steps = [1, 1.125, 1.25, 1.333, 1.5, 1.667, 2, 2.25, 2.5, 2.667];
    let ci = 0;
    const bloom = () => { CHORDS[ci++ % 3].forEach((f, i) => tone(f * 1.5, i * 0.12, 1.4, 0.045)); };
    return {
      init,
      get muted() { return muted; },
      toggle() { muted = !muted; try { localStorage.setItem("mute", muted ? "1" : "0"); } catch (e) {} if (!muted) init(); return muted; },
      key(d) { init(); const f = 523.25 * steps[+d]; tone(f, 0, 0.7, 0.06); tone(f * 2, 0.02, 0.4, 0.018, "triangle"); },
      wrong() { tone(311.13, 0, 0.35, 0.05); tone(293.66, 0.12, 0.45, 0.05); },
      open() { [440, 554.37, 659.25, 880].forEach((f, i) => tone(f, i * 0.08, 0.85, 0.065)); },
      slide: bloom,
      finale() { [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => tone(f, i * 0.18, 2.2, 0.05)); setTimeout(bloom, 1200); },
    };
  })();
  const soundBtn = $("#sound");
  const paintSound = () => { soundBtn.classList.toggle("off", sfx.muted); soundBtn.setAttribute("aria-label", sfx.muted ? "Turn sound on" : "Turn sound off"); };
  soundBtn.addEventListener("click", () => { sfx.toggle(); paintSound(); });
  paintSound();

  /* ---------------- scenes ---------------- */
  let current = $("#lock");
  function go(id) {
    const next = $("#" + id);
    if (next === current) return;
    current.classList.remove("is-on");
    next.classList.add("is-on");
    current = next;
    document.body.dataset.scene = id;
    if (id !== "show") document.body.style.backgroundColor = "";
    const focusable = next.querySelector("button");
    if (focusable) setTimeout(() => focusable.focus({ preventScroll: true }), 1200);
  }

  /* ---------------- unlock (AES-GCM, key derived from the code) ---------------- */
  const L = window.LOCKED;
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function decrypt(code) {
    const enc = new TextEncoder();
    const base = await crypto.subtle.importKey("raw", enc.encode(code), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: unb64(L.s), iterations: L.n, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const out = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(L.i) }, key, unb64(L.d));
    return JSON.parse(new TextDecoder().decode(out));
  }

  let entry = "", busy = false;
  const dots = $(".dots"), err = $(".lock-error");
  const paint = () => [...dots.children].forEach((d, i) => d.classList.toggle("on", i < entry.length));
  const buzz = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

  async function tryCode(code, silent) {
    busy = true;
    if (!silent) err.textContent = "Opening…";
    try {
      const C = await decrypt(code);
      try { sessionStorage.setItem("k", code); } catch (e) {}
      err.textContent = "";
      dots.classList.add("ok");
      if (!silent) sfx.open();
      $(".bud").classList.add("open");
      build(C);
      setTimeout(() => go("opening"), silent ? 0 : 700);
    } catch (e) {
      if (!window.isSecureContext || !window.crypto || !crypto.subtle) {
        err.textContent = "Open this page from its https link to unlock it.";
      } else if (!silent) {
        buzz([30, 40, 30]); sfx.wrong();
        dots.classList.add("shake");
        err.textContent = "That's not the code. Try again.";
        setTimeout(() => { dots.classList.remove("shake"); }, 500);
      }
      entry = ""; paint();
    }
    busy = false;
  }

  function press(k) {
    if (busy) return;
    if (k === "del") entry = entry.slice(0, -1);
    else if (entry.length < 4) { entry += k; buzz(8); sfx.key(k); }
    if (err.textContent && entry.length) err.textContent = "";
    paint();
    if (entry.length === 4) setTimeout(() => tryCode(entry), 120);
  }
  $(".keypad").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) press(b.hasAttribute("data-del") ? "del" : b.textContent.trim());
  });
  document.addEventListener("keydown", (e) => {
    if (current.id === "lock") {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("del");
    } else if (current.id === "show" && api) {
      if (e.key === "ArrowRight") api.step(1);
      else if (e.key === "ArrowLeft") api.step(-1);
      else if (e.key === " ") { e.preventDefault(); api.togglePause(); }
    }
  });

  let saved = null;
  try { saved = sessionStorage.getItem("k"); } catch (e) {}
  if (saved) tryCode(saved, true);

  /* ---------------- everything below runs only after unlock ---------------- */
  let api = null;
  function build(C) {
    if (api) return;
    const her = C.her;
    document.title = "for " + her.toLowerCase();
    const giant = $("#open-name");
    giant.setAttribute("aria-label", C.open.title);
    $(".opening-sub").textContent = C.open.sub;
    let li = 0;
    giant.innerHTML = C.open.title.split(" ").map((w, wi) =>
      `<span class="w${wi ? " nm" : ""}" aria-hidden="true">${[...w].map((ch) => `<span style="--i:${li++}">${ch}</span>`).join("")}</span>`
    ).join(" ");

    /* slideshow */
    const slidesEl = $(".slides"), barsEl = $(".bars");
    const N = C.bouquets.length;
    slidesEl.innerHTML = C.bouquets.map((b, i) => `
      <article class="slide" aria-roledescription="slide" aria-label="${i + 1} of ${N}" aria-hidden="true">
        <div class="art">${buildBouquet(b)}</div>
        <div class="copy">
          <p class="count">${i + 1} of ${N}</p>
          <h3>${b.name}</h3>
          <p class="flist">${b.flowers}</p>
          <p class="note">${b.note}</p>
        </div>
      </article>`).join("");
    barsEl.innerHTML = C.bouquets.map(() => "<span><i></i></span>").join("");
    const slides = [...slidesEl.children], bars = [...barsEl.children];

    let idx = -1, elapsed = 0, paused = false, last = 0, raf = 0;
    const dur = (C.secondsPerBouquet || 7) * 1000;

    function show(i) {
      if (i >= N) { cancelAnimationFrame(raf); $("#finale").removeAttribute("inert"); go("finale"); setTimeout(sfx.finale, 900); return; }
      i = Math.max(0, i);
      slides.forEach((s, k) => {
        s.classList.toggle("active", k === i);
        s.setAttribute("aria-hidden", k === i ? "false" : "true");
      });
      bars.forEach((b, k) => { b.firstChild.style.transform = `scaleX(${k < i ? 1 : 0})`; });
      document.body.style.backgroundColor = C.bouquets[i].bg;
      const fin = $("#finale"), warm = i === N - 1;
      fin.classList.toggle("warm", warm);
      fin.toggleAttribute("inert", !fin.classList.contains("is-on"));
      if (i !== idx) sfx.slide();
      idx = i; elapsed = 0;
    }
    const step = (d) => show(idx + d);
    function tick(t) {
      if (current.id !== "show") return;
      raf = requestAnimationFrame(tick);
      if (!last) last = t;
      if (!paused && !document.hidden) elapsed += Math.min(100, t - last);
      last = t;
      if (bars[idx]) bars[idx].firstChild.style.transform = `scaleX(${Math.min(1, elapsed / dur)})`;
      if (elapsed >= dur) step(1);
    }
    function setPauseUI() {
      const b = $("#pause");
      b.innerHTML = paused ? "&#9654;" : "&#10074;&#10074;";
      b.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
    }
    function togglePause() { paused = !paused; setPauseUI(); }
    function startShow() {
      go("show");
      paused = false; setPauseUI();
      show(0);
      last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    api = { step, togglePause };

    $("#begin").addEventListener("click", () => { sfx.init(); startShow(); });
    $("#next").addEventListener("click", () => step(1));
    $("#prev").addEventListener("click", () => step(-1));
    $("#pause").addEventListener("click", togglePause);

    // swipe left/right, tap-and-hold to pause (like stories)
    let sx = null, sy = null, holdT = null, held = false;
    slidesEl.addEventListener("touchstart", (e) => {
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; held = false;
      holdT = setTimeout(() => { if (!paused) { held = true; paused = true; } }, 350);
    }, { passive: true });
    slidesEl.addEventListener("touchend", (e) => {
      clearTimeout(holdT);
      if (held) { paused = false; held = false; return; }
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
      sx = null;
    });

    /* finale */
    $(".fin-line").innerHTML = C.finale.lines.map((l, i) => `<span style="--i:${i}">${l.replace(/(^|\s)I(?=\s)/g, '$1<b class="i">I</b>')}</span>`).join("");
    $(".fin-sub").textContent = C.finale.sign;
    $(".fin-row").innerHTML = C.bouquets.map((b) => buildBouquet(b)).join("");
    const petalColors = ["#d9405f", "#f2b6c3", "#fbe1e6", "#b3123a", "#f6c9cf"];
    const nPetals = lowEnd || innerWidth < 600 ? 14 : 24;
    $(".petals").innerHTML = Array.from({ length: nPetals }, (_, i) =>
      `<i style="left:${(Math.random() * 100).toFixed(1)}%;--c:${petalColors[i % 5]};--t:${(8 + Math.random() * 7).toFixed(1)}s;--d:${(-Math.random() * 12).toFixed(1)}s;--x:${(Math.random() * 30 - 15).toFixed(0)}vw;--r:${(Math.random() * 720 - 360).toFixed(0)}deg"></i>`
    ).join("");

    $("#replay").addEventListener("click", () => {
      startShow();
    });
  }
})();
