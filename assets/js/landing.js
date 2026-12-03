/* Home page widgets: "watch the agent grow", count-up stats, the terminal. Only acts if the elements exist. */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const onceVisible = (node, fn) => {
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: 0.35 });
    io.observe(node);
  };

  /* ------------------------------------------------------- watch the agent grow */

  const CHAPTERS = [
    { n: 0, t: "Foundations", add: "A model and one tool: it can tell the time.", br: "A model alone can't look anything up.", href: "chapters/01-foundations/index.html" },
    { n: 1, t: "Harness Engineering", add: "Context, tools and a loop, with a trace of every step.", br: "It guessed a delivery date.", href: "chapters/02-harness-engineering/index.html" },
    { n: 2, t: "Loop Engineering", add: "Receipts, budgets, an evidence check and safe retries.", br: "It said the refund failed. $89 went out.", href: "chapters/03-loop-engineering/index.html" },
    { n: 3, t: "Context Engineering", add: "Search that finds the current page, and only what's needed.", br: "It quoted last year's 60-day policy.", href: "chapters/04-context-engineering/index.html" },
    { n: 4, t: "Tool Design", add: "Tools the model can't misuse, served over MCP.", br: "It picked the wrong tool for the job.", href: "chapters/05-tool-design.html" },
    { n: 5, t: "Memory Architecture", add: "Memory that expires on time and forgets on request.", br: "It forgot the customer between messages.", href: "chapters/06-memory-architecture.html" },
    { n: 6, t: "Orchestration Patterns", add: "A front desk, three specialists and a reviewer.", br: "One agent, far too many rules.", href: "chapters/07-orchestration-patterns.html" },
    { n: 7, t: "Guardrails & Permissions", add: "Injection defences, with the important rules in code.", br: "A ticket told it to refund everything.", href: "chapters/08-guardrails-and-human-approval.html" },
    { n: 8, t: "Evals for Agents", add: "A golden dataset and a judge you can trust, in CI.", br: "A prompt tweak quietly broke three tickets.", href: "chapters/09-evals-for-agents.html" },
    { n: 9, t: "Human-in-the-Loop", add: "Approval gates, hand-offs and a review queue.", br: "$438 needs a person, not a guess.", href: "chapters/08-guardrails-and-human-approval.html" },
    { n: 10, t: "Observability & Tracing", add: "Traces for the whole team, dashboards and alerts.", br: "Why did the bill double?", href: "chapters/10-observability-and-tracing.html" },
  ];

  // The diagram. Every group carries data-ch: it appears when that chapter is reached.
  const GROW_SVG = `
<svg viewBox="0 0 600 410" xmlns="http://www.w3.org/2000/svg">
  <g data-ch="8"><rect x="372" y="6" width="150" height="26" rx="13" fill="#FFF1EC"/><text x="447" y="23" class="lbl" text-anchor="middle">evals · pass^3 ▮▮▮</text></g>

  <g data-ch="1">
    <rect x="118" y="44" width="364" height="306" rx="16" fill="none" stroke="#1D7581" stroke-width="1.3" stroke-dasharray="6 6"/>
    <text x="134" y="64" class="mono" style="fill:#1D7581">harness</text>
  </g>

  <g data-ch="0"><rect x="8" y="176" width="86" height="40" rx="12" fill="#EEF4F3"/><text x="51" y="200" class="lbl" text-anchor="middle">customer</text></g>
  <g data-ch="0"><path d="M94 196 L240 196" stroke="#111414" stroke-width="1.2"/></g>
  <g data-ch="7"><path d="M104 182 l12 -5 l12 5 v10 c0 8 -6 13 -12 16 c-6 -3 -12 -8 -12 -16 z" fill="#111414"/><text x="116" y="230" class="mono" text-anchor="middle" style="fill:#111414">guard</text></g>

  <g data-ch="0">
    <rect x="240" y="150" width="96" height="96" rx="14" fill="#FF6A4D"/>
    <text x="288" y="203" class="lbl" text-anchor="middle" style="fill:#fff">MODEL</text>
  </g>
  <g data-ch="6"><text x="288" y="220" class="mono" text-anchor="middle" style="fill:#fff">front desk</text></g>

  <g data-ch="0"><rect x="150" y="300" width="118" height="26" rx="8" class="box"/><text x="209" y="317" class="lbl" text-anchor="middle">get_current_time</text><path d="M244 240 L222 300" stroke="#111414" stroke-width="1.1"/></g>

  <g data-ch="1">
    <path d="M336 175 L380 108" stroke="#111414" stroke-width="1.1"/><path d="M336 190 L380 143" stroke="#111414" stroke-width="1.1"/><path d="M336 205 L380 178" stroke="#111414" stroke-width="1.1"/>
    <rect x="380" y="95" width="90" height="26" rx="8" class="box"/><text x="425" y="112" class="lbl" text-anchor="middle">lookup_order</text>
    <rect x="380" y="130" width="90" height="26" rx="8" class="box"/><text x="425" y="147" class="lbl" text-anchor="middle">check_stock</text>
    <rect x="380" y="165" width="90" height="26" rx="8" class="box"/><text x="425" y="182" class="lbl" text-anchor="middle">search_help</text>
    <path d="M262 246 C 262 282, 314 282, 314 246" fill="none" stroke="#FF6A4D" stroke-width="1.4"/>
    <text x="134" y="340" class="mono">traces/*.jsonl</text>
  </g>
  <g data-ch="4"><rect x="372" y="86" width="106" height="160" rx="10" fill="none" stroke="#111414" stroke-dasharray="3 4"/><text x="425" y="240" class="mono" text-anchor="middle">mcp server</text></g>

  <g data-ch="2">
    <rect x="380" y="200" width="90" height="22" rx="6" fill="#E4F1EF"/><text x="425" y="215" class="lbl" text-anchor="middle" style="fill:#165E68">issue_refund ✓</text>
    <rect x="134" y="76" width="96" height="24" rx="12" fill="#F6F5F1" stroke="#CDD1CE"/><text x="182" y="92" class="lbl" text-anchor="middle">budget $0.50</text>
    <circle cx="494" cy="196" r="11" fill="#EFEAF8" stroke="#8A6BC1"/><text x="494" y="200" class="lbl" text-anchor="middle" style="fill:#5B3F92">✓</text>
  </g>

  <g data-ch="3">
    <rect x="140" y="118" width="64" height="44" rx="6" fill="#fff" stroke="#CDD1CE"/><rect x="134" y="112" width="64" height="44" rx="6" fill="#fff" stroke="#111414"/>
    <text x="166" y="138" class="lbl" text-anchor="middle">help ✓</text><text x="166" y="176" class="mono" text-anchor="middle">current only</text>
  </g>

  <g data-ch="5">
    <ellipse cx="186" cy="226" rx="24" ry="6" fill="#fff" stroke="#111414"/><path d="M162 226 v24 a24 6 0 0 0 48 0 v-24" fill="#fff" stroke="#111414"/>
    <text x="186" y="274" class="mono" text-anchor="middle">memory</text>
  </g>

  <g data-ch="6">
    <rect x="240" y="104" width="96" height="26" rx="8" fill="#FFF1EC" stroke="#FF6A4D"/><text x="288" y="121" class="lbl" text-anchor="middle">reviewer</text>
    <rect x="300" y="290" width="54" height="22" rx="6" fill="#FFF1EC" stroke="#FF6A4D"/><text x="327" y="305" class="lbl" text-anchor="middle">orders</text>
    <rect x="360" y="290" width="54" height="22" rx="6" fill="#FFF1EC" stroke="#FF6A4D"/><text x="387" y="305" class="lbl" text-anchor="middle">billing</text>
    <rect x="420" y="290" width="54" height="22" rx="6" fill="#FFF1EC" stroke="#FF6A4D"/><text x="447" y="305" class="lbl" text-anchor="middle">product</text>
    <path d="M320 246 L327 290 M330 240 L387 290 M336 232 L447 290" stroke="#FF6A4D" stroke-width="1"/>
  </g>

  <g data-ch="0"><path d="M336 196 L512 196" stroke="#111414" stroke-width="1.2"/><rect x="512" y="176" width="82" height="40" rx="12" fill="#1D7581"/><text x="553" y="200" class="lbl" text-anchor="middle" style="fill:#fff">reply</text></g>

  <g data-ch="9">
    <circle cx="549" cy="262" r="10" fill="#111414"/><path d="M531 296 c0 -14 8 -22 18 -22 s18 8 18 22 z" fill="#111414"/>
    <text x="549" y="314" class="mono" text-anchor="middle">approves</text><text x="549" y="328" class="mono" text-anchor="middle">&gt; $100</text>
  </g>

  <g data-ch="10">
    <rect x="118" y="362" width="364" height="40" rx="10" fill="#111414"/>
    <path d="M134 390 L160 384 L186 388 L212 372 L238 380 L264 376 L290 386 L316 368" fill="none" stroke="#6FD3C3" stroke-width="1.6"/>
    <text x="466" y="387" class="mono" text-anchor="end" style="fill:#E8ECEA">traces · cost · alerts</text>
  </g>
</svg>`;

  function mountGrow(root) {
    root.innerHTML = "";
    const chips = el("div", "grow-chips");
    const body = el("div", "grow-body");
    const stage = el("div", "grow-stage");
    stage.innerHTML = GROW_SVG;
    const info = el("div", "grow-info");
    body.append(stage, info);
    root.append(chips, body);

    const groups = [...stage.querySelectorAll("[data-ch]")];
    const buttons = CHAPTERS.map(c => {
      const b = el("button", "grow-chip");
      b.type = "button";
      b.append(el("b", null, String(c.n)), document.createTextNode(c.t.split(" ")[0].replace("&", "")));
      b.addEventListener("click", () => { stop(); show(c.n); });
      chips.append(b);
      return b;
    });
    const play = el("button", "grow-play", "▶ Play all");
    play.type = "button";
    play.addEventListener("click", () => { stop(); autoplay(0); });
    chips.append(play);

    let current = -1, auto = null;
    function show(n) {
      groups.forEach(g => {
        const ch = +g.dataset.ch;
        g.classList.toggle("in", ch <= n);
        g.classList.toggle("new", ch === n && n !== current);
      });
      buttons.forEach((b, i) => { b.setAttribute("aria-pressed", String(i === n)); b.classList.toggle("done", i < n); });
      const c = CHAPTERS[n];
      info.innerHTML = "";
      const progress = el("div", "gi-progress"); const bar = el("i"); bar.style.width = `${((n + 1) / CHAPTERS.length) * 100}%`; progress.append(bar);
      const go = el("a", "gi-go", n <= 2 ? `Open Chapter ${n} →` : `See the outline →`); go.href = c.href;
      info.append(el("span", "gi-n", `Chapter ${n}`), el("span", "gi-t", c.t), el("span", "gi-break", `It breaks: ${c.br}`),
                  el("span", "gi-add", `You add: ${c.add}`), progress, go);
      current = n;
    }
    function stop() { if (auto) { clearTimeout(auto); timers.delete(auto); auto = null; } }
    function autoplay(from) {
      show(from);
      if (from < CHAPTERS.length - 1) auto = later(() => autoplay(from + 1), reduce ? 0 : 2300);
    }
    show(0);
    if (!reduce) onceVisible(root, () => { if (current === 0) autoplay(0); });
    else show(CHAPTERS.length - 1);
  }

  /* --------------------------------------------------------------- count up */

  function mountCount(node) {
    const target = +node.dataset.count;
    if (reduce) return;
    node.textContent = "0";
    onceVisible(node, () => {
      const start = performance.now(), dur = 900;
      const tick = now => {
        const p = Math.min(1, (now - start) / dur);
        node.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1 && document.body.contains(node)) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  /* --------------------------------------------------------------- terminal */

  const TERM = [
    ["cmd", "$ pytest -k step3"], ["dim", "collected 18 items / 12 deselected / 6 selected"],
    ["bad", "FAILED test_step3_refund_claim_needs_a_refund_receipt"],
    ["bad", "FAILED test_step3_follow_up_promise_needs_a_handoff"],
    ["bad", "FAILED test_step3_bad_reply_goes_back_for_one_rewrite"],
    ["bad", "6 failed"], ["dim", ""], ["dim", "# write unbacked_claims() in starter/agent.py ..."], ["dim", ""],
    ["cmd", "$ pytest -k step3"], ["good", "......   6 passed"], ["dim", ""],
    ["cmd", "$ python starter/agent.py --ticket T-02 --fault timeout_after_commit"],
    ["", "I've refunded $89.00 to your card (RF-20001)."],
    ["good", "store: 1 refund, $89.00. Paid once."],
  ];

  function mountTerm(root) {
    const pre = root.querySelector(".term-body");
    if (reduce) { pre.innerHTML = TERM.map(([k, t]) => `<span class="t-${k}">${t}</span>`).join("\n"); return; }
    let started = false;
    const run = () => {
      if (!document.body.contains(root)) return;
      pre.innerHTML = "";
      let t = 0;
      TERM.forEach(([kind, text]) => {
        later(() => {
          const line = el("span", kind ? `t-${kind}` : "");
          pre.append(line, "\n");
          if (kind === "cmd") { [...text].forEach((ch, i) => later(() => { line.textContent += ch; }, i * 28)); }
          else line.textContent = text;
        }, t);
        t += kind === "cmd" ? text.length * 28 + 450 : (kind === "bad" || kind === "good" ? 260 : 380);
      });
      later(() => { const c = el("span", "t-caret", " "); pre.append(c); }, t);
      later(run, t + 4200);
    };
    onceVisible(root, () => { if (!started) { started = true; run(); } });
  }


  /* -------------------------------------------- hero: halftone dots pop under the cursor */

  // The halftone image was printed on a 6 px grid at 900 px wide (see the build notes).
  // This overlay redraws only the dots near the pointer: bigger, and in the colours of
  // the colourised robot, easing back when the pointer moves away.
  function mountHalftone(stack) {
    // default: the dots near the pointer grow and take colour (the hero robot).
    // data-mode="flat": flat colour squares on a coarser grid, with a gap between them (the team photo).
    const SRC_W = +(stack.dataset.srcw || 900), CELL = +(stack.dataset.cell || 6), RADIUS = +(stack.dataset.radius || 110), GROW = 1.6;
    const FLAT = stack.dataset.mode === "flat";
    const img = stack.querySelector("img");
    const canvas = el("canvas"); stack.append(canvas);
    const ctx = canvas.getContext("2d");
    const data = new Image(); data.src = stack.dataset.halftone;
    // data-auto: when nobody is pointing at it, a ghost pointer drifts over the image on a slow loop,
    // so the effect plays by itself (and on phones, which have no hover). A real pointer takes over.
    const AUTO = "auto" in stack.dataset;
    let cols, rows, lum, rgb, pop, ptr = null, raf = 0, ghost = null, onScreen = false, userUntil = 0;
    const active = new Set();                    // cells still easing back: drawn even far from the pointer

    data.onload = () => {
      cols = Math.ceil(SRC_W / CELL); rows = Math.ceil((data.naturalHeight * SRC_W / data.naturalWidth) / CELL);
      const off = document.createElement("canvas"); off.width = cols; off.height = rows;
      const o = off.getContext("2d"); o.drawImage(data, 0, 0, cols, rows);
      const px = o.getImageData(0, 0, cols, rows).data;
      lum = new Float32Array(cols * rows); rgb = new Array(cols * rows); pop = new Float32Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) {
        const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
        lum[i] = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        // push the colour a little richer so it reads against the ink
        const m = (r + g + b) / 3, k = 1.35;
        rgb[i] = `rgb(${clamp(m + (r - m) * k)},${clamp(m + (g - m) * k)},${clamp(m + (b - m) * k)})`;
      }
      kick();   // the ghost may have been asked to start before the colours arrived
    };
    const clamp = v => Math.max(0, Math.min(255, Math.round(v)));

    function size() {
      const r = stack.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    // The ghost's path: two slow, out-of-step sine waves per axis, kept over the robot's head and body.
    function ghostAt(t) {
      const w = stack.clientWidth, h = stack.clientHeight;
      return { x: w * (0.5 + 0.27 * Math.sin(t * 0.42) + 0.07 * Math.sin(t * 1.27 + 0.6)),
               y: h * (0.40 + 0.20 * Math.sin(t * 0.57 + 1.1) + 0.06 * Math.cos(t * 1.61)) };
    }
    function frame(now) {
      raf = 0;
      if (!lum || !document.body.contains(stack)) return;
      const w = stack.clientWidth, s = w / SRC_W, cell = CELL * s, reach = RADIUS;
      const autoOn = AUTO && onScreen && !ptr && (now || performance.now()) > userUntil;
      ghost = autoOn ? ghostAt((now || performance.now()) / 1000) : null;
      const at = ptr || ghost;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Only the cells near the pointer, plus those still fading, need work.
      const cand = new Set(active);
      if (at) {
        const x0 = Math.max(0, Math.floor((at.x - reach) / cell)), x1 = Math.min(cols - 1, Math.ceil((at.x + reach) / cell));
        const y0 = Math.max(0, Math.floor((at.y - reach) / cell)), y1 = Math.min(rows - 1, Math.ceil((at.y + reach) / cell));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) cand.add(y * cols + x);
      }
      active.clear();
      let busy = false;
      for (const i of cand) {
        {
          const x = i % cols, y = (i - x) / cols, cx = (x + 0.5) * cell, cy = (y + 0.5) * cell;
          let target = 0;
          if (at) { const d = Math.hypot(cx - at.x, cy - at.y); if (d < reach) target = 1 - d / reach; }
          pop[i] += (target - pop[i]) * 0.18;
          if (pop[i] < 0.02) { pop[i] = target > 0 ? pop[i] : 0; if (!target) continue; }
          active.add(i);
          busy = busy || Math.abs(target - pop[i]) > 0.01 || pop[i] > 0.02;
          const f = pop[i] * pop[i] * (3 - 2 * pop[i]);              // smoothstep
          if (FLAT) {
            const side = cell * (0.22 + 0.66 * f);
            ctx.globalAlpha = Math.min(1, 0.25 + 1.1 * f);
            ctx.fillStyle = rgb[i]; ctx.fillRect(cx - side / 2, cy - side / 2, side, side);
            continue;
          }
          const base = Math.max(0.12 + 0.45 * f, 1 - lum[i]) * cell * 0.7;   // pale dots grow too, so their colour shows
          const r = base * (1 + GROW * f);
          ctx.globalAlpha = Math.min(1, 0.15 + f);
          ctx.fillStyle = rgb[i];
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (busy || ptr || ghost || (AUTO && onScreen)) raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    stack.addEventListener("pointermove", e => { const r = stack.getBoundingClientRect(); ptr = { x: e.clientX - r.left, y: e.clientY - r.top }; kick(); });
    stack.addEventListener("pointerleave", () => { ptr = null; userUntil = performance.now() + 1200; kick(); });   // the ghost returns after a beat
    if (AUTO && "IntersectionObserver" in window) {
      // run the ghost only while the image is on screen
      new IntersectionObserver(es => { onScreen = es.some(e => e.isIntersecting); if (onScreen) kick(); }).observe(stack);
    }
    window.addEventListener("resize", () => { size(); kick(); });
    if (img.complete) size(); else img.addEventListener("load", size);
    size();
  }

  function mountAll() {
    timers.forEach(clearTimeout); timers.clear();
    document.querySelectorAll("[data-grow]").forEach(mountGrow);
    document.querySelectorAll("[data-count]").forEach(mountCount);
    document.querySelectorAll("[data-term]").forEach(mountTerm);
    if (!reduce) document.querySelectorAll("[data-halftone]").forEach(mountHalftone);
  }
  if (window.document$ && typeof window.document$.subscribe === "function") window.document$.subscribe(mountAll);
  else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountAll);
  else mountAll();
})();

// Cinematic release: the hero link opens a pop-up player, paused on the poster with a big play
// button; it starts (with sound) only when that is pressed. Closing stops it and resets it.
// Listeners sit on the document in the capture phase, so they work however the landing page arrived:
// Material's instant navigation swaps page content without re-running this file, and its own link
// handler would otherwise turn the click into a plain "#film" hash change.
(function () {
  if (window.__aecFilm) return;            // bind once, even if this file is loaded again
  window.__aecFilm = true;
  const parts = (el) => {
    const dlg = el && el.closest('.lp-film-modal');
    return dlg ? { dlg, v: dlg.querySelector('video') } : null;
  };
  const reset = ({ dlg, v }) => { v.pause(); v.controls = false; dlg.classList.remove('is-playing'); try { v.currentTime = 0; } catch (e) {} };
  document.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (!t) return;
    const link = t.closest('.lp-film-link');
    if (link) {
      const dlg = document.querySelector('.lp-film-modal');
      if (!dlg || !dlg.showModal) return;    // no dialog support: let the link do nothing harmful
      e.preventDefault(); e.stopPropagation();
      const v = dlg.querySelector('video');
      if (!v.getAttribute('src')) { v.src = link.dataset.film; v.preload = 'metadata'; }
      if (!dlg.open) dlg.showModal();
      return;
    }
    const p = parts(t);
    if (!p) return;
    if (t.closest('.lp-film-bigplay')) { p.dlg.classList.add('is-playing'); p.v.controls = true; p.v.muted = false; p.v.play(); }
    else if (t.closest('.lp-film-close') || t === p.dlg) p.dlg.close();     // x, or click outside the film
  }, true);
  // 'ended' and 'close' don't bubble, but capture-phase listeners on the document still see them.
  document.addEventListener('ended', (e) => { const p = parts(e.target); if (p) reset(p); }, true);
  document.addEventListener('close', (e) => {
    const p = parts(e.target); if (!p) return;
    reset(p);
    if (wantsFilm()) {                       // a reload shows the page, not the film again
      const q = new URLSearchParams(location.search); q.delete('film');
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
    }
  }, true);  // Esc, x, outside click
  // A shared link ending in #film (e.g. /awesome-engineering-course/#film) opens the page with the player
  // already up, paused on its play button: browsers block autoplay with sound, so one tap starts it.
  // ?film does the same and is the one to put in emails: click trackers (Outlook Safe Links, newsletter
  // tools) can drop the #part when they redirect, but they keep the query.
  const wantsFilm = () => location.hash === '#film' || new URLSearchParams(location.search).has('film');
  const openFromHash = () => {
    if (!wantsFilm()) return;
    const dlg = document.querySelector('.lp-film-modal'), link = document.querySelector('.lp-film-link');
    if (!dlg || !dlg.showModal || !link || dlg.open) return;
    const v = dlg.querySelector('video');
    if (!v.getAttribute('src')) { v.src = link.dataset.film; v.preload = 'metadata'; }
    dlg.showModal();
  };
  if (window.document$ && window.document$.subscribe) window.document$.subscribe(openFromHash);  // Material: every page load
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', openFromHash);
  else openFromHash();
  window.addEventListener('hashchange', openFromHash);   // link clicked into a tab already on the page: no reload
})();

