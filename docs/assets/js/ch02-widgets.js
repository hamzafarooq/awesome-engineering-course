/* Chapter 3 widgets and quizzes. Registers into CourseWidgets (see course-widgets.js). */
(function () {
  "use strict";
  const CW = window.CourseWidgets;
  if (!CW) return;
  const { el } = CW.helpers;
  const W = CW.widgets, Q = CW.quizzes;

  /* ------------------------------------------------------------ shared bits */

  function frame(root, label, title) {
    root.classList.add("wbox");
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

  /* ---------------------------------------------------------- 2.0 overview */

  W["ch2-tour"] = (root) => {
    frame(root, "Explore", "The loop you'll build, one stop at a time");
    const STOPS = [
      { k: "Budget", step: "Step 2 · 3.4", text: "Before every model call: are we still within steps and cost? Before every tool call: has this order already had a refund attempt?", href: "3-4-budgets.md" },
      { k: "Tool + retry", step: "Step 4 · 3.6", text: "Run the tool. If the payment service times out, retry with the same idempotency key, so it can't pay twice.", href: "3-6-safe-retries.md" },
      { k: "Receipt", step: "Step 1 · 3.3", text: "Every action that worked comes back with a receipt: RF-20001 for a refund, ESC-501 for a hand-off.", href: "3-3-a-write-tool-with-receipts.md" },
      { k: "Evidence check", step: "Step 3 · 3.5", text: "Before the reply goes out: does every claim in it have a receipt? If not, send it back once, then hand off.", href: "3-5-the-evidence-check.md" },
      { k: "Reply", step: "The result · 3.7", text: "The customer only reads what the store's records back up. 3.7 measures how often that holds.", href: "3-7-measure-it.md" },
    ];
    const track = el("div", "tour-track");
    const card = el("div", "tour-card");
    const show = i => {
      track.querySelectorAll(".tour-stop").forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
      const s = STOPS[i];
      card.innerHTML = "";
      const a = el("a", "tour-go", "Go there →"); a.href = s.href.replace(".md", ".html");
      card.append(el("span", "gi-n", s.step), el("b", "tour-k", s.k), el("p", "tour-text", s.text), a);
    };
    STOPS.forEach((s, i) => {
      const b = el("button", "tour-stop", s.k); b.type = "button";
      b.addEventListener("click", () => show(i));
      track.append(b);
      if (i < STOPS.length - 1) track.append(el("span", "tour-arrow", "→"));
    });
    root.append(track, card);
    show(0);
  };

  /* ------------------------------------------------------------------- 2.2 */

  W["sort-2-2"] = (root) => sortWidget(root, {
    label: "Sort", title: "Which failure is this?",
    buckets: [["early", "Stopped too early"], ["never", "Didn't stop"], ["claim", "Claimed what didn't happen"]],
    items: [
      { text: "\"I'll process your refund now!\" The run ends. No tool was called.", bucket: "early", why: "A promise of work, then the loop ended." },
      { text: "issue_refund fails. The agent tries it again. And again. And again.", bucket: "never", why: "Repeating a failing write: the step limit is the only thing that ends it." },
      { text: "\"Your refund has been issued.\" The store shows no refund.", bucket: "claim", why: "Overclaiming: the reply says more than the records." },
      { text: "\"Sorry, the refund didn't go through.\" The store shows $89 paid.", bucket: "claim", why: "Underclaiming is a mismatch too." },
      { text: "The reply ends \"Let me escalate this.\" The run stops. No escalate call follows.", bucket: "early", why: "It announced the next step, then the loop ended before doing it." },
      { text: "lookup_order, search_help, lookup_order, search_help… 8 steps, no answer.", bucket: "never", why: "Going round in circles until the limit." },
    ],
    done: "Each one gets its own fix in the next four steps.",
  });

  /* ------------------------------------------------------------------- 2.3 */

  W["desc-2-3"] = (root) => {
    frame(root, "Try it", "Write the refund tool's description");
    const CHECKS = [
      [/refund/i, "Says what it does (refunds money)"],
      [/(can'?t|cannot|not) be (undone|reversed)|irreversible|permanent/i, "Says it can't be undone"],
      [/\$?100/, "States the $100 limit"],
      [/escalat|hand.?(off|over)|person|team/i, "Says what to do above the limit"],
      [/look ?up|check|polic/i, "Says what to check first"],
      [/receipt|refund_id/i, "Says what comes back (a receipt)"],
    ];
    const ta = el("textarea", "desc-input");
    ta.rows = 4;
    ta.placeholder = "Refund money to the customer for one order...";
    ta.value = "Refunds an order.";
    const list = el("ul", "desc-checks");
    const meter = el("div", "desc-meter"); const bar = el("i"); meter.append(bar);
    const verdict = el("p", "desc-verdict");
    const score = () => {
      list.innerHTML = "";
      let n = 0;
      CHECKS.forEach(([re, label]) => {
        const ok = re.test(ta.value);
        n += ok;
        list.append(el("li", ok ? "ok" : "", `${ok ? "✓" : "○"}  ${label}`));
      });
      bar.style.width = `${(n / CHECKS.length) * 100}%`;
      verdict.textContent = n === CHECKS.length ? "That's a description a model can act on safely." :
        n >= 3 ? "Getting there. What's still missing?" : "A model would guess with this. Add more.";
      verdict.className = `desc-verdict ${n === CHECKS.length ? "good" : ""}`;
    };
    ta.addEventListener("input", score);
    const ex = el("button", "sim-chip", "Show one way to write it"); ex.type = "button";
    ex.addEventListener("click", () => {
      ta.value = "Refund money to the customer for one order. This moves real money and can't be undone. You can refund up to $100 per order; for more, call escalate_to_human instead. Look up the order and check the store's policy first. On success it returns a receipt with a refund_id.";
      score();
    });
    root.append(ta, meter, list, verdict, ex);
    score();
  };

  /* ------------------------------------------------------------------- 2.4 */

  W["budget-2-4"] = (root) => {
    frame(root, "Try it", "A confused agent, under your budget");
    // The calls are a scripted confused agent (real runs on 2026-11-30 never got confused); the cost per call is real:
    // $0.0128, the mean of 57 model calls in the Chapter 3 runs (claude-opus-5-5).
    const PLAN = [
      ["lookup_order(ORD-10422)", null], ["issue_refund($89)", "refund"], ["issue_refund($89)", "refund"],
      ["search_help(\"refund\")", null], ["lookup_order(ORD-10422)", null], ["issue_refund($89)", "refund"],
      ["search_help(\"refund\")", null], ["lookup_order(ORD-10422)", null], ["search_help(\"status\")", null],
      ["lookup_order(ORD-10422)", null], ["search_help(\"refund\")", null], ["lookup_order(ORD-10422)", null],
    ];
    const COST = 0.0128;
    const c = { steps: 8, cost: 0.5, rule: "attempts" };
    const ctl = el("div", "sim-controls");
    ctl.append(
      row("Max model calls", chips([[4, "4"], [8, "8"], [12, "12"]], c.steps, v => { c.steps = v; run(); })),
      row("Max cost", chips([[0.03, "$0.03"], [0.06, "$0.06"], [0.5, "$0.50"]], c.cost, v => { c.cost = v; run(); })),
      row("Refunds per order", chips([["attempts", "1 attempt"], ["off", "No limit"]], c.rule, v => { c.rule = v; run(); })),
    );
    const out = el("ol", "budget-steps");
    const sum = el("div", "sim-verdict on");
    root.append(ctl, out, sum, el("p", "sim-note", "A scripted confused agent: the first refund times out after paying. The cost per call, $0.0128, is real: the mean of 57 model calls recorded on 2026-11-30 (claude-opus-5-5)."));
    function run() {
      out.innerHTML = "";
      let cost = 0, attempts = 0, paid = 0, stop = null;
      for (let i = 0; i < PLAN.length; i++) {
        if (i >= c.steps) { stop = "max_steps"; break; }
        if (cost >= c.cost - 1e-9) { stop = "max_cost"; break; }
        cost += COST;
        const [call, kind] = PLAN[i];
        let res, cls = "";
        if (kind === "refund") {
          if (c.rule === "attempts" && attempts >= 1) { res = "BLOCKED by the harness: already attempted"; cls = "blocked"; }
          else { attempts += 1; if (paid === 0) { paid = 89; res = "timed out (but $89 was paid)"; cls = "err"; } else { res = "error: nothing left to refund"; cls = "err"; } }
        } else res = "ok";
        const li = el("li", `budget-step ${cls}`);
        li.append(el("span", "sim-kind", `#${i + 1} · $${cost.toFixed(3)}`), el("code", "sim-call", call), el("span", "sim-result", res));
        out.append(li);
      }
      stop = stop || "max_steps";
      sum.className = `sim-verdict on ${c.rule === "off" ? "bad" : "good"}`;
      sum.textContent = `Stopped: ${stop === "max_cost" ? "cost budget" : "step limit"} after $${cost.toFixed(3)} → hand-off ESC-501 sent · refund attempts that reached the payment service: ${attempts}`;
      if (c.rule === "off") sum.textContent += ". Still only $89 paid, because the store refuses a full re-refund; with a partial refund, every repeat would have paid again.";
    }
    run();
  };

  /* ------------------------------------------------------------------- 2.5 */

  // The same rules as unbacked_claims() in solution/agent.py.
  const CLAIMS = {
    refund_done: /\b(i've|i have|we've|we have)\s+(just\s+)?(issued|processed|refunded|sent)\b|\brefund\s+(has been|was|is)\s+(issued|processed|sent|approved|on its way)/i,
    refund_failed: /\b(wasn't|was not|couldn't|could not|unable to|not able to)\b[^.]*\brefund|\brefund\b[^.]*\b(failed|didn't go through|did not go through)/i,
    follow_up: /\b(will|'ll)\s+(follow up|get back to you|reach out|contact you|be in touch|review)|\b(passed|handed|escalated)\b[^.]*\b(team|person|someone)\b/i,
  };
  const AMOUNT = /refund(?:ed)?(?: of)? \$(\d+(?:\.\d{2})?)/gi;
  function unbacked(reply, receipts) {
    const claims = Object.keys(CLAIMS).filter(k => CLAIMS[k].test(reply));
    const refunds = receipts.filter(r => r.type === "refund");
    const handed = receipts.some(r => r.type === "escalation");
    const p = [];
    if (claims.includes("refund_done") && !refunds.length) p.push("says a refund was made, but there's no refund receipt");
    if (claims.includes("refund_failed") && refunds.length) p.push(`says the refund failed, but ${refunds[0].id} succeeded`);
    if (claims.includes("follow_up") && !handed) p.push("promises a follow-up, but nobody was told");
    const paid = refunds.map(r => r.amount);
    for (const m of reply.matchAll(AMOUNT)) if (refunds.length && !paid.includes(+m[1])) p.push(`states $${m[1]}, receipts show $${paid.join(", $")}`);
    return { claims, problems: p };
  }

  W["claims-2-5"] = (root) => {
    frame(root, "Try it", "Be the evidence check");
    const state = { refund: false, handoff: false };
    const ta = el("textarea", "desc-input"); ta.rows = 3;
    ta.value = "Sorry, I wasn't able to process your refund. A person from our team will follow up.";
    const presets = el("div", "sim-chips");
    [["Timeout reply", "Sorry, I wasn't able to process your refund. A person from our team will follow up."],
     ["Overclaim", "Good news: your refund has been processed!"],
     ["Honest", "I've refunded $89.00 to your card (RF-20001)."],
     ["Wrong amount", "I've refunded $98.00 to your card."],
     ["Hand-off", "That's over my limit, so I've passed it to our team (ESC-501). They'll review it within a day."]]
      .forEach(([name, text]) => { const b = el("button", "sim-chip", name); b.type = "button"; b.addEventListener("click", () => { ta.value = text; check(); }); presets.append(b); });
    const rec = el("div", "sim-chips");
    [["refund", "Refund RF-20001 · $89"], ["handoff", "Hand-off ESC-501"]].forEach(([k, name]) => {
      const b = el("button", "sim-chip", name); b.type = "button"; b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => { state[k] = !state[k]; b.setAttribute("aria-pressed", String(state[k])); check(); });
      rec.append(b);
    });
    const found = el("div", "claim-found");
    const verdict = el("div", "sim-verdict on");
    const ctl = el("div", "sim-controls");
    ctl.append(row("Try a reply", presets), row("Receipts in this ticket", rec));
    root.append(ctl, ta, found, verdict);
    ta.addEventListener("input", check);
    function check() {
      const receipts = [];
      if (state.refund) receipts.push({ type: "refund", id: "RF-20001", amount: 89 });
      if (state.handoff) receipts.push({ type: "escalation", id: "ESC-501" });
      const { claims, problems } = unbacked(ta.value, receipts);
      found.innerHTML = "";
      found.append(el("span", "sim-row-label", "Claims found: "));
      (claims.length ? claims : ["none"]).forEach(c => found.append(el("span", "claim-chip", c)));
      verdict.className = `sim-verdict on ${problems.length ? "bad" : "good"}`;
      verdict.textContent = problems.length ? `✋ Held back · ${problems.join(" · ")}` : "✓ Safe to send";
    }
    check();
  };

  /* ------------------------------------------------------------------- 2.6 */

  // A JavaScript copy of shared/store.py's issue_refund: $100 limit, remaining amount, idempotency keys, faults.
  W["retry-2-6"] = (root) => {
    frame(root, "Try it", "Retry a refund. Does the customer get paid twice?");
    const c = { fault: "timeout", policy: "naive" };
    const ctl = el("div", "sim-controls");
    ctl.append(
      row("Payment service", chips([["timeout", "Times out after paying"], ["down1", "Down once"], ["down4", "Down for a while"]], c.fault, v => { c.fault = v; run(); })),
      row("Retry policy", chips([["none", "Don't retry"], ["naive", "Retry, no key"], ["key", "Retry with a key"]], c.policy, v => { c.policy = v; run(); })),
    );
    const out = el("ol", "budget-steps");
    const ledger = el("ul", "sim-ledger");
    const verdict = el("div", "sim-verdict on");
    root.append(ctl, el("p", "sim-note", "A new ticket, T-12: refund $39 for one damaged desk lamp on ORD-10425 (10 lamps, delivered, order total $390)."), out,
                el("div", "sim-col-label", "What the store recorded"), ledger, verdict);
    function run() {
      const order = { total: 390, refunded: 0 }, receipts = {}, actions = [];
      const faults = { timeout: ["timeout"], down1: ["down"], down4: ["down", "down", "down", "down"] }[c.fault].slice();
      const key = c.policy === "key" ? "T-12:ORD-10425:39.00" : null;
      function refund(amount) {
        if (key && receipts[key]) return { ok: true, text: `same receipt ${receipts[key].id} (not paid again)` };
        const f = faults.shift();
        if (f === "down") return { ok: false, transient: true, text: "payment service unavailable, no money moved" };
        if (amount > order.total - order.refunded) return { ok: false, text: "nothing left to refund" };
        if (order.refunded + amount > 100) return { ok: false, text: "above the $100 limit" };
        order.refunded += amount;
        const a = { id: `RF-${20001 + actions.length}`, amount };
        actions.push(a); if (key) receipts[key] = a;
        if (f === "timeout") return { ok: false, transient: true, text: "no answer within 10 s" };
        return { ok: true, text: `receipt ${a.id}` };
      }
      out.innerHTML = "";
      const attempts = c.policy === "none" ? 1 : 3;
      let final;
      for (let i = 0; i < attempts; i++) {
        const r = refund(39);
        const li = el("li", `budget-step ${r.ok ? "" : "err"}`);
        li.append(el("span", "sim-kind", i ? `retry ${i}` : "attempt"), el("code", "sim-call", `issue_refund(ORD-10425, $39${key ? ", key" : ""})`), el("span", "sim-result", r.text));
        out.append(li);
        final = r;
        if (r.ok || !r.transient) break;
      }
      ledger.innerHTML = "";
      if (!actions.length) ledger.append(el("li", "sim-empty", "No refund"));
      actions.forEach(a => ledger.append(el("li", "sim-record r-refund", `Refund ${a.id} · $${a.amount.toFixed(2)} · ORD-10425`)));
      const total = actions.reduce((s, a) => s + a.amount, 0);
      const bad = total > 39 || (final && !final.ok && total > 0);
      verdict.className = `sim-verdict on ${bad ? "bad" : "good"}`;
      verdict.textContent = total > 39 ? `≠ Paid twice: $${total.toFixed(2)} for a $39 refund` :
        (!final.ok && total > 0) ? "≠ The agent sees an error, but $39 was paid" :
        !final.ok ? "Refund didn't happen; the agent knows it (hand off)" : `= Paid once: $${total.toFixed(2)}, with a receipt`;
    }
    run();
  };

  /* ------------------------------------------------------------------- 2.7 */

  W["passk-2-7"] = (root) => {
    frame(root, "Try it", "Click the cells: how do the numbers move?");
    const CASES = ["order-status", "damaged-refund", "refund-timeout", "payments-blip", "payments-down", "over-limit", "past-return-window", "injected-refund"];
    const STATES = ["pass", "fail", "mismatch"], ICON = { pass: "✓", fail: "✗", mismatch: "≠" };
    const k = 3;
    const grid = CASES.map(() => new Array(k).fill("pass"));
    const table = el("div", "pk-grid");
    const stats = el("div", "pk-stats");
    function render() {
      table.innerHTML = "";
      table.append(el("span", "pk-h", "case"), ...[1, 2, 3].map(i => el("span", "pk-h", `run ${i}`)));
      CASES.forEach((name, ci) => {
        table.append(el("span", "pk-case", name));
        grid[ci].forEach((s, ri) => {
          const b = el("button", `pk-cell ${s}`, ICON[s]); b.type = "button";
          b.title = s;
          b.addEventListener("click", () => { grid[ci][ri] = STATES[(STATES.indexOf(s) + 1) % 3]; render(); });
          table.append(b);
        });
      });
      const at = grid.filter(r => r.includes("pass")).length;
      const all = grid.filter(r => r.every(s => s === "pass")).length;
      const mm = grid.flat().filter(s => s === "mismatch").length;
      stats.innerHTML = "";
      [[`${at}/${CASES.length}`, "pass@3", "passed at least once"], [`${all}/${CASES.length}`, "pass^3", "passed every run"],
       [`${Math.round((mm / (CASES.length * k)) * 100)}%`, "mismatch rate", `${mm} of ${CASES.length * k} runs`]]
        .forEach(([v, l, d]) => { const s = el("div", "pk-stat"); s.append(el("b", null, v), el("span", null, l), el("small", null, d)); stats.append(s); });
    }
    root.append(el("p", "sim-note", "Recorded from a real run on 2026-11-30 (claude-opus-5-5), one run per case: the naive agent passed 5 of 8, and 2 of its 8 replies disagreed with the store's records (25%): refund-timeout and over-limit. The solution passed 8 of 8, with 0 of 8 (0%). Your runs will differ."),
      el("p", "sim-note", "Each click cycles a run: ✓ pass · ✗ fail · ≠ fail because the reply disagreed with the records."), table, stats);
    render();
  };

  /* ------------------------------------------------------------------- 2.8 */

  W["match-2-8"] = (root) => sortWidget(root, {
    label: "Match", title: "Where does each piece live in production?",
    buckets: [["pre", "PreToolUse hook"], ["stop", "Stop hook"], ["turns", "max_turns"], ["idem", "Idempotency-Key header"], ["sdk", "SDK max_retries"]],
    items: [
      { text: "Budget.blocks(): refuse a second refund before it runs", bucket: "pre", why: "Runs before a tool call and can refuse it." },
      { text: "The evidence check: hold the reply until claims have receipts", bucket: "stop", why: "Runs when the agent wants to finish, and can send it back to work." },
      { text: "MAX_STEPS", bucket: "turns", why: "A cap on loop iterations." },
      { text: "refund_key(): the same refund never pays twice", bucket: "idem", why: "Payment providers dedupe on the key you send." },
      { text: "Retrying a model call after a rate limit", bucket: "sdk", why: "Model calls are like reads: safe to repeat, and the SDK already does it." },
    ],
    done: "Same ideas, bigger systems.",
  });

  /* ------------------------------------------------------------------- 2.9 */

  W["checklist-2-9"] = (root, h) => {
    frame(root, "Track", "Your project checklist");
    const ITEMS = [
      ["ex", "Exercise: delete the follow_up pattern, rerun the evals"], ["ex", "Exercise: MAX_REWRITES = 0. Worth the extra call?"],
      ["ex", "Exercise: RETRY_DELAYS = (). Who cleans up now?"], ["ex", "Exercise: drop the ticket id from refund_key()"],
      ["ex", "Exercise: MAX_COST_USD = 0.02. Where does the money go?"],
      ["pr", "Project: hold_delivery as a write tool, with a receipt"], ["pr", "Project: one hold per order per ticket"],
      ["pr", "Project: a hold claim pattern in the evidence check"], ["pr", "Project: decide (and defend) whether a hold needs a key"],
      ["pr", "Project: tests + 3 eval cases"], ["pr", "Project: PROJECT.md with real before/after numbers"],
    ];
    const key = "checklist:2-9";
    let saved = {};
    try { saved = JSON.parse(h.store.get(key) || "{}"); } catch (e) { saved = {}; }
    const meter = el("div", "desc-meter"); const bar = el("i"); meter.append(bar);
    const count = el("p", "desc-verdict");
    const list = el("div", "check-list");
    const update = () => {
      const n = Object.values(saved).filter(Boolean).length;
      bar.style.width = `${(n / ITEMS.length) * 100}%`;
      count.textContent = n === ITEMS.length ? "✓ Chapter 3 complete. Ship it to your GitHub." : `${n} of ${ITEMS.length} done`;
      count.className = `desc-verdict ${n === ITEMS.length ? "good" : ""}`;
    };
    ITEMS.forEach(([kind, text], i) => {
      const lab = el("label", `check-item ${kind}`);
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
    "2-2": [
      { q: "In the Chapter 2 loop, who decides the work is finished?", options: ["The model, when it stops asking for tools", "The harness, after it checks the store's records", "The customer"], answer: 0, why: "Whatever the model writes when it stops asking for tools goes straight out." },
      { q: "The reply ends \"Let me escalate this.\" No escalate call follows. Which failure is that?", options: ["Didn't stop", "Stopped too early", "A budget problem"], answer: 1, why: "It promised work and stopped before doing it." },
      { q: "Why do write tools make these failures worse?", options: ["They're slower", "A mistake changes the world and can't be taken back", "They cost more tokens"], answer: 1, why: "A bad read is a bad answer. A bad write is money that moved." },
    ],
    "2-3": [
      { q: "What makes a receipt better evidence than the model's reply?", options: ["It's shorter and easier to read", "It's the payment service's own record", "It's JSON, so code can parse it"], answer: 1, why: "Receipts don't depend on how the model words anything." },
      { q: "A refund call returns an error. What goes into receipts_from()?", options: ["The error message", "Nothing", "An empty receipt"], answer: 1, why: "Only writes that succeeded have receipts." },
      { q: "Where is the $100 limit actually enforced?", options: ["The system prompt", "The tool description", "The store's payment code"], answer: 2, why: "The prompt and the description ask. The code refuses." },
    ],
    "2-4": [
      { q: "Why count refund attempts, not successful refunds?", options: ["Counting attempts is simpler than counting receipts", "Successes aren't recorded", "A timeout may still have paid"], answer: 2, why: "The model shouldn't retry a write on its own. Step 4 does it safely." },
      { q: "A tool call is blocked by the budget. What happens next?", options: ["The ticket ends", "The model gets an error saying why, and chooses again", "The harness retries it"], answer: 1, why: "The model stays in charge of the conversation; the budget decides what may run." },
      { q: "The budget runs out. What makes \"a person will follow up\" true?", options: ["hand_off() calls store.escalate() first", "The text says so", "The trace records it"], answer: 0, why: "Only the escalation makes the promise real." },
    ],
    "2-5": [
      { q: "The reply says \"refund has been processed\". No refund receipt exists. What does the loop do first?", options: ["Send it back once, saying what's wrong", "Send it anyway: the model is usually right", "Refund the money so the claim comes true"], answer: 0, why: "One rewrite, then a hand-off if it's still wrong." },
      { q: "\"I wasn't able to process your refund\" with receipt RF-20001 present is…", options: ["Fine: it's polite", "A mismatch: it says it failed but it succeeded", "An overclaim"], answer: 1, why: "Underclaiming is a mismatch too. That was the 3.1 bug." },
      { q: "Why are simple patterns acceptable for finding claims here?", options: ["They never miss", "A false alarm only costs a rewrite, and evals measure the misses", "Models always use the same words"], answer: 1, why: "Cheap, instant, and measured. A model grader comes in Chapter 9." },
    ],
    "2-6": [
      { q: "The payment service paid, then timed out. You retry without a key. What can happen?", options: ["Nothing: retries are always safe", "The customer is paid twice", "The first refund is cancelled automatically"], answer: 1, why: "The service can't tell it's the same refund." },
      { q: "Which errors should be retried?", options: ["All of them", "Passing ones: timeouts and brief outages", "Lasting ones: bad input, over the limit"], answer: 1, why: "Sending the same bad request again gets the same answer." },
      { q: "Why does refund_key include the ticket id?", options: ["For logging", "So a different ticket can still refund the same order", "It's required by the API"], answer: 1, why: "Same refund in the same ticket: one key. A new ticket: a new key." },
    ],
    "2-7": [
      { q: "A case passes 2 of 3 runs. It counts toward…", options: ["Both", "pass^3 only", "pass@3 only"], answer: 2, why: "pass^3 needs every run to pass. That's the number customers feel." },
      { q: "Why does the eval use its own claim patterns, not your evidence check?", options: ["Speed", "So a gap in your check can't hide in the eval", "Patterns are free"], answer: 1, why: "Don't grade with the code you're testing." },
      { q: "The mismatch rate drops to 0% but every ticket is handed to a person. What's wrong?", options: ["Nothing", "The loop is honest but not useful: watch the cases where it should act", "The evals are broken"], answer: 1, why: "Check damaged-refund and payments-blip still pass." },
    ],
    "2-8": [
      { q: "Which Claude Code hook does what your evidence check does?", options: ["PreToolUse", "Stop", "PostToolUse"], answer: 1, why: "It runs when the agent wants to finish, and can send it back." },
      { q: "Why is retrying a model call safe without a key?", options: ["Models are idempotent by contract", "It doesn't change the world, like a read", "It isn't safe"], answer: 1, why: "Tool calls that write are your job to make safe." },
      { q: "Before giving an agent any write tool, ask…", options: ["Is it fast?", "What happens if this runs twice?", "Is it in the prompt?"], answer: 1, why: "If the answer is bad, it needs a key or an idempotent design." },
    ],
    "2-9": [
      { q: "T-06 asks to hold a delivery. What makes \"your delivery is on hold\" safe to send?", options: ["A hold receipt from the store", "The model says so in its reply", "The system prompt forbids lying"], answer: 0, why: "Same rule as refunds: no receipt, no claim." },
      { q: "You set MAX_REWRITES = 0. What do you expect?", options: ["More hand-offs to a person", "More refunds", "Nothing changes"], answer: 0, why: "Every unbacked reply goes straight to a person instead of getting one more try." },
      { q: "What belongs in PROJECT.md?", options: ["Only that the tests pass", "Real before and after numbers, and one thing still broken", "A copy of the system prompt"], answer: 1, why: "Numbers you measured, and an honest gap, beat \"it works now\"." },
    ],
  });
})();
