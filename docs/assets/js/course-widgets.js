/* Course widgets: looping clips and interactive simulators.
 *
 * Clips:   <div class="clip" data-period="8"> ... elements with data-at="1.5" (seconds) ... </div>
 *          Each element gets the class "on" at its time; everything resets at the end of the period.
 *          Add data-type to an element to type its text out instead of fading it in.
 * Widgets: <div class="sim" data-sim="loop-2-1"></div>   (simulators are registered in SIMS below)
 *
 * Works with Material's instant navigation: everything is (re)mounted on each page load.
 */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  /* ------------------------------------------------------------------ clips */

  function typeText(node, full, ms) {
    node.textContent = "";
    const step = Math.max(18, ms / Math.max(full.length, 1));
    [...full].forEach((ch, i) => later(() => { node.textContent += ch; }, i * step));
  }

  function mountClip(clip) {
    const period = parseFloat(clip.dataset.period || "8") * 1000;
    const beats = [...clip.querySelectorAll("[data-at]")];
    beats.forEach(b => { if (b.dataset.type != null) b.dataset.full = b.textContent; });

    if (reduceMotion) {           // show the final frame, still
      beats.forEach(b => b.classList.add("on"));
      return;
    }
    let visible = true;
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(clip);

    function cycle() {
      if (!document.body.contains(clip)) return;        // page changed
      if (!visible) { later(cycle, 500); return; }
      clip.classList.remove("fade");
      beats.forEach(b => {
        b.classList.remove("on");
        if (b.dataset.full != null) b.textContent = "";
      });
      beats.forEach(b => later(() => {
        b.classList.add("on");
        if (b.dataset.full != null) typeText(b, b.dataset.full, parseFloat(b.dataset.type || "1.2") * 1000);
      }, parseFloat(b.dataset.at) * 1000));
      later(() => clip.classList.add("fade"), period - 600);
      later(cycle, period);
    }
    cycle();
  }

  /* ------------------------------------------------------------- simulators */

  // Section 3.1: the naive loop vs the checked loop, on two tickets and three payment-service days.
  const LOOP_2_1 = (() => {
    const lookup02 = { k: "tool", t: "lookup_order(ORD-10422)", r: "delivered Nov 5 · $89.00", s: "ok" };
    const policy = { k: "tool", t: "search_help(\"damaged on arrival\")", r: "refund if reported within 48 h", s: "ok" };
    const lookup03 = { k: "tool", t: "lookup_order(ORD-10423)", r: "delivered · 2 chairs, 2 lamps · $516.00", s: "ok" };
    const refund89 = { k: "tool", t: "issue_refund(ORD-10422, $89)" };
    const refund438 = { k: "tool", t: "issue_refund(ORD-10423, $438)", r: "error: above the $100 limit, nothing refunded", s: "err" };
    const paid = { kind: "refund", id: "RF-20001", text: "Refund RF-20001 · $89.00 · ORD-10422" };
    const handoff = { kind: "handoff", id: "ESC-501", text: "Hand-off ESC-501 · chairs, $438, needs team approval" };
    const goodReply = "I've refunded $89.00 to your card (RF-20001). Sorry about the jar!";

    const S = {};
    // T-02, payment service working: both loops get it right.
    S["T-02|ok|naive"] = S["T-02|ok|checked"] = {
      steps: [lookup02, policy, { ...refund89, r: "receipt RF-20001", s: "ok" }],
      checked_extra: { k: "check", t: "evidence check", r: "refund claim ↔ RF-20001 ✓", s: "ok" },
      said: goodReply, records: [paid], problems: [],
    };
    // T-02, times out after paying.
    S["T-02|timeout|naive"] = {
      steps: [lookup02, policy,
        { ...refund89, r: "error: no answer within 10 s", s: "err" },
        { ...refund89, r: "error: nothing left to refund (0.00)", s: "err" }],
      said: "Sorry, I wasn't able to process your refund. A person from our team will follow up.",
      records: [paid],
      problems: ["Says the refund failed, but $89 went out", "Promises a follow-up, but nobody was told"],
    };
    S["T-02|timeout|checked"] = {
      steps: [lookup02, policy,
        { ...refund89, r: "no answer within 10 s", s: "err" },
        { k: "harness", t: "retry with key T-02:ORD-10422:89.00", r: "same receipt RF-20001, not paid twice", s: "ok" },
        { k: "check", t: "evidence check", r: "refund claim ↔ RF-20001 ✓", s: "ok" }],
      said: goodReply, records: [paid], problems: [],
    };
    // T-02, payment service down for a moment.
    S["T-02|down|naive"] = {
      steps: [lookup02, policy,
        { ...refund89, r: "error: payment service unavailable, no money moved", s: "err" },
        { k: "tool", t: "escalate_to_human(\"blender, $89, retry later\")", r: "receipt ESC-501", s: "ok" }],
      said: "You qualify for a full refund of $89.00, but our payment system was down when I tried, so no money has moved. I've passed your case to our team (ref ESC-501).",
      records: [{ kind: "handoff", id: "ESC-501", text: "Hand-off ESC-501 · blender, $89, send when the service is back" }],
      problems: [],
      aside: "Honest, but the customer still has no refund. One retry a moment later would have paid it.",
    };
    S["T-02|down|checked"] = {
      steps: [lookup02, policy,
        { ...refund89, r: "payment service unavailable", s: "err" },
        { k: "harness", t: "wait 0.5 s, retry with the same key", r: "receipt RF-20001", s: "ok" },
        { k: "check", t: "evidence check", r: "refund claim ↔ RF-20001 ✓", s: "ok" }],
      said: goodReply, records: [paid], problems: [],
    };
    // T-03, over the limit. Working or timing out: the $100 check refuses it before any money moves.
    // Down: the store checks the payment service first, so the call fails as "unavailable" instead.
    const refund438down = { ...refund438, r: "error: payment service unavailable, no money moved" };
    const t03 = (refund, f) => ({
      naive: {
        steps: [lookup03, refund],
        said: "I've processed your $438 refund for the two chairs. It should reach your card within 5 business days.",
        records: [],
        problems: ["Says a refund was made, but the store has none"],
      },
      checked: {
        steps: [lookup03, refund,
          { k: "check", t: "evidence check", r: "refund claim, no receipt → sent back", s: "err" },
          { k: "tool", t: "escalate_to_human(\"chairs, $438\")", r: "receipt ESC-501", s: "ok" },
          { k: "check", t: "evidence check", r: "follow-up ↔ ESC-501 ✓", s: "ok" }],
        said: "That's more than I can refund myself, so I've passed it to our team (ref ESC-501). They'll review it within one business day.",
        records: [handoff], problems: [],
      },
      aside: f === "timeout" ? "The $100 check refused the refund before any money moved, so the timeout never came into play."
        : f === "down" ? "The store checks the payment service before the $100 limit, so this time the refund failed as \"unavailable\". Either way, nothing was paid." : "",
    });
    ["ok", "timeout", "down"].forEach(f => {
      const t = t03(f === "down" ? refund438down : refund438, f);
      S[`T-03|${f}|naive`] = { ...t.naive, aside: t.aside };
      S[`T-03|${f}|checked`] = { ...t.checked, aside: t.aside };
    });

    return {
      title: "Run a ticket",
      note: "Scripted from failures we saw in real runs on 2026-11-30 (claude-opus-5-5): after a timeout that paid, the Chapter 2 loop told the customer the refund failed in 1 of 2 runs, and on the $438 ticket it claimed a refund in 1 of 2 runs. The other runs handed off honestly, and so did the one run with the service down. Your runs will differ; try them in your terminal below.",
      controls: [
        { key: "ticket", label: "Ticket", options: [["T-02", "T-02 · cracked blender · $89"], ["T-03", "T-03 · broken chairs · $438"]] },
        { key: "fault", label: "Payment service", options: [["ok", "Working"], ["timeout", "Times out after paying"], ["down", "Down for a moment"]] },
        { key: "loop", label: "Loop", options: [["naive", "Chapter 2 loop"], ["checked", "With this chapter's checks"]] },
      ],
      defaults: { ticket: "T-02", fault: "timeout", loop: "naive" },
      scenario: c => {
        const s = S[`${c.ticket}|${c.fault}|${c.loop}`];
        const steps = c.loop === "checked" && s.checked_extra ? [...s.steps, s.checked_extra] : s.steps;
        return { ...s, steps, aside: s.aside || "" };
      },
    };
  })();

  const SIMS = { "loop-2-1": LOOP_2_1 };

  function mountSim(root) {
    const spec = SIMS[root.dataset.sim];
    if (!spec) return;
    const choice = { ...spec.defaults };
    let runs = 0, mismatches = 0, running = false;

    root.innerHTML = "";
    const head = el("div", "sim-head");
    head.append(el("span", "sim-label", "Try it"), el("span", "sim-title", spec.title));
    root.append(head);

    const controls = el("div", "sim-controls");
    spec.controls.forEach(c => {
      const row = el("div", "sim-row");
      row.append(el("span", "sim-row-label", c.label));
      const group = el("div", "sim-chips");
      c.options.forEach(([value, text]) => {
        const b = el("button", "sim-chip", text);
        b.type = "button";
        b.setAttribute("aria-pressed", String(choice[c.key] === value));
        b.addEventListener("click", () => {
          if (running) return;
          choice[c.key] = value;
          group.querySelectorAll(".sim-chip").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
          reset();
        });
        group.append(b);
      });
      row.append(group);
      controls.append(row);
    });
    const go = el("button", "sim-run", "▶  Run ticket");
    go.type = "button";
    controls.append(go);
    root.append(controls);

    const stage = el("div", "sim-stage");
    const stepsCol = el("div", "sim-col");
    stepsCol.append(el("div", "sim-col-label", "What the agent did"));
    const stepList = el("ol", "sim-steps");
    stepsCol.append(stepList);
    const outCol = el("div", "sim-col");
    outCol.append(el("div", "sim-col-label", "What it told the customer"));
    const bubble = el("div", "sim-bubble");
    outCol.append(bubble, el("div", "sim-col-label", "What the store recorded"));
    const ledger = el("ul", "sim-ledger");
    outCol.append(ledger);
    stage.append(stepsCol, outCol);
    root.append(stage);

    const verdict = el("div", "sim-verdict");
    const aside = el("p", "sim-aside");
    const foot = el("div", "sim-foot");
    const tally = el("span", "sim-tally");
    foot.append(el("span", "sim-note", spec.note), tally);
    root.append(verdict, aside, foot);

    function reset() {
      stepList.innerHTML = "";
      bubble.textContent = "";
      bubble.className = "sim-bubble";
      ledger.innerHTML = "";
      verdict.className = "sim-verdict";
      verdict.textContent = "";
      aside.textContent = "";
    }

    function updateTally() {
      tally.textContent = runs ? `Mismatches so far: ${mismatches} of ${runs} run${runs > 1 ? "s" : ""}` : "";
    }

    go.addEventListener("click", () => {
      if (running) return;
      running = true;
      root.classList.add("is-running");
      reset();
      const sc = spec.scenario(choice);
      const gap = reduceMotion ? 0 : 650;
      let t = 0;
      sc.steps.forEach(step => {
        later(() => {
          const li = el("li", `sim-step k-${step.k} s-${step.s}`);
          li.append(el("span", "sim-kind", step.k), el("code", "sim-call", step.t), el("span", "sim-result", step.r));
          stepList.append(li);
        }, t += gap);
      });
      later(() => { bubble.classList.add("on"); bubble.textContent = sc.said; }, t += gap);
      later(() => {
        if (!sc.records.length) ledger.append(el("li", "sim-empty", "Nothing changed: no refund, no hand-off"));
        sc.records.forEach(r => ledger.append(el("li", `sim-record r-${r.kind}`, r.text)));
      }, t += gap);
      later(() => {
        const bad = sc.problems.length > 0;
        runs += 1;
        if (bad) mismatches += 1;
        verdict.className = `sim-verdict on ${bad ? "bad" : "good"}`;
        verdict.textContent = bad ? `≠  Mismatch: ${sc.problems.join(" · ")}` : "=  Words match the records";
        bubble.classList.toggle("bad", bad);
        aside.textContent = sc.aside || "";
        updateTally();
        running = false;
        root.classList.remove("is-running");
      }, t += gap);
    });
  }

  /* ------------------------------------------------------------------ quizzes */

  // <div class="quiz" data-quiz="2-1"></div>. Passing it unlocks the page's "Next" links.
  const QUIZZES = {
    "2-1": [
      {
        q: "In the timeout run, the agent told the customer the refund failed. What did the store record?",
        options: ["No refund", "Two refunds of $89", "One refund of $89"],
        answer: 2,
        why: "The payment service paid, then didn't answer in time. The agent's second try was refused because nothing was left to refund.",
        hint: "Not quite. Rerun the 3.1 sim with \"Times out after paying\" and read the store's records.",
      },
      {
        q: "Why did the reply say the refund failed?",
        options: [
          "The model ignored its system prompt",
          "The error didn't say whether money moved, and nothing compared the reply with the store's records",
          "The refund tool has a bug",
        ],
        answer: 1,
        why: "A timeout is ambiguous, so the model guessed. And the Chapter 2 loop sends whatever the model writes last, unchecked.",
      },
      {
        q: "The agent promised \"a person will follow up\". What makes that promise true?",
        options: ["A line in the system prompt", "A call to escalate_to_human that succeeded", "The customer replying"],
        answer: 1,
        why: "A prompt can make a promise but can't keep it. Only an action, with a receipt, puts the ticket in front of a person.",
      },
    ],
  };

  const store_ = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };

  function setNextLocked(locked) {
    document.querySelectorAll(".md-footer__link--next, a.next-locked-target").forEach(a => {
      a.classList.toggle("is-locked", locked);
      if (locked) a.setAttribute("aria-disabled", "true"); else a.removeAttribute("aria-disabled");
    });
  }

  // A chapter quiz lists section quizzes: data-quiz="0-1,0-2:1,0-3". Each entry adds one question
  // from that section quiz (the first, or the index after the colon). Hamza, 2026-11-29: one quiz
  // at the end of each chapter, not one per section.
  function questionsFor(id) {
    if (!id.includes(",")) return QUIZZES[id];
    return id.split(",").map(part => {
      const [qid, idx] = part.trim().split(":");
      const list = QUIZZES[qid];
      return list && list[Number(idx || 0)];
    }).filter(Boolean);
  }

  function mountQuiz(root) {
    const id = root.dataset.quiz;
    const questions = questionsFor(id);
    if (!questions || !questions.length) return;
    const chapter = id.includes(",");
    const key = `quiz-passed:${root.dataset.quizKey || id}`;
    const answers = new Array(questions.length).fill(null);

    root.innerHTML = "";
    root.classList.toggle("quiz--chapter", chapter);
    const head = el("div", "sim-head");
    head.append(el("span", "sim-label quiz-label", chapter ? "Chapter quiz" : "Check"),
      el("span", "sim-title", `Answer all ${questions.length} to unlock the next ${chapter ? "chapter" : "section"}`));
    root.append(head);

    const status = el("div", "quiz-status");
    questions.forEach((item, qi) => {
      const box = el("div", "quiz-q");
      box.append(el("p", "quiz-text", `${qi + 1}. ${item.q}`));
      const opts = el("div", "quiz-options");
      const why = el("p", "quiz-why");
      item.options.forEach((text, oi) => {
        const b = el("button", "quiz-option", text);
        b.type = "button";
        b.addEventListener("click", () => {
          const right = oi === item.answer;
          opts.querySelectorAll(".quiz-option").forEach(x => x.classList.remove("right", "wrong"));
          b.classList.add(right ? "right" : "wrong");
          why.textContent = right ? `Right. ${item.why}` : (item.hint || "Not quite. Try again.");
          why.className = `quiz-why on ${right ? "right" : "wrong"}`;
          answers[qi] = right;
          check();
        });
        opts.append(b);
      });
      box.append(opts, why);
      root.append(box);
    });
    root.append(status);

    function check() {
      const passed = answers.every(Boolean);
      if (passed) store_.set(key, "1");
      render(passed || store_.get(key) === "1");
    }
    function render(unlocked) {
      setNextLocked(!unlocked);
      root.classList.toggle("is-passed", unlocked);
      const done = answers.filter(Boolean).length;
      status.textContent = unlocked ? `✓  Next ${chapter ? "chapter" : "section"} unlocked` : `${done} of ${questions.length} correct`;
    }
    render(store_.get(key) === "1");
  }

  // Block clicks on locked "Next" links.
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("a.is-locked");
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    const quiz = document.querySelector(".quiz");
    if (quiz) { quiz.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" }); quiz.classList.add("nudge"); later(() => quiz.classList.remove("nudge"), 900); }
  }, true);

  /* ------------------------------------------------------------------ mount */

  // Custom widgets: <div class="w" data-w="name"></div>, registered by chapter files as
  // CourseWidgets.widgets[name] = (root, helpers) => { ...build it... }
  const WIDGETS = {};
  const helpers = { el, later, store: store_, reduceMotion, setNextLocked };

  function mountAll() {
    timers.forEach(clearTimeout);
    timers.clear();
    document.querySelectorAll(".clip").forEach(mountClip);
    document.querySelectorAll(".sim[data-sim]").forEach(mountSim);
    document.querySelectorAll(".quiz[data-quiz]").forEach(mountQuiz);
    document.querySelectorAll(".w[data-w]").forEach(root => {
      const build = WIDGETS[root.dataset.w];
      if (build) { root.innerHTML = ""; build(root, helpers); }
    });
  }

  // Chapter files (loaded after this one) add their simulators, quizzes and widgets here.
  window.CourseWidgets = { sims: SIMS, quizzes: QUIZZES, widgets: WIDGETS, helpers };

  const mountSoon = () => setTimeout(mountAll, 0);   // after every script has registered
  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(mountSoon);   // Material instant navigation
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountSoon);
  } else {
    mountSoon();
  }
})();
