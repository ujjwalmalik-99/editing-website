/* Site-wide rules shared by index.html and subscription.html.
   - no zoom (pinch, ctrl + wheel, ctrl +/-), no image dragging, no long-press image menu, no blue tap flash
   - no sideways scrolling, and on phones the site only runs upright (a "turn your phone" card covers landscape)
   - the native scrollbar is replaced by a thin rail on the LEFT edge with a small pointer peeking out;
     touch or press the pointer and it grows, then drag it up/down to move through the page.
   Pages that lock scrolling (index.html intro / open book) add class "locked" to <html>; the rail respects it. */
(() => {
  const html = document.documentElement;

  /* ---------- styles ---------- */
  const css = document.createElement("style");
  css.textContent = `
    * { -webkit-tap-highlight-color: transparent; }
    :focus:not(:focus-visible) { outline: none; }
    img { -webkit-user-drag: none; user-select: none; -webkit-touch-callout: none; }
    html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; scrollbar-width: none; }
    html, body { overflow-x: clip; max-width: 100%; overscroll-behavior-x: none; }
    html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; width: 0; height: 0; }
    #siteRail { position: fixed; left: 0; top: 0; bottom: 0; width: 22px; z-index: 2147483000; pointer-events: none; }
    #siteRail .track { position: absolute; left: 3px; top: 10px; bottom: 10px; width: 2px; border-radius: 2px; background: rgba(143,92,240,.18); }
    #siteRail .thumb { position: absolute; left: 0; top: 10px; width: 9px; height: 34px; margin-top: -17px; border-radius: 0 9px 9px 0;
      background: #a057f3; box-shadow: 0 2px 8px rgba(40,10,90,.35); pointer-events: auto; touch-action: none; cursor: grab;
      transition: width .18s ease, height .18s ease, margin-top .18s ease, border-radius .18s ease, opacity .3s; opacity: .85; }
    #siteRail .thumb::after { content: ""; position: absolute; inset: -14px -16px -14px 0; }   /* bigger touch target */
    #siteRail.active .thumb { width: 20px; height: 54px; margin-top: -27px; border-radius: 0 14px 14px 0; opacity: 1; cursor: grabbing; }
    html.locked #siteRail { opacity: 0; } html.locked #siteRail .thumb { pointer-events: none; }
    #siteTurn { display: none; }
    @media (orientation: landscape) and (max-height: 500px) and (pointer: coarse) {
      #siteTurn { display: grid; place-items: center; position: fixed; inset: 0; z-index: 2147483600; background: #0b0a0c; color: #f4f1ea;
        font: 600 13px/1.5 Inter, Arial, sans-serif; letter-spacing: 3px; text-transform: uppercase; text-align: center; }
      #siteTurn i { display: block; width: 34px; height: 56px; margin: 0 auto 18px; border: 3px solid #a057f3; border-radius: 8px; }
      html, body { overflow: hidden !important; }
    }`;
  document.head.appendChild(css);

  /* ---------- no zoom, no image dragging ---------- */
  addEventListener("wheel", e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
  addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && ["+", "-", "=", "0"].includes(e.key)) e.preventDefault(); });
  ["gesturestart", "gesturechange", "gestureend"].forEach(t => addEventListener(t, e => e.preventDefault()));
  addEventListener("touchmove", e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  addEventListener("dragstart", e => { if (e.target.tagName === "IMG") e.preventDefault(); });
  addEventListener("contextmenu", e => { if (e.target.tagName === "IMG" || e.target.tagName === "VIDEO") e.preventDefault(); });

  /* ---------- portrait only on phones ---------- */
  try { screen.orientation && screen.orientation.lock && screen.orientation.lock("portrait").catch(() => {}); } catch (e) {}

  /* ---------- left scroll rail ---------- */
  function build() {
    const turn = document.createElement("div"); turn.id = "siteTurn"; turn.setAttribute("aria-hidden", "true");
    turn.innerHTML = "<div><i></i>Please turn your phone upright</div>";
    const rail = document.createElement("div"); rail.id = "siteRail"; rail.setAttribute("aria-hidden", "true");
    rail.innerHTML = '<div class="track"></div><div class="thumb"></div>';
    document.body.append(turn, rail);
    const thumb = rail.querySelector(".thumb"), PAD = 10;
    const range = () => Math.max(1, html.scrollHeight - innerHeight);
    const span = () => innerHeight - PAD * 2;
    let raf = 0;
    const place = () => { raf = 0; const p = Math.min(1, Math.max(0, scrollY / range())); thumb.style.top = PAD + p * span() + "px";
      rail.style.display = html.scrollHeight - innerHeight > 40 ? "" : "none"; };
    const queue = () => { if (!raf) raf = requestAnimationFrame(place); };
    addEventListener("scroll", queue, { passive: true }); addEventListener("resize", queue);
    new ResizeObserver(queue).observe(document.body); place();

    let drag = null;
    thumb.addEventListener("pointerdown", e => {
      if (html.classList.contains("locked")) return;
      e.preventDefault(); thumb.setPointerCapture(e.pointerId);
      drag = { y: e.clientY, s: scrollY }; rail.classList.add("active");
      try { navigator.vibrate && navigator.vibrate(8); } catch (err) {}
    });
    thumb.addEventListener("pointermove", e => {
      if (!drag) return;
      scrollTo({ top: drag.s + (e.clientY - drag.y) / span() * range(), behavior: "instant" });
    });
    const end = () => { drag = null; rail.classList.remove("active"); };
    thumb.addEventListener("pointerup", end); thumb.addEventListener("pointercancel", end);
  }
  if (document.body) build(); else addEventListener("DOMContentLoaded", build);
})();
