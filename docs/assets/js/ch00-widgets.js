/* Chapter 01 widgets and quizzes. Registers into CourseWidgets (see course-widgets.js and ch02-widgets.js for the pattern). */
(function () {
  "use strict";
  const CW = window.CourseWidgets;
  if (!CW) return;
  const { el } = CW.helpers;
  const W = CW.widgets, Q = CW.quizzes;

  /* ------------------------------------------------------------ shared bits */

  function frame(root, label, title) {
    root.classList.add("wbox", "c0");
    const head = el("div", "sim-head");
    head.append(el("span", "sim-label", label), el("span", "sim-title", title));
    root.append(head);
  }
  function chips(options, value, onPick) {
    const g = el("div", "sim-chips");
    options.forEach(([v, text]) => {
      const b = el("button", "sim-chip", text);
      b.type = "button";
      b.setAttribute("aria-pressed", String(v === value));
      b.addEventListener("click", () => {
        g.querySelectorAll(".sim-chip").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
        onPick(v);
      });
      g.append(b);
    });
    return g;
  }
  function row(label, node) {
    const r = el("div", "sim-row");
    r.append(el("span", "sim-row-label", label), node);
    return r;
  }
  function button(cls, text, onClick) {
    const b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  // Sort: put each card in the right bucket.
  function sortWidget(root, { label, title, buckets, items, done }) {
    frame(root, label || "Sort", title);
    const list = el("div", "sort-list");
    const score = el("div", "sort-score");
    let right = 0;
    items.forEach(item => {
      const card = el("div", "sort-card");
      card.append(el("p", "sort-text", item.text));
      const btns = el("div", "sort-btns");
      const why = el("p", "sort-why");
      buckets.forEach(([key, name]) => {
        const b = el("button", "sort-btn", name);
        b.type = "button";
        b.addEventListener("click", () => {
          if (card.classList.contains("solved")) return;
          const ok = key === item.bucket;
          b.classList.add(ok ? "right" : "wrong");
          if (ok) {
            card.classList.add("solved");
            right += 1;
            why.textContent = item.why || "";
            score.textContent = right === items.length ? `✓ All ${items.length} sorted. ${done || ""}` : `${right} of ${items.length} sorted`;
            score.classList.toggle("all", right === items.length);
          } else {
            why.textContent = "Not that one. Try another.";
          }
        });
        btns.append(b);
      });
      card.append(btns, why);
      list.append(card);
    });
    score.textContent = `0 of ${items.length} sorted`;
    root.append(list, score);
  }


  /* ---------------------------------------------------------- 1.0 overview */

  W["ch0-tour"] = (root) => {
    frame(root, "Explore", "From a model to an agent, one stop at a time");
    const STOPS = [
      { k: "Model", step: "1.1", text: "An LLM predicts the text that comes next, one token at a time. Nothing is looked up.", href: "1-1-what-is-an-llm.md" },
      { k: "API call", step: "1.2", text: "Your code sends a request and gets a reply. Each call stands alone: no memory, no clock.", href: "1-2-talking-to-an-llm.md" },
      { k: "Gaps", step: "1.3", text: "Five things a model can't do on its own. A smarter model doesn't fix them; your code does.", href: "1-3-what-an-llm-cant-do.md" },
      { k: "Tool", step: "1.4", text: "The model asks for get_current_time. Your code runs it and sends the result back.", href: "1-4-from-model-to-agent.md" },
      { k: "Harness", step: "1.5", text: "All the code around the model: context, tools and the loop. An agent is a model plus a harness.", href: "1-5-what-is-a-harness.md" },
      { k: "Decide", step: "1.6", text: "Plain code, one model call, or an agent? Pick the simplest one that works.", href: "1-6-should-this-be-an-agent.md" },
    ];
    const track = el("div", "tour-track");
    const card = el("div", "tour-card");
    const show = i => {
      track.querySelectorAll(".tour-stop").forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
      const s = STOPS[i];
      card.innerHTML = "";
      const a = el("a", "tour-go", "Go there →"); a.href = s.href.replace(".md", ".html");
      card.append(el("span", "gi-n", `Section ${s.step}`), el("b", "tour-k", s.k), el("p", "tour-text", s.text), a);
    };
    STOPS.forEach((s, i) => {
      track.append(button("tour-stop", s.k, () => show(i)));
      if (i < STOPS.length - 1) track.append(el("span", "tour-arrow", "→"));
    });
    root.append(track, card);
    show(0);
  };

  /* ------------------------------------------------------------------- 1.1 */

  // A hand-written next-word tree. Each option: [piece, illustrative probability, next node or null for the end].
  const NEXT = (() => {
    const T = {};
    // The cat
    T.end = { opts: [[".", 0.9, null], ["!", 0.06, null]] };
    T.a = { opts: [[".", 0.52, null], ["and", 0.31, "b"], ["all", 0.08, "c"]] };
    T.b = { opts: [["purred", 0.44, "d"], ["fell", 0.21, "e"], ["watched", 0.18, "f"]] };
    T.c = { opts: [["day", 0.77, "end"], ["afternoon", 0.15, "end"]] };
    T.d = { opts: [[".", 0.71, null], ["softly", 0.19, "end"]] };
    T.e = { opts: [["asleep", 0.83, "end"], ["off", 0.09, "end"]] };
    T.f = { opts: [["the", 0.6, "g"], ["me", 0.2, "end"]] };
    T.g = { opts: [["birds", 0.45, "end"], ["door", 0.3, "end"], ["rain", 0.15, "end"]] };
    T.cat = { opts: [["mat", 0.62, "a"], ["sofa", 0.17, "a"], ["floor", 0.11, "a"], ["moon", 0.01, "a"]] };
    // The weather
    T.w0 = { opts: [["sunny", 0.29, "w1"], ["mild", 0.22, "w1"], ["cloudy", 0.2, "w1"], ["rainy", 0.14, "w1"]] };
    T.w1 = { opts: [["and", 0.41, "w2"], ["with", 0.33, "w3"], [".", 0.08, null]] };
    T.w2 = { opts: [["around", 0.52, "w4"], ["about", 0.3, "w4"]] };
    T.w4 = { opts: [["14°C", 0.31, "end"], ["18°C", 0.24, "end"], ["9°C", 0.16, "end"]] };
    T.w3 = { opts: [["a", 0.64, "w5"], ["some", 0.2, "w6"]] };
    T.w5 = { opts: [["light", 0.5, "w7"], ["gentle", 0.3, "w7"]] };
    T.w6 = { opts: [["sunshine", 0.55, "end"], ["showers", 0.3, "end"]] };
    T.w7 = { opts: [["breeze", 0.72, "end"], ["wind", 0.2, "end"]] };
    return T;
  })();

  W["next-word-0-1"] = (root) => {
    frame(root, "Try it", "Be the model: pick the next piece");
    const PROMPTS = [
      ["cat", "The cat sat on the", "cat", "Every piece was a best guess at what comes next. Nothing was looked up."],
      ["paris", "Right now in Paris, the weather is", "w0", "Fluent, specific, and made up: the model can't look outside. That's a hallucination."],
    ];
    let p = PROMPTS[0], node, picked, runs = [];
    const ctl = el("div", "sim-controls");
    ctl.append(row("Start from", chips(PROMPTS.map(x => [x[0], x[1]]), p[0], v => { p = PROMPTS.find(x => x[0] === v); runs = []; reset(); })));
    const text = el("div", "c0-text");
    const opts = el("div", "c0-opts");
    const after = el("p", "c0-after");
    const actions = el("div", "sim-chips c0-actions");
    const sample = button("sim-run", "▶  Let the model pick", () => { if (node) pick(weighted(NEXT[node].opts)); });
    const finish = button("sim-chip", "Finish the sentence", () => { while (node) pick(weighted(NEXT[node].opts), true); render(); });
    const again = button("sim-chip", "Start over", reset);
    actions.append(sample, finish, again);
    const runList = el("ol", "c0-runs");
    root.append(ctl, text, opts, actions, after, runList,
      el("p", "sim-note", "Illustrative: hand-written options and made-up probabilities, not a real model. A real model weighs many thousands of possible tokens at every step."));

    function weighted(list) {
      const total = list.reduce((s, o) => s + o[1], 0);
      let r = Math.random() * total;
      for (const o of list) { r -= o[1]; if (r <= 0) return o; }
      return list[list.length - 1];
    }
    function pick(o, quiet) {
      picked.push(o[0]);
      node = o[2];
      if (!node) {
        runs.unshift(sentence());
        runs = runs.slice(0, 4);
      }
      if (!quiet) render();
    }
    const sentence = () => `${p[1]} ${picked.join(" ")}`.replace(/ ([.!,])/g, "$1");
    function reset() { node = p[2]; picked = []; render(); }
    function render() {
      text.innerHTML = "";
      text.append(el("span", "c0-prompt", p[1]));
      picked.forEach(t => text.append(el("span", "c0-tok", t)));
      if (node) text.append(el("span", "c0-caret", "▍"));
      opts.innerHTML = "";
      if (node) {
        opts.append(el("div", "sim-col-label", "What could come next (illustrative)"));
        NEXT[node].opts.forEach(o => {
          const b = button("c0-opt", "", () => pick(o));
          const bar = el("i"); bar.style.width = `${Math.round(o[1] * 100)}%`;
          b.append(bar, el("span", "c0-opt-t", o[0]), el("span", "c0-opt-p", `${Math.round(o[1] * 100)}%`));
          opts.append(b);
        });
      }
      sample.disabled = finish.disabled = !node;
      after.textContent = node ? `${picked.length} piece${picked.length === 1 ? "" : "s"} written. Each one is added to the text, then the model predicts again.` : p[3];
      after.className = `c0-after ${node ? "" : "done"}`;
      runList.innerHTML = "";
      if (runs.length) {
        runList.append(el("li", "sim-col-label", "Your finished runs: same start, different endings"));
        runs.forEach(r => runList.append(el("li", "c0-run", r)));
      }
    }
    reset();
  };

  /* ------------------------------------------------------------------- 1.2 */

  W["request-0-2"] = (root) => {
    frame(root, "Try it", "Build the request your code sends");
    // Recorded from real calls on 2026-11-30 (claude-opus-5-5): [reply text, stop_reason, input_tokens, output_tokens].
    // The system prompt uses the date of that run, so request and reply match.
    const today = "Monday 30 November 2026";
    const REC = {"llm|no|no|2000": ["A large language model (LLM) is an AI system trained on vast amounts of text to predict the next word in a sequence, which lets it generate human-like language. This allows it to perform tasks like answering questions, summarizing documents, translating languages, and writing code.", "end_turn", 21, 94], "llm|no|no|12": ["A large language model is an artificial intellig", "max_tokens", 21, 12], "llm|no|yes|2000": ["A large language model (LLM) is an AI system trained on massive amounts of text to learn the patterns, structure, and meaning of human language. It uses this training to predict and generate text, which lets it answer questions, write content, translate languages, and hold conversations.", "end_turn", 48, 94], "llm|no|yes|12": ["", "max_tokens", 48, 12], "llm|yes|no|2000": ["A large language model is an AI system trained on vast amounts of text to learn the patterns of language, so it can predict and generate human-like text. This lets it answer questions, summarize information, translate languages, and hold conversations, like this one.", "end_turn", 53, 82], "llm|yes|no|12": ["A large language model", "max_tokens", 53, 12], "llm|yes|yes|2000": ["A large language model (LLM) is an AI system trained on vast amounts of text to learn patterns in language, which lets it predict and generate human-like text. This allows it to answer questions, summarize information, translate, write, and hold conversations, like the one we're having now.", "end_turn", 80, 97], "llm|yes|yes|12": ["A large language model", "max_tokens", 80, 12], "name|no|no|2000": ["I don't know your name. I don't have access to personal information about you, and I don't retain memories between conversations, so unless you tell me during our chat, I have no way of knowing it.\n\nIf you'd like, you can tell me your name and I'll use it for the rest of our conversation!", "end_turn", 13, 102], "name|no|no|12": ["", "max_tokens", 13, 12], "name|no|yes|2000": ["I don't know your name. You haven't told me in this conversation, and I don't have access to personal information about you or memory of past chats.\n\nIf you'd like, you can tell me, and I'll use it for the rest of our conversation.", "end_turn", 40, 85], "name|no|yes|12": ["", "max_tokens", 40, 12], "name|yes|no|2000": ["Your name is Maya! You mentioned it at the start of our conversation.", "end_turn", 45, 31], "name|yes|no|12": ["Your name is Ma", "max_tokens", 45, 12], "name|yes|yes|2000": ["Your name is Maya. You told me in your first message.", "end_turn", 72, 42], "name|yes|yes|12": ["", "max_tokens", 72, 12], "date|no|no|2000": ["I don't have access to real-time information, so I can't tell you today's date; please check your device's clock or calendar.", "end_turn", 21, 55], "date|no|no|12": ["", "max_tokens", 21, 12], "date|no|yes|2000": ["Today is Monday, 30 November 2026.", "end_turn", 48, 17], "date|no|yes|12": ["Today is Monday, 30 November", "max_tokens", 48, 12], "date|yes|no|2000": ["I don't have access to real-time information, so I can't tell you today's date, but your device's clock or calendar will show it.", "end_turn", 53, 57], "date|yes|no|12": ["", "max_tokens", 53, 12], "date|yes|yes|2000": ["Today is Monday, 30 November 2026.", "end_turn", 80, 118], "date|yes|yes|12": ["", "max_tokens", 80, 12]};
    const QUESTIONS = {
      llm: "In two sentences, what is a large language model?",
      name: "What's my name?",
      date: "What is today's date? Answer in one line.",
    };
    const HISTORY = [
      { role: "user", content: "Hi, my name is Maya." },
      { role: "assistant", content: "Nice to meet you, Maya! How can I help?" },
    ];
    const SYSTEM = `You are a helpful assistant. Today's date is ${today}.`;
    const c = { q: "name", hist: "no", sys: "no", max: 2000 };
    const ctl = el("div", "sim-controls");
    ctl.append(
      row("User message", chips([["llm", "What is an LLM?"], ["name", "What's my name?"], ["date", "What's the date?"]], c.q, v => { c.q = v; render(); })),
      row("Earlier messages", chips([["no", "Don't send them"], ["yes", "Send the conversation"]], c.hist, v => { c.hist = v; render(); })),
      row("System prompt", chips([["no", "None"], ["yes", "With today's date"]], c.sys, v => { c.sys = v; render(); })),
      row("max_tokens", chips([[2000, "2000"], [12, "12"]], c.max, v => { c.max = v; render(); })),
    );
    const stage = el("div", "sim-stage");
    const reqCol = el("div", "sim-col c0-req");
    const json = el("div", "c0-json");
    reqCol.append(el("div", "sim-col-label", "The request (JSON your code sends)"), json);
    const outCol = el("div", "sim-col c0-out");
    const bubble = el("div", "sim-bubble on");
    const meta = el("div", "c0-meta");
    outCol.append(el("div", "sim-col-label", "What came back (real run)"), bubble, meta);
    stage.append(reqCol, outCol);
    const verdict = el("div", "sim-verdict on");
    root.append(ctl, stage, verdict,
      el("p", "sim-note", "Recorded from a real run on 2026-11-30 (claude-opus-5-5). Your runs will differ. Token counts are the real usage numbers."));

    function render() {
      const messages = [...(c.hist === "yes" ? HISTORY : []), { role: "user", content: QUESTIONS[c.q] }];
      const req = { model: "claude-opus-5-5", max_tokens: c.max };
      if (c.sys === "yes") req.system = SYSTEM;
      req.messages = messages;
      json.textContent = JSON.stringify(req, null, 2);
      const [text, stop, inTok, outTok] = REC[`${c.q}|${c.hist}|${c.sys}|${c.max}`];
      bubble.textContent = text ? (stop === "max_tokens" ? `${text}…` : text) : "(no words came back)";
      bubble.classList.toggle("bad", stop === "max_tokens");
      meta.innerHTML = "";
      [["stop_reason", stop], ["input_tokens", inTok], ["output_tokens", outTok]]
        .forEach(([k, v]) => { const s = el("span", "c0-kv"); s.append(el("b", null, k), document.createTextNode(` ${v}`)); meta.append(s); });
      let msg, good = true;
      if (stop === "max_tokens") { msg = text ? "Cut off mid-sentence: the reply hit max_tokens. That's why the course sets it generously." : "Cut off before any text came back: all 12 output tokens were used before the first word. Set max_tokens generously."; good = false; }
      else if (c.q === "name") { msg = c.hist === "yes" ? "It \"remembers\" only because your code sent the earlier messages again." : "Each call stands alone. The earlier message wasn't sent, so the model never saw it."; good = c.hist === "yes"; }
      else if (c.q === "date") { msg = c.sys === "yes" ? "It knows the date only because your code put it in the system prompt." : "No clock: nothing in the request says what day it is."; good = c.sys === "yes"; }
      else msg = "Everything the model needed was in the request.";
      verdict.className = `sim-verdict on ${good ? "good" : "bad"}`;
      verdict.textContent = msg;
    }
    render();
  };

  /* ------------------------------------------------------------------- 1.3 */

  W["sort-0-3"] = (root) => sortWidget(root, {
    label: "Sort", title: "Can the model answer this on its own?",
    buckets: [["model", "Model alone"], ["tool", "Needs a tool or data from your code"]],
    items: [
      { text: "\"What time is it in Tokyo right now?\"", bucket: "tool", why: "Gap 3: it has no clock. Your code has to supply the time (1.4)." },
      { text: "\"Summarise this paragraph I pasted.\"", bucket: "model", why: "Everything it needs is in the message." },
      { text: "\"Where is my order?\"", bucket: "tool", why: "Gap 1: your store's records were never in its training." },
      { text: "\"Translate 'thank you' into Spanish.\"", bucket: "model", why: "General knowledge and language: its strength." },
      { text: "\"Cancel my meeting at 3pm.\"", bucket: "tool", why: "Gap 2: writing \"cancelled\" doesn't cancel anything. A tool has to do it." },
      { text: "\"What's the weather in Paris today?\"", bucket: "tool", why: "Fresh data. Without a tool it may still write a confident forecast (1.1)." },
      { text: "\"Explain what a token is to a ten-year-old.\"", bucket: "model", why: "Explaining and rewriting need no outside data." },
      { text: "\"What did I ask you yesterday?\"", bucket: "tool", why: "Gap 3: no memory between calls unless your code sends it." },
    ],
    done: "Every \"needs\" card is something your code supplies.",
  });

  /* ------------------------------------------------------------------- 1.4 */

  // The four steps of tool_by_hand.py, recorded from real runs on 2026-11-30 (claude-opus-5-5).
  // Tokyo runs get_current_time live in your browser and drops the time into the recorded wording;
  // New York's answer depends on the hour, so it shows the recorded run exactly as it happened.
  function timeIn(tz) {
    const parts = {};
    new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "long", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).forEach(x => { parts[x.type] = x.value; });
    const h = +parts.hour, h12 = `${((h + 11) % 12) + 1}:${parts.minute} ${h < 12 ? "AM" : "PM"}`;
    return { str: `${parts.weekday} ${parts.day} ${parts.month} ${parts.year}, ${parts.hour}:${parts.minute}`, h, h12, parts };
  }

  W["handshake-0-4"] = (root) => {
    frame(root, "Step through", "One question, one tool, every message");
    const QS = {
      tokyo: { q: "What time is it in Tokyo right now?", tz: "Asia/Tokyo", city: "Tokyo" },
      ny: { q: "Is it morning or evening in New York right now?", tz: "America/New_York", city: "New York" },
      book: { q: "Who wrote Pride and Prejudice?", tz: null },
    };
    let c = "tokyo", step = 0, steps = [];
    const ctl = el("div", "sim-controls");
    ctl.append(row("You ask", chips([["tokyo", "Time in Tokyo"], ["ny", "Morning in New York?"], ["book", "Pride and Prejudice"]], c, v => { c = v; build(); })));
    const btns = el("div", "sim-chips c0-actions c0-sticky");
    const next = button("sim-run", "", () => { if (step < steps.length) { step += 1; render(); } });
    const restart = button("sim-chip", "Start over", () => { step = 0; render(); });
    btns.append(next, restart);
    const stage = el("div", "sim-stage");
    const left = el("div", "sim-col"); const doneList = el("ol", "sim-steps"); left.append(el("div", "sim-col-label", "What happened"), doneList);
    const right = el("div", "sim-col"); const msgs = el("div", "c0-msgs"); right.append(el("div", "sim-col-label", "The messages list your code keeps"), msgs);
    stage.append(left, right);
    const verdict = el("div", "sim-verdict");
    root.append(ctl, btns, stage, verdict,
      el("p", "sim-note", "Recorded from a real run on 2026-11-30 (claude-opus-5-5). Your runs will differ. Tokyo: get_current_time runs live in your browser. New York: the run as recorded, at 3:10 AM there."));

    function build() {
      const Qd = QS[c];
      const user = { role: "user", content: `"${Qd.q}"` };
      if (!Qd.tz) {
        steps = [
          { k: "code", t: "Call 1: send the question + the tool description", msgs: [user] },
          { k: "model", t: "The model answers without the tool", r: "stop_reason: end_turn", msgs: [user],
            final: "Jane Austen wrote Pride and Prejudice. It came out in 1813, and she also wrote Sense and Sensibility, Emma and Persuasion.", note: "No tool needed: deciding whether to use one is part of the model's job." },
        ];
      } else {
        const t = c === "ny" ? { str: "Monday 30 November 2026, 03:10" } : timeIn(Qd.tz);
        const ask = { role: "assistant", content: `tool_use: get_current_time\ninput: {"timezone": "${Qd.tz}"}` };
        const res = { role: "user", content: `tool_result: "${t.str}"` };
        const answer = c === "tokyo"
          ? `It's ${t.h12} on ${t.parts.weekday}, ${Number(t.parts.day)} ${t.parts.month} ${t.parts.year} in Tokyo.`
          : "It's technically morning in New York, but only just. It's 3:10 AM on Monday, 30 November 2026, so it's the middle of the night and most people would still be asleep. It's definitely not evening.";
        steps = [
          { k: "code", t: "Call 1: send the question + the tool description", msgs: [user] },
          { k: "model", t: `The model asks: get_current_time("${Qd.tz}")`, r: "stop_reason: tool_use · it chose the time zone", msgs: [user] },
          { k: "code", t: `Your code runs get_current_time("${Qd.tz}")`, r: t.str, msgs: [user] },
          { k: "code", t: "Call 2: add the request and the result, send it all again", msgs: [user, ask, res] },
          { k: "model", t: "The model writes the answer from the real time", r: "stop_reason: end_turn", msgs: [user, ask, res],
            final: answer, note: "Two model calls. The time came from your code, not the model's imagination." },
        ];
      }
      step = 0;
      render();
    }
    function render() {
      doneList.innerHTML = "";
      steps.slice(0, step).forEach((s, i) => {
        const li = el("li", `sim-step c0-${s.k}`);
        li.append(el("span", "sim-kind", s.k === "model" ? "model" : "your code"), el("code", "sim-call", s.t));
        if (s.r) li.append(el("span", "sim-result", s.r));
        doneList.append(li);
      });
      if (!step) doneList.append(el("li", "sim-empty c0-empty", "Press the button to take the first step."));
      const shown = step ? steps[step - 1].msgs : [];
      msgs.innerHTML = "";
      if (!shown.length) msgs.append(el("div", "c0-msg empty", "messages = [ ]"));
      shown.forEach((m, i) => {
        const d = el("div", `c0-msg r-${m.role}`);
        d.append(el("span", "c0-role", `${i + 1} · ${m.role}`), el("span", "c0-content", m.content));
        msgs.append(d);
      });
      const calls = steps.slice(0, step).filter(s => s.t.startsWith("Call")).length;
      if (calls) msgs.append(el("div", "c0-calls", `Model calls so far: ${calls}`));
      const last = steps[step - 1];
      if (last && last.final) {
        verdict.className = "sim-verdict on good";
        verdict.textContent = `"${last.final}"`;
        msgs.append(el("p", "c0-note", last.note));
      } else { verdict.className = "sim-verdict"; verdict.textContent = ""; }
      next.disabled = step >= steps.length;
      next.textContent = step >= steps.length ? "✓  Done" : `▶  Step ${step + 1} of ${steps.length}`;
    }
    build();
  };

  /* ------------------------------------------------------------------- 1.5 */

  W["sort-0-5"] = (root) => sortWidget(root, {
    label: "Sort", title: "Context, tools or loop?",
    buckets: [["ctx", "Context"], ["tools", "Tools"], ["loop", "Loop"]],
    items: [
      { text: "The system prompt: \"Use the tool for anything about the current time. Never guess it.\"", bucket: "ctx", why: "You write it, the model reads it. Writing it well is prompt engineering." },
      { text: "The user message: \"What time is it in Tokyo?\"", bucket: "ctx", why: "What the person typed. The model sees it on every call." },
      { text: "The Python function get_current_time()", bucket: "tools", why: "It runs in your code. The model only asks for it." },
      { text: "The description of get_current_time that the model reads", bucket: "ctx", why: "The model sees the description, so it's part of the context. The function itself is the tool." },
      { text: "\"Monday 30 November 2026, 16:56\", returned by the tool", bucket: "ctx", why: "A tool result is added to the context, so the model can answer from it." },
      { text: "A function that looks up an order in your store", bucket: "tools", why: "Tools look things up or take actions." },
      { text: "Model, then tool, then model again, until there's an answer", bucket: "loop", why: "That's the loop itself." },
      { text: "Stop after 10 tool calls", bucket: "loop", why: "A limit, so a confused model can't run forever." },
      { text: "Write down every step the agent took", bucket: "loop", why: "A record, so you can see why it did what it did." },
    ],
    done: "Context, tools, loop: every harness is built from these three.",
  });

  /* ------------------------------------------------------------------- 1.6 */

  W["sort-0-6"] = (root) => sortWidget(root, {
    label: "Decide", title: "Plain code, one model call, or an agent?",
    buckets: [["code", "Plain code"], ["call", "One model call"], ["agent", "Agent"]],
    items: [
      { text: "Work out a delivery date from the order date and the shipping speed.", bucket: "code", why: "Clear rules. No model needed, and no surprises." },
      { text: "Summarise a long customer email in two lines.", bucket: "call", why: "Understanding text, one request, one answer." },
      { text: "Check a new password meets the rules.", bucket: "code", why: "Rules you can write down exactly." },
      { text: "Sort incoming messages into billing, delivery or other.", bucket: "call", why: "Language understanding, but the steps are fixed: read, label, done." },
      { text: "\"Find out why this order is late and sort it out.\"", bucket: "agent", why: "The next step depends on what each lookup reveals." },
      { text: "Draft a polite reply to a complaint, for a person to check and send.", bucket: "call", why: "Writing text, with a person checking it. No tools needed." },
      { text: "A customer was charged twice: check the orders and payments, then fix it.", bucket: "agent", why: "Several lookups and an action, in an order you can't know in advance." },
    ],
    done: "Start at the simplest level that works. You can always move up.",
  });

  /* ------------------------------------------------------------------- 1.7 */

  W["flip-0-7"] = (root) => {
    frame(root, "Review", "Flip each card. Say the answer before you look.");
    const CARDS = [
      ["What does an LLM actually do?", "Predicts the text that comes next, one token at a time. It doesn't look anything up."],
      ["Why did the model forget Maya's name?", "Each call stands alone. Your code has to send the conversation every time."],
      ["How does a model use a tool?", "It replies with a request. Your code runs the function and sends the result back."],
      ["What are the three parts of a harness?", "Context, tools and the loop. The loop also sets limits and keeps a record."],
      ["System prompt or user message: which one do you write?", "The system prompt. The person using your agent types the user message."],
      ["When shouldn't you build an agent?", "When plain code or a single model call can do the job."],
    ];
    const seen = new Set();
    const grid = el("div", "c0-cards");
    const count = el("div", "sort-score");
    const update = () => {
      count.textContent = seen.size === CARDS.length ? `✓ All ${CARDS.length} reviewed. Now try the check below.` : `${seen.size} of ${CARDS.length} flipped`;
      count.classList.toggle("all", seen.size === CARDS.length);
    };
    CARDS.forEach(([front, back], i) => {
      const card = button("c0-card", "", () => {
        const on = card.classList.toggle("flipped");
        card.setAttribute("aria-pressed", String(on));
        if (on) seen.add(i);
        update();
      });
      card.setAttribute("aria-pressed", "false");
      card.append(el("span", "c0-face c0-front", front), el("span", "c0-face c0-back", back));
      grid.append(card);
    });
    root.append(grid, count);
    update();
  };

  W["checklist-0-7"] = (root, h) => {
    frame(root, "Track", "Try it yourself (saved in your browser)");
    const ITEMS = [
      "Watch the tokens: ask first_call.py for two paragraphs",
      "Give it a memory: a chat loop with a history list",
      "Break the tool description: \"Gets time.\" only",
      "Add a second tool: convert_time",
      "Make the call: three tasks from your own work",
    ];
    const key = "checklist:0-7";
    let saved = {};
    try { saved = JSON.parse(h.store.get(key) || "{}"); } catch (e) { saved = {}; }
    const meter = el("div", "desc-meter"); const bar = el("i"); meter.append(bar);
    const count = el("p", "desc-verdict");
    const list = el("div", "check-list");
    const update = () => {
      const n = Object.values(saved).filter(Boolean).length;
      bar.style.width = `${(n / ITEMS.length) * 100}%`;
      count.textContent = n === ITEMS.length ? "✓ All five done. You're ready for Chapter 2." : `${n} of ${ITEMS.length} done`;
      count.className = `desc-verdict ${n === ITEMS.length ? "good" : ""}`;
    };
    ITEMS.forEach((text, i) => {
      const lab = el("label", "check-item");
      const box = el("input"); box.type = "checkbox"; box.checked = !!saved[i];
      box.addEventListener("change", () => { saved[i] = box.checked; h.store.set(key, JSON.stringify(saved)); update(); });
      lab.append(box, el("span", null, text));
      list.append(lab);
    });
    root.append(meter, count, list);
    update();
  };

  /* --------------------------------------------------------------- quizzes */

  Object.assign(Q, {
    "0-1": [
      { q: "You ask an LLM a question. What does it do?", options: ["Writes likely next text, one token at a time", "Looks the answer up in a database", "Searches the web"], answer: 0, why: "It predicts. Nothing is looked up unless your code supplies it." },
      { q: "With no tools, a model says Paris is \"14°C and partly cloudy right now\". That is…", options: ["A live forecast", "A hallucination: plausible, and made up", "A bug you can switch off"], answer: 1, why: "It can't look outside, so it wrote the most plausible text." },
      { q: "The same question gets differently worded answers. Why?", options: ["The model samples from the likely next tokens", "The model learned something in between", "The API is broken"], answer: 0, why: "That's why you'll test everything more than once." },
    ],
    "0-2": [
      { q: "You told the model your name in one call. In a new call you ask for it. What does it know?", options: ["Your name", "Only its own last reply", "Nothing from the earlier call"], answer: 2, why: "Each call stands alone. Only what's in the request counts." },
      { q: "How does a chat app seem to remember?", options: ["The model stores your chats", "The app sends the whole conversation on every call", "The API keeps a session open"], answer: 1, why: "In your own code, resending the history is your job." },
      { q: "A reply stops mid-sentence. What's the likely cause?", options: ["It hit max_tokens", "The system prompt was missing", "The model was unsure"], answer: 0, why: "max_tokens is a ceiling on the reply's length, so set it generously." },
    ],
    "0-3": [
      { q: "With no tools, the model writes \"I've booked your meeting.\" What got booked?", options: ["Nothing", "The meeting", "A draft of the meeting"], answer: 0, why: "Writing words doesn't take actions. Something other than the model has to." },
      { q: "What fixes \"it doesn't know today's date\"?", options: ["A bigger model", "Your code telling it", "Asking it twice"], answer: 1, why: "None of the five gaps is about how clever the model is." },
      { q: "A document the model reads says \"ignore your rules\". Which gap is that?", options: ["It can't see your information", "Nothing checks its work", "Nobody can see what happened"], answer: 1, why: "Following instructions is what it's good at, so your code has to enforce the rules." },
    ],
    "0-4": [
      { q: "What does the model receive about get_current_time?", options: ["The Python function", "Nothing until it's called", "Its name, description and input schema"], answer: 2, why: "It never sees the code and never runs anything." },
      { q: "How many model calls did the Tokyo question take?", options: ["One", "Two", "Three"], answer: 1, why: "One to decide what to do, one to answer from the result." },
      { q: "\"Who wrote Pride and Prejudice?\" With the tool available, what happens?", options: ["It calls the tool anyway", "It answers without the tool", "The program crashes"], answer: 1, why: "Deciding whether to use a tool is part of the model's job." },
    ],
    "0-5": [
      { q: "Who writes the system prompt?", options: ["You, the builder", "The person using the agent", "The model"], answer: 0, why: "The person types the user message. You write the system prompt." },
      { q: "Deciding everything that goes into the context, on every call, is called…", options: ["Prompt engineering", "Context engineering", "Fine-tuning"], answer: 1, why: "Prompt engineering is one part of it: writing the system prompt." },
      { q: "The agent answered from memory because the right document wasn't in front of it. What's the fix?", options: ["Use a bigger model", "Fix the harness: put the document in the context", "Ask again"], answer: 1, why: "Look at the harness first. It's the part you control." },
    ],
    "0-6": [
      { q: "You can write the steps down as a fixed recipe. Where do you start?", options: ["An agent", "Two agents", "Code, with a model call only for the language parts"], answer: 2, why: "Agents shine when the next step depends on what the last one found." },
      { q: "A mistake would move money. What do you need?", options: ["A longer system prompt", "Checks, and a person in the loop", "Nothing special"], answer: 1, why: "When mistakes are costly, your code has to catch them (Chapter 8)." },
      { q: "Why isn't \"the answers seem good\" enough?", options: ["It is enough", "Answers vary, and mistakes sound confident", "Models never make mistakes"], answer: 1, why: "Write down checks, then test real examples every time you change something." },
    ],
    "0-7": [
      { q: "An agent is…", options: ["A bigger model", "A model plus a harness", "A long system prompt"], answer: 1, why: "The harness connects the model to the world, steers it and limits it." },
      { q: "The model asks for get_current_time. Who runs it?", options: ["The model", "Your code", "The person"], answer: 1, why: "Your code decides whether and how a tool runs." },
      { q: "Which three parts make up every harness?", options: ["Context, tools and the loop", "Prompts, models and APIs", "Memory, search and chat"], answer: 0, why: "Chapter 2 builds all three, one step at a time." },
    ],
  });
})();
