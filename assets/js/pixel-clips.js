/* Pixel clips: looping pixel-art animations, drawn on a small canvas and scaled up with hard edges.
 *
 *   <div class="pix" data-scene="harness-2-0" role="img" aria-label="..."></div>
 *
 * A scene draws one frame for a time t (seconds) with the helpers in `g`; scenes are registered in SCENES.
 * Motion steps at 12 frames a second, things appear and leave with an ordered-dither dissolve,
 * colours come from the course palette. Works with Material's instant navigation.
 * PixelClips.seek(t) holds every clip at time t (for reviews and screenshots), seek("still") at its finished frame;
 * seek(null) plays again.
 */
(function () {
  "use strict";

  const FPS = 12;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------- palette */
  const HEX = {
    w: "#FFFFFF", k: "#111414", g: "#6E7575", l: "#C9CCC8", o: "#F6F5F1", s: "#E7E5DF", e: "#D6D2C8",
    t: "#1D7581", d: "#165E68", u: "#3E929C", T: "#E4F1EF", m: "#EEF4F3",
    c: "#FF6A4D", C: "#C2412B", h: "#FF9A82", p: "#FFE9E3",
    b: "#2B2522", n: "#2B3131", y: "#F2C14E", Y: "#C99A2E", f: "#F3D9C4", a: "#6FD3C3", E: "#E8EEF9",
  };
  const COL = {};
  for (const [k, v] of Object.entries(HEX)) {
    const n = parseInt(v.slice(1), 16);
    COL[k] = (0xFF << 24 | (n & 0xFF) << 16 | (n >> 8 & 0xFF) << 8 | n >> 16) >>> 0;   // ABGR
  }

  /* ----------------------------------------------------------------- fonts */
  // big: 5x7, seven rows as hex pairs (5 bits each). small: 3x5, five rows as digits 0-7.
  // A glyph written as bit rows split by "/" sets its own width (small M, W, N and arrows need more than 3).
  const BIG = {
    A: "0E11111F111111", B: "1E11111E11111E", C: "0E11101010110E", D: "1C12111111121C", E: "1F10101E10101F",
    F: "1F10101E101010", G: "0E11101711110F", H: "1111111F111111", I: "0E04040404040E", J: "0702020202120C",
    K: "11121418141211", L: "1010101010101F", M: "111B1515111111", N: "11111915131111", O: "0E11111111110E",
    P: "1E11111E101010", Q: "0E11111115120D", R: "1E11111E141211", S: "0F10100E01011E", T: "1F040404040404",
    U: "1111111111110E", V: "11111111110A04", W: "1111111515150A", X: "11110A040A1111", Y: "1111110A040404",
    Z: "1F01020408101F",
    0: "0E11131519110E", 1: "040C040404040E", 2: "0E11010204081F", 3: "1F02040201110E", 4: "02060A121F0202",
    5: "1F101E0101110E", 6: "0608101E11110E", 7: "1F010204080808", 8: "0E11110E11110E", 9: "0E11110F01020C",
    " ": "00000000000000", ".": "00000000000C0C", ",": "000000000C0408", ":": "000C0C000C0C00", "?": "0E110102040004",
    "!": "04040404040004", "'": "0C040800000000", '"': "0A0A0A00000000", "-": "0000001F000000", _: "0000000000001F",
    "(": "02040808080402", ")": "08040202020408", "/": "00010204081000", $: "040F140E051E04", "×": "00110A040A1100",
    "·": "00000004000000", "→": "0004021F020400", "▸": "080C0E0F0E0C08", "✓": "000103161C0800", "#": "0A0A1F0A1F0A0A",
    "=": "00001F001F0000", "+": "0004041F040400", "%": "18190204081303", "[": "0E08080808080E", "]": "0E02020202020E",
    "<": "02040810080402", ">": "08040201020408", "^": "040A1100000000", "…": "00000000000015", "✕": "00110A040A1100",
    "&": "0C12140815120D", ";": "000C0C000C0408",
  };
  const SMALL = {
    A: "25755", B: "65656", C: "34443", D: "65556", E: "74647", F: "74644", G: "34553", H: "55755", I: "72227",
    J: "11152", K: "56465", L: "44447", M: "10001/11011/10101/10001/10001", N: "1001/1101/1011/1001/1001", O: "25552",
    P: "65644", Q: "25563", R: "65655", S: "34216", T: "72222", U: "55557", V: "55552", W: "10001/10001/10101/11011/10001",
    X: "55255", Y: "55222", Z: "71247",
    0: "75557", 1: "26227", 2: "61247", 3: "61216", 4: "55711", 5: "74616", 6: "34652", 7: "71222", 8: "75757", 9: "25316",
    " ": "00000", ".": "00002", ",": "00024", ":": "02020", "?": "61202", "!": "22202", "'": "22000", '"': "55000",
    "-": "00700", _: "00007", "(": "12221", ")": "42224", "/": "11244", $: "36236", "×": "05250", "·": "00200",
    "→": "00100/00010/11111/00010/00100", "▸": "46764", "✓": "00001/00010/10100/01000/00000", "#": "57575",
    "=": "07070", "+": "02720", "%": "51245", "[": "64446", "]": "31113", "<": "12421", ">": "42124",
  };
  function compile(table, w, h, parse) {
    const out = { h };
    for (const [ch, def] of Object.entries(table)) {
      out[ch] = def.includes("/")
        ? { w: def.indexOf("/"), rows: def.split("/").map(r => parseInt(r, 2)) }
        : { w, rows: parse(def) };
    }
    return out;
  }
  const FONTS = {
    big: compile(BIG, 5, 7, s => [0, 1, 2, 3, 4, 5, 6].map(i => parseInt(s.slice(i * 2, i * 2 + 2), 16))),
    small: compile(SMALL, 3, 5, s => [...s].map(Number)),
  };
  const glyph = (font, ch) => font[ch.toUpperCase()] || font["?"];
  const textW = (str, f = "big") => [...str].reduce((n, ch) => n + glyph(FONTS[f], ch).w + 1, 0) - 1;

  /* ------------------------------------------------------------ sprites */
  // One character per pixel, letters from the palette above, "." transparent.
  const SPRITES = {
    envelope: [
      "kkkkkkkkkkkkkkk",
      "kwwwwwwwwwwwwwk",
      "kskwwwwwwwwwksk",
      "kwsskwwwwwksswk",
      "kwwwsskwksswwwk",
      "kwwwwwskswwwwwk",
      "kwwwwwwswwwwwwk",
      "kwwwwwwwwwwwwwk",
      "ksssssssssssssk",
      "kkkkkkkkkkkkkkk",
    ],
    call: [
      ".kkkkkkkkk.",
      "kpphhhhhhck",
      "kphccccccCk",
      "khcckkkccCk",
      "khckccckcCk",
      "khcckkkccCk",
      "kcccccccCCk",
      ".kkkkkkkkk.",
    ],
    reply: [
      ".kkkkkkkkk.",
      "kwwTTTTTTtk",
      "kwTttttttdk",
      "kTttwwwttdk",
      "kTtwtttwtdk",
      "kTttwwwttdk",
      "ktttttttddk",
      ".kkkkkkkkk.",
    ],
  };

  SPRITES.coin = [
    "..kkk..",
    ".kyyyk.",
    "kywyyYk",
    "kyyyyYk",
    "kyyyYYk",
    ".kYYYk.",
    "..kkk..",
  ];
  SPRITES.magnifier = [
    "..kkkk......",
    ".kwTTTk.....",
    "kwTTTTTk....",
    "kTTTTTTk....",
    "kTTTTTTk....",
    "kTTTTTTk....",
    ".kTTTTk.....",
    "..kkkkbb....",
    "......bbb...",
    ".......bbb..",
    "........bbb.",
    ".........bb.",
  ];

  /* -------------------------------------------------------------- drawing */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function makeG(w, h, buf) {
    const g = {
      w, h, alpha: 1, master: 1,
      px(x, y, c) {
        x |= 0; y |= 0;
        if (x < 0 || y < 0 || x >= w || y >= h) return;
        const a = g.alpha * g.master;
        if (a < 1 && (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 >= a) return;
        buf[y * w + x] = COL[c] ?? COL.k;
      },
      rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) g.px(x + i, y + j, c); },
      // Checkerboard fill: a 50% dither, the pixel-art way to draw a soft shadow.
      checker(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) if ((x + i + y + j) % 2 === 0) g.px(x + i, y + j, c); },
      // A box with 1 px border, corner pixels cut (the course's rounded boxes), and an optional drop shadow.
      box(x, y, bw, bh, stroke, fill, shadow) {
        if (shadow) { g.rect(x + 2, y + bh, bw - 2, 2, shadow); g.rect(x + bw, y + 2, 2, bh - 2, shadow); }
        if (fill) g.rect(x + 1, y + 1, bw - 2, bh - 2, fill);
        for (let i = 1; i < bw - 1; i++) { g.px(x + i, y, stroke); g.px(x + i, y + bh - 1, stroke); }
        for (let j = 1; j < bh - 1; j++) { g.px(x, y + j, stroke); g.px(x + bw - 1, y + j, stroke); }
      },
      // The border of a box as a list of points, walked clockwise from the top-left; used to draw it growing.
      perimeter(x, y, bw, bh) {
        const p = [];
        for (let i = 1; i < bw - 1; i++) p.push([x + i, y]);
        for (let j = 1; j < bh - 1; j++) p.push([x + bw - 1, y + j]);
        for (let i = bw - 2; i >= 1; i--) p.push([x + i, y + bh - 1]);
        for (let j = bh - 2; j >= 1; j--) p.push([x, y + j]);
        return p;
      },
      dashedBox(x, y, bw, bh, c, upto = 1) {
        const p = g.perimeter(x, y, bw, bh);
        const n = Math.floor(p.length * upto);
        for (let i = 0; i < n; i++) if (i % 6 < 4) g.px(p[i][0], p[i][1], c);
      },
      hline(x0, x1, y, c) { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) g.px(x, y, c); },
      vline(x, y0, y1, c) { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) g.px(x, y, c); },
      // A flat dithered oval under a figure, so it stands on something.
      shadow(cx, cy, rx, ry = 2) {
        for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++)
          if ((i * i) / (rx * rx) + (j * j) / (ry * ry) <= 1 && (cx + i + cy + j) % 2 === 0) g.px(cx + i, cy + j, "e");
      },
      sprite(name, x, y) {
        const rows = SPRITES[name];
        for (let j = 0; j < rows.length; j++) {
          const r = rows[j];
          for (let i = 0; i < r.length; i++) { const ch = r[i]; if (ch !== ".") g.px(x + i, y + j, ch); }
        }
      },
      text(str, x, y, c = "k", chars = Infinity, f = "big") {
        const font = FONTS[f];
        let i = 0;
        for (const ch of str) {
          if (i++ >= chars) break;
          const { w: gw, rows } = glyph(font, ch);
          for (let j = 0; j < font.h; j++) for (let b = 0; b < gw; b++) if (rows[j] >> (gw - 1 - b) & 1) g.px(x + b, y + j, c);
          x += gw + 1;
        }
      },
      // A speech bubble: box with drop shadow and a tail at tx, pointing down ("down") or up ("up").
      bubble(x, y, bw, bh, stroke, fill, tx, dir) {
        g.box(x, y, bw, bh, stroke, fill, "s");
        if (dir === "down") {
          for (let j = 0; j < 4; j++) { g.rect(tx, y + bh - 1 + j, 4 - j, 1, fill); g.px(tx - 1 + 0, y + bh - 1 + j, stroke); g.px(tx + 4 - j, y + bh - 1 + j, stroke); }
          g.px(tx, y + bh + 3, stroke);
        } else if (dir === "left") {
          for (let i = 0; i < 4; i++) { g.rect(x - i, y + 4, 1, 4 - i, fill); g.px(x - i, y + 3, stroke); g.px(x - i, y + 8 - i, stroke); }
          g.px(x - 4, y + 4, stroke);
        } else {
          for (let j = 0; j < 4; j++) { g.rect(tx, y - j, 4 - j, 1, fill); g.px(tx - 1, y - j, stroke); g.px(tx + 4 - j, y - j, stroke); }
          g.px(tx, y - 4, stroke);
        }
      },
      // An isometric cube (2:1): the course's "model" block, w wide with sides h tall.
      // pal: top, left, right and highlight colours (coral by default).
      iso(x, y, w, h, glow, pal = {}) {
        const T = pal.top || "h", L = pal.left || "c", R = pal.right || "C", H = pal.hi || "p";
        const half = w / 2, q = half / 2;
        for (let i = 0; i < w; i++) {
          const d = i < half ? i : w - 1 - i;
          const up = Math.round(q - d / 2), low = Math.round(q + d / 2);
          for (let j = up; j <= low + h; j++) {
            let c;
            if (j === up || j === low + h || i === 0 || i === w - 1) c = "k";
            else if (j === low) c = (i === half - 1 || i === half) ? H : "k";
            else if (j < low) c = (j === up + 1 && i < half) ? H : (glow ? H : T);
            else if (i === half - 1 || i === half) c = T;                        // the near vertical edge catches the light
            else if (i < half) c = j === low + 1 ? T : L;
            else c = R;
            g.px(x + i, y + j, c);
          }
        }
      },
      // A person, no face: hair, head, shirt with shading, arms, trousers, shoes. 24 wide, 40 tall.
      person(x, y) {
        g.shadow(x + 12, y + 40, 11, 2);
        const cx = x + 12, cy = y + 8, r = 7;
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
          const d = i * i + j * j;
          if (d > r * r + r) continue;
          let c = d >= (r - 1) * (r - 1) + (r - 1) ? "k" : (j <= -2 || (j <= 1 && Math.abs(i) >= 5) ? "b" : (i + j > 5 ? "f" : "o"));
          g.px(cx + i, cy + j, c);
        }
        g.px(cx - 3, cy - 4, "g"); g.px(cx - 2, cy - 5, "g");                    // a glint in the hair
        g.rect(x + 10, y + 15, 4, 2, "f");                                        // neck
        g.box(x + 1, y + 16, 22, 15, "k", "t");                                   // shirt + arms
        g.vline(x + 6, y + 20, y + 29, "d"); g.vline(x + 17, y + 20, y + 29, "d");
        g.rect(x + 7, y + 17, 2, 13, "u");                                        // light from the left
        g.rect(x + 15, y + 17, 2, 13, "d");
        g.px(x + 11, y + 17, "o"); g.px(x + 12, y + 17, "o"); g.px(x + 11, y + 18, "o");  // collar
        g.rect(x + 2, y + 29, 4, 2, "o"); g.rect(x + 18, y + 29, 4, 2, "o");      // hands
        g.rect(x + 7, y + 31, 4, 7, "n"); g.rect(x + 13, y + 31, 4, 7, "n");      // trousers
        g.rect(x + 6, y + 37, 6, 2, "k"); g.rect(x + 12, y + 37, 6, 2, "k");      // shoes
      },
      // A small shop front: sign, scalloped awning, window with goods, door. 72 wide, 76 tall.
      store(x, y) {
        g.shadow(x + 36, y + 76, 36, 2);
        // sign on two posts
        g.vline(x + 22, y + 13, y + 16, "k"); g.vline(x + 49, y + 13, y + 16, "k");
        g.box(x + 14, y, 44, 14, "k", "w", "s");
        g.text("STORE", x + 22, y + 4, "k");
        // wall with a little brick texture
        const wy = y + 17;
        g.box(x + 2, wy + 10, 68, 49, "k", "o");
        for (let j = wy + 14; j < wy + 57; j += 5) for (let i = x + 5 + ((j / 5) % 2 ? 0 : 4); i < x + 67; i += 9) g.rect(i, j, 3, 1, "s");
        // awning: teal and white stripes with a scalloped edge
        g.hline(x, x + 71, wy, "k");
        for (let i = 0; i < 72; i++) {
          const stripe = Math.floor(i / 6) % 2 ? "w" : "t";
          const edge = (i % 6 === 0 || i % 6 === 5) ? 0 : 2;
          for (let j = 1; j < 11 + edge; j++) g.px(x + i, wy + j, j >= 10 + edge ? "k" : stripe);
          if (stripe === "t") g.px(x + i, wy + 2, "u");
        }
        g.vline(x, wy, wy + 10, "k"); g.vline(x + 71, wy, wy + 10, "k");
        // window with goods on a shelf and a glare
        g.box(x + 7, wy + 18, 32, 24, "k", "m");
        g.hline(x + 8, x + 37, wy + 34, "e");
        g.rect(x + 10, wy + 27, 5, 7, "c"); g.rect(x + 10, wy + 27, 5, 1, "h");
        g.rect(x + 17, wy + 24, 5, 10, "t"); g.rect(x + 17, wy + 24, 5, 1, "u");
        g.rect(x + 24, wy + 29, 6, 5, "y");
        g.rect(x + 31, wy + 26, 4, 8, "C");
        for (let i = 0; i < 6; i++) { g.px(x + 26 + i, wy + 20 + i, "w"); g.px(x + 27 + i, wy + 20 + i, "w"); }
        // door
        g.box(x + 45, wy + 18, 19, 41, "k", "T");
        g.box(x + 48, wy + 21, 13, 14, "d", "m");
        g.rect(x + 59, wy + 39, 2, 2, "k");
        g.hline(x + 42, x + 66, wy + 58, "k");
      },
      // A labelled tag: text in a box with a drop shadow. Returns its width.
      tag(text, x, y, o = {}) {
        const w = textW(text) + 12;
        g.box(x, y, w, 15, o.stroke || "d", o.fill || "T", o.shadow === undefined ? "s" : o.shadow);
        g.text(text, x + 6, y + 4, o.color || o.stroke || "d", o.chars);
        return w;
      },
      // A speech bubble sized to its text; tail at tx from the left edge, pointing "down" or "up".
      say(text, x, y, o = {}) {
        const w = textW(text) + 13;
        g.bubble(x, y, w, 15, o.stroke || "k", o.fill || "w", x + (o.tail ?? 12), o.dir || "down");
        g.text(text, x + 6, y + 4, o.color || "k", o.chars);
        return w;
      },
      // A help-centre page: folded corner and grey text lines.
      doc(x, y, w, h, o = {}) {
        const stroke = o.stroke || "k", fill = o.fill || "w";
        g.rect(x + 1, y + 1, w - 2, h - 2, fill);
        g.hline(x + 1, x + w - 5, y, stroke); g.vline(x, y + 1, y + h - 2, stroke);
        g.hline(x + 1, x + w - 2, y + h - 1, stroke); g.vline(x + w - 1, y + 4, y + h - 2, stroke);
        for (let i = 0; i < 4; i++) { g.px(x + w - 4 + i, y + i, stroke); g.rect(x + w - 4, y + 1 + i, i, 1, "s"); }
        g.hline(x + w - 4, x + w - 1, y + 4, stroke); g.vline(x + w - 4, y, y + 4, stroke);
        if (o.lines !== false) for (let j = y + 4; j < y + h - 3; j += 3) g.hline(x + 3, x + w - (j < y + 6 ? 7 : 4) - ((j * 7) % 5), j, o.line || "l");
        if (g.shadowOn !== false && o.shadow !== false) { g.rect(x + 2, y + h, w - 1, 1, "s"); g.rect(x + w, y + 2, 1, h - 1, "s"); }
      },
      // A terminal window: dark body, title bar with three lights.
      terminal(x, y, w, h) {
        g.box(x, y, w, h, "k", "n", "s");
        g.rect(x + 1, y + 1, w - 2, 9, "b");
        g.rect(x + 5, y + 4, 3, 3, "c"); g.rect(x + 11, y + 4, 3, 3, "y"); g.rect(x + 17, y + 4, 3, 3, "a");
      },
      // A checkbox; ticked when on.
      checkbox(x, y, on) {
        g.box(x, y, 11, 11, "k", "w", "s");
        if (!on) return;
        const tick = ["......t", ".....tt", "t...tt.", "tt.tt..", ".ttt...", "..t...."];
        tick.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === "t") g.px(x + 2 + i, y + 2 + j, "t"); }));
      },
      // A drum: the cache.
      drum(x, y, w, h, fill = "T", glow) {
        const rx = w / 2, cx = x + rx - 0.5, ry = 3;
        for (let i = 0; i < w; i++) {
          const dx = (i - rx + 0.5) / rx, e = Math.round(ry * Math.sqrt(Math.max(0, 1 - dx * dx)));
          for (let j = -e; j <= h + e; j++) {
            let c = glow ? "m" : fill;
            if (j < e && j > -e) c = glow ? "w" : "m";                          // the lid
            if (j === -e || j === e || j === h + e || i === 0 || i === w - 1) c = "k";
            if (j > e && j < h + e && (j === Math.round(h / 3) + e || j === Math.round(2 * h / 3) + e)) c = "d";
            g.px(x + i, y + ry + j, c);
          }
        }
      },
      // A laptop: a client that can connect to a server.
      laptop(x, y, on) {
        g.box(x + 3, y, 22, 14, "k", "n");
        g.rect(x + 5, y + 2, 18, 10, on ? "T" : "g");
        if (on) { g.px(x + 6, y + 3, "w"); g.px(x + 7, y + 3, "w"); g.px(x + 6, y + 4, "w"); }
        g.rect(x + 1, y + 14, 26, 2, "l"); g.hline(x, x + 27, y + 16, "k"); g.px(x, y + 15, "k"); g.px(x + 27, y + 15, "k");
      },
      // A server rack: units with blinking lights.
      rack(x, y, w, units, t) {
        for (let u = 0; u < units; u++) {
          const uy = y + u * 9;
          g.box(x, uy, w, 9, "k", "n");
          g.rect(x + 3, uy + 3, w - 16, 3, "b");
          g.px(x + w - 9, uy + 4, Math.floor(t * 4 + u) % 3 ? "a" : "n");
          g.px(x + w - 5, uy + 4, Math.floor(t * 3 + u * 2) % 4 ? "c" : "n");
        }
      },
      // A right arrow with a head.
      arrow(x0, x1, y, c = "k") {
        g.hline(x0, x1, y, c);
        for (let i = 1; i <= 2; i++) { g.px(x1 - i, y - i, c); g.px(x1 - i, y + i, c); }
      },
      // A wire with dashes marching along it (dir 1 = to the right).
      wire(x0, x1, y, t, c = "k", dir = 1) {
        const off = Math.floor(t * 24) * dir;
        for (let x = x0; x <= x1; x++) if (((x - off) % 6 + 6) % 6 < 3) g.px(x, y, c);
      },
      // A bold x.
      cross(x, y, c = "C") { for (let i = 0; i < 7; i++) { g.rect(x + i, y + i, 2, 1, c); g.rect(x + 6 - i, y + i, 2, 1, c); } },
      // Run fn with things drawn through a dither of strength a (0 = nothing, 1 = solid).
      fade(a, fn) { const prev = g.alpha; g.alpha = prev * clamp01(a); if (g.alpha > 0) fn(); g.alpha = prev; },
    };
    return g;
  }

  /* -------------------------------------------------------------- timing */
  // rise(t, at, dur): 0 before `at`, rising to 1 over `dur` seconds. Positions are rounded to whole pixels,
  // so at 12 frames a second motion steps the way old game sprites do.
  const rise = (t, at, dur = 0.25) => clamp01((t - at) / dur);
  const lerp = (a, b, k) => Math.round(a + (b - a) * k);
  const typed = (t, at, cps = 18) => Math.max(0, Math.floor((t - at) * cps));
  // A moving sprite leaves a short dithered trail behind it.
  // A grey caption top left, and optionally one top right.
  const caption = (g, text, right) => {
    g.text(text, 8, 8, "g");
    if (right) g.text(right, g.w - 8 - textW(right), 8, "g");
  };
  // A short burst of pixels when something lands.
  const sparkle = (g, x, y, dt, c = "y") => {
    const r = 2 + Math.floor(dt * 16);
    g.fade(1 - dt * 3, () => { g.px(x - r, y, c); g.px(x + r, y, c); g.px(x, y - r, c); g.px(x, y + r, c); });
  };
  // Falls from above and lands at y over dur seconds, speeding up like a dropped block.
  const drop = (t, at, y, dur = 0.3, from = 18) => { const k = rise(t, at, dur); return y - Math.round(from * (1 - k * k)); };
  function trail(g, x, y, dir, len, c) { for (let i = 1; i <= len; i++) g.fade(1 - i / (len + 1), () => g.rect(x - dir * i * 3, y, 2, 2, c)); }

  /* ------------------------------------------------------------- scenes */
  // Scenes live in pixel-scenes.js, which registers them in PixelClips.scenes.
  const SCENES = {};
  let seekT = null;

  /* --------------------------------------------------------------- mount */
  function mount(root) {
    const sc = SCENES[root.dataset.scene];
    if (!sc || root.dataset.mounted) return;
    root.dataset.mounted = "1";
    const cv = document.createElement("canvas");
    cv.width = sc.w; cv.height = sc.h;
    root.appendChild(cv);
    const ctx = cv.getContext("2d");
    const img = ctx.createImageData(sc.w, sc.h);
    const buf = new Uint32Array(img.data.buffer);
    const g = makeG(sc.w, sc.h, buf);

    // Whole-number scaling keeps every pixel the same size; narrow screens fall back to fitting the width.
    function fit() {
      const avail = root.clientWidth - 24;
      const k = avail / sc.w >= 2 ? Math.floor(avail / sc.w) : avail / sc.w;
      cv.style.width = Math.round(sc.w * k) + "px";
      cv.style.height = Math.round(sc.h * k) + "px";
    }
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(root);

    function render(t) {
      buf.fill(COL.w);
      const p = sc.period;
      g.master = t > p - 0.6 ? clamp01((p - t) / 0.6) : 1;   // dissolve out before the loop restarts
      sc.draw(g, t);
      ctx.putImageData(img, 0, 0);
    }

    if (reduceMotion) { render(sc.still ?? sc.period - 1); return; }

    let visible = true, elapsed = 0, last = performance.now(), lastFrame = -1;
    if (window.IntersectionObserver) new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(root);
    function tick(now) {
      if (!document.body.contains(root)) return;           // page changed
      if (visible && !document.hidden) elapsed += Math.min(now - last, 100) / 1000;
      last = now;
      const t = seekT === "still" ? (sc.still ?? sc.period - 1) : seekT != null ? Math.min(seekT, sc.period - 0.01) : elapsed % sc.period;
      const f = Math.floor(t * FPS);
      if (f !== lastFrame || seekT != null) { lastFrame = f; render(f / FPS); }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const mountAll = () => document.querySelectorAll(".pix[data-scene]").forEach(mount);
  window.PixelClips = {
    scenes: SCENES, sprites: SPRITES, mountAll, seek: t => { seekT = t; },
    api: { rise, lerp, typed, trail, textW, clamp01, caption, sparkle, drop },
  };
  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(() => setTimeout(mountAll, 0));
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountAll);
  } else {
    setTimeout(mountAll, 0);                         // after the scene files have registered
  }
})();
