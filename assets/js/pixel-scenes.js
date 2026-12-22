/* Pixel clip scenes for Module 1 (Chapters 2 and 3). Each draws a frame for time t with the helpers in
 * assets/js/pixel-clips.js. Text and numbers match the pages they sit on; change both together.
 * Later modules keep their scenes in pixel-scenes-chNN.js, added to mkdocs.yml when the module opens.
 */
(function () {
  "use strict";
  if (!window.PixelClips) return;
  const SCENES = window.PixelClips.scenes;
  const { rise, lerp, typed, trail, textW, caption, sparkle, drop } = window.PixelClips.api;

  /* ------------------------------------------------------------ helpers */

  // The project pages (2.9, 3.9): tick a checklist, then push PROJECT.md.
  function checklist(title, items, lines) {
    return {
      w: 480, h: 124, period: 7, still: 6.2,
      draw(g, t) {
        caption(g, title);
        items.forEach((it, i) => {
          const at = 0.3 + i * 0.5, y = 26 + i * 18;
          g.fade(rise(t, at - 0.2), () => g.checkbox(8, y, t >= at));
          g.fade(rise(t, at), () => g.text(it, 26, y + 2, "k"));
          if (t >= at && t < at + 0.3) sparkle(g, 13, y + 5, t - at);
        });
        const tx = 284, ty = 26, tw = 188, th = 88;
        g.fade(rise(t, 2.9), () => {
          g.terminal(tx, ty, tw, th);
          g.text("$ GIT PUSH", tx + 8, ty + 17, "l", typed(t, 3.1));
          g.fade(rise(t, 3.8), () => g.text(lines[0], tx + 8, ty + 31, "a"));
          g.fade(rise(t, 4.2), () => g.text(lines[1], tx + 8, ty + 45, "o"));
          const bw = tw - 16, p = rise(t, 4.6, 1.0);
          g.fade(rise(t, 4.6), () => { g.box(tx + 8, ty + 60, bw, 9, "g", "n"); g.rect(tx + 10, ty + 62, Math.floor((bw - 4) * p / 6) * 6, 5, "a"); });
          g.fade(rise(t, 5.7), () => g.text("PUSHED ✓", tx + 8, ty + 74, "a"));
        });
      },
    };
  }

  /* ------------------------------------------------------------- scenes */

  // Chapter 2: a customer asks where order 10421 is; the harness adds context, the model asks for
  // lookup_order, the store answers, the reply goes back, and each step lands in the trace.
  SCENES["harness-2-0"] = {
    w: 480, h: 164, period: 11, still: 9.5,
    draw(g, t) {
      g.text("CH 2 · THE HARNESS YOU'LL BUILD", 8, 8, "g");

      // harness box: draws itself, then its label
      const hx = 132, hy = 40, hw = 216, hh = 102;
      const flash = t > 2.5 && t < 2.75;
      g.fade(rise(t, 0.6, 0.4), () => g.rect(hx + 1, hy + 1, hw - 2, hh - 2, "m"));
      g.dashedBox(hx, hy, hw, hh, flash ? "c" : "t", rise(t, 0.2, 0.6));
      g.fade(rise(t, 0.8), () => { g.text("HARNESS", hx + 8, hy + 8, "t"); g.text("· YOUR CODE", hx + 52, hy + 8, "g"); });

      // customer and store
      const px0 = 18, py0 = 50;
      g.fade(rise(t, 0.3), () => g.person(px0, py0));
      const sx = 386, sy = 46;
      g.fade(rise(t, 0.6), () => g.store(sx, sy));

      // the question
      const q = "WHERE'S 10421?";
      g.fade(rise(t, 1.0, 0.2), () => {
        g.bubble(8, 24, textW(q) + 13, 15, "k", "w", 24, "down");
        g.text(q, 14, 28, "k", typed(t, 1.05));
      });

      // the ticket travels into the harness
      if (t >= 1.9 && t < 2.55) { const ex = lerp(46, hx - 8, rise(t, 1.9, 0.6)); g.sprite("envelope", ex, 62); trail(g, ex - 2, 66, 1, 3, "l"); }

      // the harness adds context, tools, loop
      const chip = (label, x, at) => g.fade(rise(t, at), () => { g.box(x, hy + 24, textW(label) + 11, 15, "d", "T", "s"); g.text(label, x + 6, hy + 28, "d"); });
      chip("CONTEXT", hx + 8, 2.7);
      chip("TOOLS", hx + 68, 3.0);
      chip("LOOP", hx + 116, 3.3);

      // the model, thinking, then asking for a tool
      const mx = hx + 10, my = hy + 50;
      const thinking = t > 3.7 && t < 4.15;
      g.fade(rise(t, 3.6), () => { g.shadow(mx + 18, my + 39, 16, 2); g.iso(mx, my, 36, 18, thinking && Math.floor(t * 8) % 2); });
      if (thinking) for (let i = 0; i < 3; i++) if (Math.floor(t * 6) % 3 >= i) g.rect(mx + 46 + i * 5, my + 17, 3, 3, "k");
      g.text("→ LOOKUP_ORDER", mx + 46, my + 15, "k", typed(t, 4.15));

      // the call goes out to the store, the answer comes back
      const py = my + 30;
      if (t >= 4.95 && t < 5.65) { const cx = lerp(mx + 40, sx - 14, rise(t, 4.95, 0.7)); g.sprite("call", cx, py); trail(g, cx - 1, py + 3, 1, 4, "c"); }
      g.fade(rise(t, 5.7, 0.15), () => {
        const tag = "ETA NOV 8";
        g.box(sx + 4, sy + 82, textW(tag) + 11, 15, "d", "T", "s");
        g.text(tag, sx + 10, sy + 86, "d");
      });
      if (t >= 6.1 && t < 6.8) { const rx = lerp(sx - 14, mx + 40, rise(t, 6.1, 0.7)); g.sprite("reply", rx, py); trail(g, rx + 12, py + 3, -1, 4, "t"); }

      // the reply goes to the customer
      if (t >= 7.2 && t < 7.85) { const ex = lerp(hx - 8, 46, rise(t, 7.2, 0.6)); g.sprite("envelope", ex, 62); trail(g, ex + 16, 66, -1, 3, "l"); }
      const a = "IT ARRIVES NOV 8.";
      g.fade(rise(t, 7.9, 0.2), () => {
        g.bubble(6, 104, textW(a) + 13, 15, "d", "t", 26, "up");
        g.text(a, 12, 108, "w", typed(t, 7.95));
      });
      g.fade(rise(t, 8.8, 0.15), () => g.text("✓", px0 + 28, py0 + 2, "t"));

      // every step lands in the trace
      let tx = hx;
      const ty = hy + hh + 10;
      for (const [word, col, at] of [["TRACE ▸", "g", 4.15], ["MODEL", "c", 4.15], ["·", "g", 5.7], ["TOOL", "t", 5.7], ["·", "g", 7.0], ["MODEL", "c", 7.0]]) {
        const x0 = tx;
        g.fade(rise(t, at), () => g.text(word, x0, ty, col));
        tx += textW(word) + 6;
      }
    },
  };


  SCENES["project-2-9"] = checklist("PROJECT · ADD A TOOL, PROVE IT HELPS",
    ["LIST_MY_ORDERS", "CUSTOMER ID FROM THE TICKET", "3 EVAL CASES", "CAN'T LIST SOMEONE ELSE'S", "EVALS BEFORE + AFTER"],
    ["PROJECT.MD", "PASS^3: BEFORE → AFTER"]);

  SCENES["project-3-9"] = checklist("PROJECT · MAKE A SECOND ACTION SAFE",
    ["HOLD_DELIVERY + RECEIPT", "ONE HOLD PER ORDER", "HOLD CLAIMS CHECKED", "KEY: YES OR NO, AND WHY", "TESTS + 3 EVAL CASES"],
    ["PROJECT.MD", "MISMATCH: BEFORE → AFTER"]);

})();