// FDE Build Series tiles: play the episode in a pop-up. The iframe is made on open and removed on
// close, so nothing loads from YouTube until a visitor asks for it and playback stops on close.
// Capture-phase on the document, so it survives instant navigation. Modifier clicks still open YouTube.
(function () {
  if (window.__aecSeries) return; window.__aecSeries = true;
  document.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? e.target : null; if (!t) return;
    const tile = t.closest('a.lp-yt[data-yt]');
    if (tile) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const dlg = document.querySelector('.lp-yt-modal'); if (!dlg || !dlg.showModal) return;
      e.preventDefault(); e.stopPropagation();
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(tile.dataset.yt)}?autoplay=1&rel=0`;
      f.title = tile.querySelector('b') ? tile.querySelector('b').textContent : 'FDE Build Series';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      dlg.querySelector('.lp-yt-frame').replaceChildren(f);
      dlg.showModal();
      return;
    }
    const dlg = t.closest('.lp-yt-modal');
    if (dlg && (t.closest('.lp-yt-close') || t === dlg)) dlg.close();
  }, true);
  document.addEventListener('close', (e) => {
    if (e.target instanceof Element && e.target.matches('.lp-yt-modal')) e.target.querySelector('.lp-yt-frame').replaceChildren();
  }, true);
})();

// "Star on GitHub": fill the star count from the GitHub API (cached for the visit; if it fails the count stays hidden).
(function () {
  "use strict";
  const REPO = "hamzafarooq/awesome-engineering-course", KEY = "aec-stars";
  const show = n => document.querySelectorAll("[data-star-count]").forEach(e => { e.textContent = Number(n).toLocaleString(); });
  function run() {
    if (!document.querySelector("[data-star-count]")) return;
    let cached = null; try { cached = sessionStorage.getItem(KEY); } catch (e) {}
    if (cached) return show(cached);
    fetch("https://api.github.com/repos/" + REPO).then(r => r.ok ? r.json() : null).then(d => {
      if (!d || typeof d.stargazers_count !== "number") return;
      try { sessionStorage.setItem(KEY, d.stargazers_count); } catch (e) {}
      show(d.stargazers_count);
    }).catch(() => {});
  }
  if (window.document$ && typeof window.document$.subscribe === "function") window.document$.subscribe(run);
  else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
