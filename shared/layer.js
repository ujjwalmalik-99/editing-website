/* Shared by every section.
   Playback
   - Embedded in index.html, a section waits for the site's intro ("layer-play"); after that its clock
     runs only while it is on screen (it starts ~200px before it scrolls in, so it is already moving
     when you see it). Off screen it costs nothing.
   - Scrolling back to a section replays its animation from the start, unless the section opts out
     ({ restart: false }: about-me text, bookshelf, pitch).
   - A section stays invisible until its images and fonts are ready, then fades in: no half-loaded frames.
   Site rules (same in index.html): no zoom, purple text selection, images cannot be dragged. */
window.Layer = (() => {
  const embedded = parent !== window, html = document.documentElement;

  /* ---------- site rules ---------- */
  const st = document.createElement("style");
  st.textContent = `
    ::selection { background: #d9c7fb; color: #1d1a22; }
    * { -webkit-tap-highlight-color: transparent; }
    :focus:not(:focus-visible) { outline: none; }
    img, svg image, video { -webkit-user-drag: none; user-drag: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
    html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; touch-action: pan-x pan-y; }
    #root { transition: opacity .5s ease; }
    html.layer-wait #root { opacity: 0; }`;
  document.head.appendChild(st);
  html.classList.add("layer-wait");
  setTimeout(() => html.classList.remove("layer-wait"), 8000);          // never stay hidden if something fails to load
  addEventListener("dragstart", e => { if (e.target.closest && e.target.closest("img, image, video")) e.preventDefault(); });
  addEventListener("wheel", e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });           // ctrl + wheel / trackpad pinch
  addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && ["+", "-", "=", "0"].includes(e.key)) e.preventDefault(); });
  ["gesturestart", "gesturechange", "gestureend"].forEach(t => addEventListener(t, e => e.preventDefault()));   // iOS pinch

  /* ---------- playback ---------- */
  let go = !embedded, vis = true, hold = false;          // hold: another section covers the screen (an open book)
  const listeners = [];
  const changed = () => listeners.forEach(f => f(go && vis && !hold));
  if (embedded) addEventListener("message", e => {
    const d = e.data; if (!d) return;
    if (d.type === "layer-play" && !go) { go = true; changed(); }
    if (d.type === "layer-hold") { hold = !!d.on; changed(); }
  });

  function watch(root) {
    new IntersectionObserver(es => { vis = es[0].isIntersecting; changed(); }, { rootMargin: "200px 0px" }).observe(root);
    if (embedded) {
      const send = () => parent.postMessage({ type: "layer-height", h: Math.ceil(root.getBoundingClientRect().height) }, "*");
      new ResizeObserver(send).observe(root); addEventListener("load", send);
    }
  }
  const shown = () => { html.classList.remove("layer-wait"); if (embedded) parent.postMessage({ type: "layer-ready" }, "*"); };
  return {
    embedded,
    /* frame(t): t = seconds on screen since it last scrolled in (or since the intro, with restart: false) */
    start(root, frame, opts = {}) {
      const restart = opts.restart !== false;
      watch(root); shown();
      let t = 0, last = null, away = false;
      // only scrolling away counts (not a pause behind an open book): replay from the start when it comes back
      listeners.push(run => { if (!vis) away = true; else if (run && away) { away = false; if (restart) t = 0; } });
      (function loop(now) {
        if (go && vis && !hold) { if (last !== null) t += Math.min(now - last, 100) / 1000; frame(t); last = now; }
        else last = null;
        requestAnimationFrame(loop);
      })(performance.now());
    },
    /* for CSS-only sections: onRun(true/false) when it should play / pause */
    watch(root, onRun) { watch(root); if (onRun) { listeners.push(onRun); changed(); } shown(); },
  };
})();
