/* Shared by every layer (section).
   - Embedded in index.html, a layer waits for the site's intro to finish ("layer-play"), then
     its clock only runs while it is on screen. Scrolling away pauses it exactly where it was;
     scrolling back resumes it, so nothing is skipped and off-screen sections cost nothing.
   - Opened on its own, it starts at once.
   - It reports its height ("layer-height") and that its assets are loaded ("layer-ready"). */
window.Layer = (() => {
  const embedded = parent !== window;
  let go = !embedded, vis = true;
  const listeners = [];
  const changed = () => listeners.forEach(f => f(go && vis));
  if (embedded) addEventListener("message", e => { if (e.data && e.data.type === "layer-play" && !go) { go = true; changed(); } });

  function watch(root) {
    new IntersectionObserver(es => { vis = es[0].isIntersecting; changed(); }, { rootMargin: "80px 0px" }).observe(root);
    if (embedded) {
      const send = () => parent.postMessage({ type: "layer-height", h: Math.ceil(root.getBoundingClientRect().height) }, "*");
      new ResizeObserver(send).observe(root); addEventListener("load", send);
    }
  }
  return {
    embedded,
    /* frame(t): t = seconds this layer has actually been on screen since the intro */
    start(root, frame) {
      watch(root);
      if (embedded) parent.postMessage({ type: "layer-ready" }, "*");
      let t = 0, last = null;
      (function loop(now) {
        if (go && vis) { if (last !== null) t += Math.min(now - last, 100) / 1000; frame(t); last = now; }
        else last = null;
        requestAnimationFrame(loop);
      })(performance.now());
    },
    /* for CSS-only layers: onRun(true/false) when it should play / pause */
    watch(root, onRun) { watch(root); if (onRun) { listeners.push(onRun); changed(); } if (embedded) parent.postMessage({ type: "layer-ready" }, "*"); },
  };
})();
