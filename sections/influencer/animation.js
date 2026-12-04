/* Looping 3D-style text marquee behind a cut-out photo.
   Layers: JJ.JPG -> scrolling text (warped like a curved band) -> photo PNG. */
(function () {
  const W = 1448, H = 1086;
  const CFG = {
    bg: "#673881",            // light purple background
    face: "#f7f7f7",          // letter face
    side: "#9bc3ff",          // 3D extrusion colour
    edge: "#000000",          // thin outline
    // ?phrase=A|clubdiamond|B|diamondclub swaps the words (used by subscription.html)
    phrase: new URLSearchParams(location.search).get("phrase")?.split("|") || ["VIDEO EDITOR", "clubdiamond", "MOTION DESIGNER", "diamondclub"],
    fontSize: 140,
    centerY: 660,             // vertical centre of the text band
    depth: 8,                // extrusion depth in px
    speed: 500,               // px per second (matches the reference pace)
    curve: 0.60,              // how much the ends grow -> fake 3D cylinder
    lift: 8                  // how much the ends rise
  };

  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d");
  const bgPhoto = new Image();
  bgPhoto.src = "JJ.jpg";   // exact case: Linux hosts are case-sensitive
  const photo = new Image();
  photo.src = "assets/person.png";

  let strip, period;

  function club(c, x, y, s) {           // ♣ drawn as paths (no font/emoji issues)
    const r = s * 0.24;
    c.beginPath();
    c.arc(x, y - s * 0.22, r, 0, Math.PI * 2);
    c.arc(x - s * 0.25, y + s * 0.1, r, 0, Math.PI * 2);
    c.arc(x + s * 0.25, y + s * 0.1, r, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(x - s * 0.06, y); c.lineTo(x + s * 0.06, y);
    c.lineTo(x + s * 0.2, y + s * 0.5); c.lineTo(x - s * 0.2, y + s * 0.5);
    c.closePath(); c.fill();
  }
  function diamond(c, x, y, s) {        // ♦
    c.beginPath();
    c.moveTo(x, y - s * 0.5); c.lineTo(x + s * 0.34, y);
    c.lineTo(x, y + s * 0.5); c.lineTo(x - s * 0.34, y);
    c.closePath(); c.fill();
  }

  function buildStrip() {
    const fs = CFG.fontSize, gap = fs * 0.45, sym = fs * 0.55;
    const m = document.createElement("canvas").getContext("2d");
    m.font = fs + "px Rye";
    // layout one period
    const items = []; let x = 0;
    CFG.phrase.forEach(p => {
      if (p === "clubdiamond" || p === "diamondclub") {
        const order = p === "clubdiamond" ? ["club", "diamond"] : ["diamond", "club"];
        x += gap * 0.5;
        order.forEach(k => { items.push({ k, x: x + sym * 0.5 }); x += sym * 0.95; });
        x += gap * 0.5;
      } else {
        items.push({ k: "text", t: p, x }); x += m.measureText(p).width + gap * 0.4;
      }
    });
    period = Math.round(x);
    const h = Math.ceil(fs * 1.4 + CFG.depth);
    strip = document.createElement("canvas");
    strip.width = period * 2 + 40; strip.height = h;
    const c = strip.getContext("2d");
    c.font = fs + "px Rye"; c.textBaseline = "middle";
    const base = h / 2 - CFG.depth / 2;
    const draw = (ox, oy, color) => {
      c.fillStyle = color;
      for (let rep = 0; rep < 2; rep++) items.forEach(it => {
        const X = it.x + rep * period + ox, Y = base + oy;
        if (it.k === "text") c.fillText(it.t, X, Y);
        else if (it.k === "club") club(c, X, Y - fs * 0.05, sym);
        else diamond(c, X, Y, sym);
      });
    };
    for (let d = CFG.depth; d > 0; d--) draw(d * 0.7, d, CFG.side);   // extrusion
    c.lineWidth = 3; c.strokeStyle = CFG.edge;
    for (let rep = 0; rep < 2; rep++) items.forEach(it => {
      if (it.k === "text") c.strokeText(it.t, it.x + rep * period, base);
    });
    draw(0, 0, CFG.face);                                               // face
  }

  // Render the scene at time t (seconds). Exposed for video export.
  function renderAt(t) {
    ctx.clearRect(0, 0, W, H);
    if (bgPhoto.complete && bgPhoto.naturalWidth > 0) ctx.drawImage(bgPhoto, 0, 0, W, H);   // JJ.jpg already has the transparent cloud-shaped top
    const scroll = (t * CFG.speed) % period;
    const sh = strip.height, slice = 4;
    for (let x = 0; x < W; x += slice) {
      const n = (x + slice / 2 - W / 2) / (W / 2);   // -1..1
      const s = 1 + CFG.curve * n * n;
      const dh = sh * s;
      const y = CFG.centerY - dh / 2 - CFG.lift * n * n;
      ctx.drawImage(strip, scroll + x, 0, slice, sh, x, y, slice + 0.6, dh);
    }
    if (photo.complete && photo.naturalWidth > 0) ctx.drawImage(photo, 0, 0, W, H);
  }

  function start() {
    buildStrip();
    window.renderAt = renderAt;
    window.loopSeconds = period / CFG.speed;
    window.animReady = true;
    if (!window.EXPORT_MODE) {
      if (window.Layer) Layer.start(document.getElementById("root"), renderAt);   // plays only after the intro, only on screen
      else { const t0 = performance.now(); const tick = now => { renderAt((now - t0) / 1000); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
    }
  }

  Promise.all([
    document.fonts.load(CFG.fontSize + "px Rye"),
    new Promise(r => { if (bgPhoto.complete) r(); else { bgPhoto.onload = r; bgPhoto.onerror = r; } }),
    new Promise(r => { if (photo.complete) r(); else { photo.onload = r; photo.onerror = r; } })
  ]).then(start);
})();
