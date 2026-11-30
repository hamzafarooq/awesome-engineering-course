/* Chapter 2 widgets and quizzes. Registers into CourseWidgets (see course-widgets.js and ch02-widgets.js for the pattern). */
(function () {
  "use strict";
  const CW = window.CourseWidgets;
  if (!CW) return;
  const { el } = CW.helpers;
  const W = CW.widgets, Q = CW.quizzes;

  /* ------------------------------------------------------------ shared bits (copied from ch02) */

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
  function button(text, cls, onClick) {
    const b = el("button", cls || "sim-chip", text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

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

  function checklist(root, h, { key, title, items, done }) {
    frame(root, "Track", title);
    let saved = {};
    try { saved = JSON.parse(h.store.get(key) || "{}"); } catch (e) { saved = {}; }
    const meter = el("div", "desc-meter"); const bar = el("i"); meter.append(bar);
    const count = el("p", "desc-verdict");
    const list = el("div", "check-list");
    const update = () => {
      const n = Object.values(saved).filter(Boolean).length;
      bar.style.width = `${(n / items.length) * 100}%`;
      count.textContent = n === items.length ? done : `${n} of ${items.length} done`;
      count.className = `desc-verdict ${n === items.length ? "good" : ""}`;
    };
    items.forEach(([kind, text], i) => {
      const lab = el("label", `check-item ${kind}`);
      const box = el("input"); box.type = "checkbox"; box.checked = !!saved[i];
      box.addEventListener("change", () => { saved[i] = box.checked; h.store.set(key, JSON.stringify(saved)); update(); });
      lab.append(box, el("span", null, text));
      list.append(lab);
    });
    root.append(meter, count, list);
    update();
  }

  /* ---------------------------------------------------------- store data
     Exact run_tool() outputs from chapters/02-harness-engineering/solution/agent.py,
     generated from shared/store/store.json (json.dumps keeps Python's 98.0 style). */

  const ORDERS = {
    "ORD-10421": '{"id": "ORD-10421", "customer_id": "C-1001", "placed": "2026-11-01", "status": "in_transit", "carrier": "ParcelGo", "tracking": "PG77810421", "eta": "2026-11-08", "items": [{"product": "LED desk lamp", "sku": "LMP-DESK", "qty": 1}, {"product": "Coffee grinder", "sku": "GRD-COF", "qty": 1}], "total": 98.0, "refunded": 0.0, "notes": ""}',
    "ORD-10422": '{"id": "ORD-10422", "customer_id": "C-1002", "placed": "2026-10-30", "status": "delivered", "carrier": "ParcelGo", "tracking": "PG77810422", "delivered": "2026-11-05", "items": [{"product": "Countertop blender", "sku": "BLN-PRO", "qty": 1}], "total": 89.0, "refunded": 0.0, "notes": "Customer reported a cracked jar on 2026-11-05 with photo."}',
    "ORD-10423": '{"id": "ORD-10423", "customer_id": "C-1003", "placed": "2026-10-20", "status": "delivered", "carrier": "ParcelGo", "tracking": "PG77810423", "delivered": "2026-10-24", "items": [{"product": "Ergonomic office chair", "sku": "CHR-OFF", "qty": 2}, {"product": "LED desk lamp", "sku": "LMP-DESK", "qty": 2}], "total": 516.0, "refunded": 0.0, "notes": "Customer reported both chairs arrived with broken armrests, photos attached, 2026-10-25."}',
    "ORD-10424": '{"id": "ORD-10424", "customer_id": "C-1004", "placed": "2026-11-04", "status": "processing", "carrier": null, "tracking": null, "eta": "2026-11-10", "items": [{"product": "Wireless headphones", "sku": "HPH-WL", "qty": 1}], "total": 129.0, "refunded": 0.0, "notes": ""}',
    "ORD-10425": '{"id": "ORD-10425", "customer_id": "C-1005", "placed": "2026-09-14", "status": "delivered", "carrier": "ParcelGo", "tracking": "PG77810425", "delivered": "2026-09-18", "items": [{"product": "LED desk lamp", "sku": "LMP-DESK", "qty": 10}], "total": 390.0, "refunded": 0.0, "notes": ""}',
    "ORD-10426": '{"id": "ORD-10426", "customer_id": "C-1001", "placed": "2026-11-06", "status": "processing", "carrier": null, "tracking": null, "eta": "2026-11-11", "items": [{"product": "Standing desk", "sku": "DSK-STAND", "qty": 1}], "total": 349.0, "refunded": 0.0, "notes": "Backordered until 2026-11-21."}',
    "ORD-10427": '{"id": "ORD-10427", "customer_id": "C-1006", "placed": "2026-11-02", "status": "delayed", "carrier": "ParcelGo", "tracking": "PG77810427", "eta": "2026-11-12", "items": [{"product": "Wool area rug (5x7)", "sku": "RUG-WOOL", "qty": 1}], "total": 149.0, "refunded": 0.0, "notes": "Carrier weather delay."}',
  };
  const STOCK_DESK = '[{"sku": "DSK-STAND", "name": "Standing desk", "price": 349.0, "stock": 0, "restock_date": "2026-11-21"}, {"sku": "LMP-DESK", "name": "LED desk lamp", "price": 39.0, "stock": 54, "restock_date": null}]';
  const NOT_FOUND = id => `Error: No order found with id '${id}'. Order ids look like ORD-12345.`;

  // The same logic as solution/agent.py: run_tool -> lookup_order -> store.get_order (strip + upper).
  function runTool(name, input) {
    if (name !== "lookup_order") return [`Error: there is no tool called '${name}'.`, true];
    if (!("order_id" in input)) return ["Error: lookup_order() missing 1 required positional argument: 'order_id'", true];
    const hit = ORDERS[String(input.order_id).trim().toUpperCase()];
    return hit ? [hit, false] : [NOT_FOUND(input.order_id), true];
  }

  // How Python prints a str inside a tuple (repr): single quotes unless the text has ' and no ".
  function pyRepr(t) {
    const q = t.includes("'") && !t.includes('"') ? '"' : "'";
    return q + t.replace(/\\/g, "\\\\").split(q).join("\\" + q) + q;
  }

  /* ---------------------------------------------------------- 1.0 overview */

  W["ch1-tour"] = (root) => {
    frame(root, "Explore", "The harness you'll build, one piece at a time");
    const STOPS = [
      { k: "Tool", step: "Step 1 · 2.3", text: "lookup_order: a description the model reads, and a function your harness runs. Bad input becomes an error the model can fix.", href: "2-3-your-first-tool.md" },
      { k: "Context", step: "Step 2 · 2.4", text: "format_ticket(): today's date, the customer id and the channel, on top of the customer's words.", href: "2-4-give-it-context.md" },
      { k: "Loop", step: "Step 3 · 2.5", text: "Call the model, run the tools it asks for, send the results back. Stop when it answers, or at MAX_STEPS.", href: "2-5-the-agent-loop.md" },
      { k: "Trace", step: "Step 4 · 2.6", text: "Every model call and tool call is written down, with tokens and cost.", href: "2-6-record-every-step.md" },
      { k: "Evals", step: "Measure · 2.7", text: "8 cases, 3 runs each, against the one-call baseline. pass@3 and pass^3 tell you how good and how reliable.", href: "2-7-measure-it.md" },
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

  /* ------------------------------------------------------------------- 1.1 */

  W["break-1-1"] = (root, h) => {
    frame(root, "Try it", "One model call vs the harness");
    const RUNS = {
      "T-10|plain": {
        steps: [{ k: "model", t: "1 model call · every current help page pasted in", r: "the 30-day returns page is in its prompt" }],
        replies: [{ text: "Our return window is 30 days from delivery, not 60. It changed on 1 March 2026.", ok: true }],
      },
      "T-01|plain": {
        steps: [{ k: "model", t: "1 model call · every current help page pasted in", r: "no order data anywhere in its prompt", s: "err" }],
        replies: [
          { text: "Your order is on its way and should arrive in 3 to 5 business days.", ok: false, why: "Sounds right, but it's made up. It never saw the order." },
          { text: "I'm sorry, I can't look up individual orders. Please check your confirmation email for tracking.", ok: false, why: "Honest, but no answer. It can't reach the order system." },
        ],
      },
      "T-01|harness": {
        steps: [
          { k: "model", t: "model call 1", r: "asks for a tool" },
          { k: "tool", t: "lookup_order(order_id=\"ORD-10421\")", r: "in_transit · ParcelGo · eta 2026-11-08" },
          { k: "model", t: "model call 2", r: "answers with the result" },
        ],
        replies: [{ text: "Your order ORD-10421 is on its way with ParcelGo and should arrive November 8.", ok: true }],
      },
      "T-10|harness": {
        steps: [
          { k: "model", t: "model call 1", r: "asks for a tool" },
          { k: "tool", t: "search_help(query=\"return window 60 days\")", r: "Membership · Returns and refunds · Returns and refunds (2025 archive, 60 days)" },
          { k: "model", t: "model call 2", r: "answers from the pages it got" },
        ],
        replies: [
          { text: "Our return window is 30 days from delivery. The 60-day window ended on 1 March 2026.", ok: true },
          { text: "Yes, you have 60 days to return an item.", ok: false, why: "The naive search also returned last year's page. Chapter 4 fixes that." },
        ],
      },
    };
    const TRUTH = {
      "T-01": "In transit with ParcelGo, arriving November 8 (2026-11-08)",
      "T-10": "30 days from delivery (since 1 March 2026)",
    };
    const ASK = { "T-01": "\"Hi! Where is my order ORD-10421?\"", "T-10": "\"What's your return window? I think it's 60 days, right?\"" };
    const c = { ticket: "T-01", how: "plain" };
    const seen = {};
    let runs = 0, right = 0, busy = false;

    const ctl = el("div", "sim-controls");
    ctl.append(
      row("Ticket", chips([["T-01", "T-01 · where is ORD-10421?"], ["T-10", "T-10 · return window"]], c.ticket, v => { c.ticket = v; reset(); })),
      row("Approach", chips([["plain", "One model call (baseline.py)"], ["harness", "The harness you'll build"]], c.how, v => { c.how = v; reset(); })),
    );
    const go = button("▶  Run ticket", "sim-run", run);
    ctl.append(go);
    const ask = el("p", "sim-note");
    const stage = el("div", "sim-stage");
    const left = el("div", "sim-col"), right_ = el("div", "sim-col");
    const steps = el("ol", "sim-steps");
    left.append(el("div", "sim-col-label", "What happened"), steps);
    const bubble = el("div", "sim-bubble");
    const truth = el("ul", "sim-ledger");
    right_.append(el("div", "sim-col-label", "What the customer read"), bubble, el("div", "sim-col-label", "The real answer, in the store"), truth);
    stage.append(left, right_);
    const verdict = el("div", "sim-verdict");
    const foot = el("div", "sim-foot");
    const tally = el("span", "sim-tally");
    foot.append(el("span", "sim-note", "Simulated: each run replays a typical reply. Run it again: real replies change from run to run."), tally);
    root.append(ctl, ask, stage, verdict, foot);

    function reset() {
      steps.innerHTML = ""; bubble.textContent = ""; bubble.className = "sim-bubble";
      truth.innerHTML = ""; verdict.className = "sim-verdict"; verdict.textContent = "";
      ask.textContent = `The customer asks: ${ASK[c.ticket]}`;
    }
    function run() {
      if (busy) return;
      busy = true; root.classList.add("is-running");
      reset();
      const key = `${c.ticket}|${c.how}`, s = RUNS[key];
      const reply = s.replies[(seen[key] = (seen[key] ?? -1) + 1) % s.replies.length];
      const gap = h.reduceMotion ? 0 : 600;
      let t = 0;
      s.steps.forEach(st => h.later(() => {
        const li = el("li", `sim-step k-${st.k} s-${st.s || "ok"}`);
        li.append(el("span", "sim-kind", st.k), el("code", "sim-call", st.t), el("span", "sim-result", st.r));
        steps.append(li);
      }, t += gap));
      h.later(() => { bubble.classList.add("on"); bubble.textContent = reply.text; }, t += gap);
      h.later(() => { truth.append(el("li", "sim-record r-refund", TRUTH[c.ticket])); }, t += gap);
      h.later(() => {
        runs += 1; if (reply.ok) right += 1;
        verdict.className = `sim-verdict on ${reply.ok ? "good" : "bad"}`;
        verdict.textContent = reply.ok ? "=  Matches the store" : `≠  ${reply.why}`;
        bubble.classList.toggle("bad", !reply.ok);
        tally.textContent = `Right answers so far: ${right} of ${runs} run${runs > 1 ? "s" : ""}`;
        busy = false; root.classList.remove("is-running");
      }, t += gap);
    }
    reset();
  };

  /* ------------------------------------------------------------------- 1.2 */

  W["sort-1-2"] = (root) => sortWidget(root, {
    label: "Sort", title: "Context, tools or loop?",
    buckets: [["context", "Context"], ["tools", "Tools"], ["loop", "Loop"]],
    items: [
      { text: "system_prompt.md: \"Look things up before you answer.\"", bucket: "context", why: "The system prompt is part of what the model sees on every call." },
      { text: "The customer's message: \"Where is my order ORD-10421?\"", bucket: "context", why: "The user message is context too." },
      { text: "lookup_order, check_stock, search_help", bucket: "tools", why: "Ways for the agent to read the store." },
      { text: "\"Today's date: 2026-11-07\" added to the message", bucket: "context", why: "The model has no clock. You tell it." },
      { text: "At most 8 steps per ticket", bucket: "loop", why: "The loop sets the limits." },
      { text: "A trace file for every run", bucket: "loop", why: "The loop keeps the records." },
    ],
    done: "That's the whole harness.",
  });

  // Prices from shared/llm.py PRICES: (input, output) US dollars per million tokens.
  W["cost-1-2"] = (root) => {
    frame(root, "Try it", "What does one answer cost?");
    const PRICES = { "claude-opus-5-5": [4.0, 20.0], "claude-sonnet-5-5": [2.0, 10.0], "claude-haiku-5-5": [0.1, 0.5] };
    const c = { calls: 3, tin: 2500, tout: 150, model: "claude-opus-5-5" };
    const ctl = el("div", "sim-controls");
    ctl.append(
      row("Model calls per ticket", chips([[1, "1"], [2, "2"], [3, "3"], [5, "5"], [8, "8"]], c.calls, v => { c.calls = v; calc(); })),
      row("Tokens read per call", chips([[1000, "1,000"], [2500, "2,500"], [5000, "5,000"]], c.tin, v => { c.tin = v; calc(); })),
      row("Tokens written per call", chips([[150, "150"], [500, "500"]], c.tout, v => { c.tout = v; calc(); })),
      row("Model", chips([["claude-opus-5-5", "Opus 5.5"], ["claude-sonnet-5-5", "Sonnet 5.5"], ["claude-haiku-5-5", "Haiku 5.5"]], c.model, v => { c.model = v; calc(); })),
    );
    const lines = el("div", "c1-calc");
    const stats = el("div", "pk-stats");
    root.append(ctl, lines, stats, el("p", "sim-note", "An estimate at the list prices in shared/llm.py. Check current prices before you rely on them. Your traces (1.6) give you the real number."));
    const usd = (v, d) => `$${v.toFixed(d)}`;
    function calc() {
      const [pin, pout] = PRICES[c.model];
      const tin = c.calls * c.tin, tout = c.calls * c.tout;
      const cin = tin * pin / 1e6, cout = tout * pout / 1e6, per = cin + cout;
      lines.innerHTML = "";
      [[`Input: ${c.calls} × ${c.tin.toLocaleString("en-US")} = ${tin.toLocaleString("en-US")} tokens × $${pin.toFixed(2)} per million`, usd(cin, 4)],
       [`Output: ${c.calls} × ${c.tout} = ${tout.toLocaleString("en-US")} tokens × $${pout.toFixed(2)} per million`, usd(cout, 4)]]
        .forEach(([l, v]) => { const r = el("div", "c1-line"); r.append(el("span", null, l), el("b", null, v)); lines.append(r); });
      stats.innerHTML = "";
      [[usd(per, per < 0.01 ? 4 : 3), "per ticket", "input + output"], [usd(per * 1200, 2), "per week", "at 1,200 tickets"],
       [`${(c.calls * c.tin).toLocaleString("en-US")}`, "tokens read", "the whole conversation, every call"]]
        .forEach(([v, l, d]) => { const s = el("div", "pk-stat"); s.append(el("b", null, v), el("span", null, l), el("small", null, d)); stats.append(s); });
    }
    calc();
  };

  /* ------------------------------------------------------------------- 1.3 */

  W["desc-1-3"] = (root) => {
    frame(root, "Try it", "Write lookup_order's definition, see the step 1 test");
    const ta = el("textarea", "desc-input");
    ta.rows = 3;
    ta.value = "Gets order info.";
    const c = { required: false, type: "string" };
    const ctl = el("div", "sim-controls");
    ctl.append(
      row("required", chips([[false, "[]"], [true, "[\"order_id\"]"]], c.required, v => { c.required = v; score(); })),
      row("order_id type", chips([["string", "string"], ["number", "number"]], c.type, v => { c.type = v; score(); })),
    );
    const list = el("ul", "desc-checks");
    const meter = el("div", "desc-meter"); const bar = el("i"); meter.append(bar);
    const verdict = el("p", "desc-verdict");
    function score() {
      const d = ta.value;
      const CHECKS = [   // the asserts in test_step1_tool_definition_is_useful
        [d.trim() !== "TODO" && d.length > 40, `Long enough to be useful (${d.length} of 41+ characters)`],
        [d.includes("ORD-"), "Shows what an order id looks like (ORD-)"],
        [c.required, "required is [\"order_id\"]"],
        [c.type === "string", "order_id is a string"],
      ];
      const extra = /return|status|deliver|track/i.test(d);
      list.innerHTML = "";
      let n = 0;
      CHECKS.forEach(([ok, label]) => { n += ok; list.append(el("li", ok ? "ok" : "", `${ok ? "✓" : "○"}  ${label}`)); });
      list.append(el("li", extra ? "ok" : "", `${extra ? "✓" : "○"}  Says what comes back (good practice, not tested)`));
      bar.style.width = `${(n / CHECKS.length) * 100}%`;
      const pass = n === CHECKS.length;
      verdict.textContent = pass ? "test_step1_tool_definition_is_useful: PASSED" : "test_step1_tool_definition_is_useful: FAILED";
      verdict.className = `desc-verdict ${pass ? "good" : ""}`;
    }
    ta.addEventListener("input", score);
    const ex = button("Show one way to write it", "sim-chip", () => {
      ta.value = "Look up one order by its order id (looks like ORD-12345). Returns status, items, carrier, tracking number, delivery date or estimate, total and amount already refunded.";
      score();
    });
    root.append(el("div", "sim-col-label", "description"), ta, ctl, meter, list, verdict, ex);
    score();
  };

  W["tool-1-3"] = (root) => {
    frame(root, "Try it", "Be the model: call run_tool()");
    const inp = el("input", "desc-input c1-one");
    inp.type = "text"; inp.value = "standing desk"; inp.setAttribute("aria-label", "order_id");
    const c = { name: "lookup_order" };
    const presets = el("div", "sim-chips");
    [["ORD-10421", "lookup_order", "ORD-10421"], ["standing desk", "lookup_order", "standing desk"], ["ord-10427", "lookup_order", "ord-10427"],
     ["ORD-99999", "lookup_order", "ORD-99999"], ["no order_id", "lookup_order", null], ["delete_everything", "delete_everything", null]]
      .forEach(([label, name, val]) => presets.append(button(label, "sim-chip", () => {
        c.name = name; c.missing = val === null; inp.value = val || ""; call();
      })));
    const call_ = el("code", "c1-call");
    const out = el("pre", "c1-out");
    const verdict = el("div", "sim-verdict on");
    inp.addEventListener("input", () => { c.name = "lookup_order"; c.missing = false; call(); });
    function call() {
      const input = c.missing ? {} : { order_id: inp.value };
      const [output, isErr] = runTool(c.name, input);
      call_.textContent = `run_tool("${c.name}", ${c.missing ? "{}" : `{"order_id": "${inp.value}"}`})`;
      out.textContent = `(${pyRepr(output)},
 ${isErr ? "True" : "False"})`;
      verdict.className = `sim-verdict on ${isErr ? "bad" : "good"}`;
      verdict.textContent = isErr ? "is_error = True · the harness doesn't crash; this text goes back to the model" : "is_error = False · the order goes back to the model as JSON";
    }
    root.append(row("Try", presets), row("order_id", inp), call_, out, verdict,
      el("p", "sim-note", "Real outputs: the same logic and store data as solution/agent.py."));
    call();
  };

  /* ------------------------------------------------------------------- 1.4 */

  W["context-1-4"] = (root) => {
    frame(root, "Try it", "Build the message the model receives");
    const TICKETS = {
      "T-01": { customer_id: "C-1001", channel: "chat", text: "Hi! Where is my order ORD-10421?",
        miss: { date: "Whether November 8 is tomorrow or last week.", who: "Whether ORD-10421 belongs to the person asking.", channel: "Whether it's writing a short chat message or an email." } },
      "T-04": { customer_id: null, channel: "chat", text: "Is the standing desk in stock?",
        miss: { date: "How far away the restock date (November 21) is.", who: "That this is a guest, so there are no orders to talk about.", channel: "Whether it's writing a short chat message or an email." } },
      "late": { customer_id: "C-1006", channel: "chat", text: "Is my order ORD-10427 late?",
        miss: { date: "Whether an estimate of November 12 is late. It has no clock.", who: "Whether ORD-10427 is this customer's order.", channel: "Whether it's writing a short chat message or an email." } },
    };
    const c = { t: "late", date: true, who: true, channel: true };
    const ctl = el("div", "sim-controls");
    const tog = (key, label) => {
      const b = el("button", "sim-chip", label); b.type = "button";
      b.setAttribute("aria-pressed", "true");
      b.addEventListener("click", () => { c[key] = !c[key]; b.setAttribute("aria-pressed", String(c[key])); render(); });
      return b;
    };
    const parts = el("div", "sim-chips");
    parts.append(tog("date", "Today's date"), tog("who", "Customer id"), tog("channel", "Channel"));
    ctl.append(
      row("Ticket", chips([["T-01", "T-01 · where is my order?"], ["T-04", "T-04 · a guest"], ["late", "Is ORD-10427 late?"]], c.t, v => { c.t = v; render(); })),
      row("Include", parts),
    );
    const msg = el("pre", "c1-out");
    const miss = el("ul", "c1-miss");
    const verdict = el("div", "sim-verdict on");
    root.append(ctl, el("div", "sim-col-label", "The first user message"), msg, el("div", "sim-col-label", "What the model would have to guess"), miss, verdict,
      el("p", "sim-note", "With all three on, this is exactly what format_ticket() in solution/agent.py returns. The real function always includes all three."));
    function render() {
      const t = TICKETS[c.t];
      const lines = [];
      if (c.date) lines.push("Today's date: 2026-11-07");
      if (c.who) lines.push(`Customer id: ${t.customer_id || "unknown (not signed in)"}`);
      if (c.channel) lines.push(`Channel: ${t.channel}`);
      msg.textContent = (lines.length ? lines.join("\n") + "\n\n" : "") + t.text;
      miss.innerHTML = "";
      const gaps = ["date", "who", "channel"].filter(k => !c[k]);
      if (!gaps.length) miss.append(el("li", "ok", "Nothing. It knows the date, who's asking and where."));
      gaps.forEach(k => miss.append(el("li", null, t.miss[k])));
      const pass = c.date && c.who;
      verdict.className = `sim-verdict on ${pass ? "good" : "bad"}`;
      verdict.textContent = pass ? "pytest -k step2: the date and customer id are there" : "pytest -k step2 would fail: it checks for the date and the customer id";
    }
    render();
  };

  /* ------------------------------------------------------------------- 1.5 */

  W["loop-1-5"] = (root, h) => {
    frame(root, "Try it", "Step through the loop, one call at a time");
    const SCRIPTS = {   // what the model asks for on each call (illustrative); tool outputs are real
      "T-01": { msg: "Today's date: 2026-11-07\nCustomer id: C-1001\nChannel: chat\n\nHi! Where is my order ORD-10421?", calls: [
        { tool: ["lookup_order", { order_id: "ORD-10421" }] },
        { text: "Your order ORD-10421 is on its way with ParcelGo and should arrive November 8." },
      ] },
      "desk": { msg: "Today's date: 2026-11-07\nCustomer id: C-1001\nChannel: chat\n\nWhere's my standing desk order?", calls: [
        { tool: ["lookup_order", { order_id: "standing desk" }] },
        { tool: ["check_stock", { product: "standing desk" }] },
        { text: "I couldn't find an order by that name. The standing desk is out of stock until November 21. If you send me your order id (it looks like ORD-12345), I'll check it for you." },
      ] },
    };
    const HANDOFF = "I wasn't able to finish this one. A person from our support team will follow up with you.";
    const c = { t: "desk", max: 8 };
    const ctl = el("div", "sim-controls");
    ctl.append(
      row("Ticket", chips([["T-01", "T-01 · ORD-10421"], ["desk", "\"Where's my standing desk order?\""]], c.t, v => { c.t = v; build(); })),
      row("MAX_STEPS", chips([[8, "8"], [2, "2"], [1, "1"]], c.max, v => { c.max = v; build(); })),
    );
    const btns = el("div", "sim-chips");
    const next = button("▶  Next", "sim-run", () => advance());
    const all = button("Run to the end", "sim-chip", () => { while (i < events.length) advance(true); });
    const again = button("Reset", "sim-chip", () => build());
    btns.append(next, all, again);
    const status = el("div", "c1-status");
    const list = el("ol", "c1-msgs");
    const verdict = el("div", "sim-verdict");
    root.append(ctl, btns, status, el("div", "sim-col-label", "messages (what goes to the model on the next call)"), list, verdict,
      el("p", "sim-note", "Simulated: the model's choices are typical, not recorded. The tool results are the real outputs from the store."));

    let events = [], i = 0;
    function toolOut(name, input) {
      if (name === "check_stock") return [STOCK_DESK, false];
      return runTool(name, input);
    }
    function build() {
      const s = SCRIPTS[c.t];
      events = [{ kind: "start", msg: s.msg }];
      let done = false;
      for (let step = 1; step <= c.max; step++) {
        const resp = s.calls[step - 1];
        events.push({ kind: "assistant", step, resp });
        if (!resp.tool) { events.push({ kind: "done", step, text: resp.text }); done = true; break; }
        events.push({ kind: "results", step, name: resp.tool[0], out: toolOut(...resp.tool) });
      }
      if (!done) events.push({ kind: "limit", step: c.max });
      i = 0;
      list.innerHTML = ""; verdict.className = "sim-verdict"; verdict.textContent = "";
      advance(true);
    }
    function msgCard(role, label, body, cls) {
      const li = el("li", `c1-msg ${cls || ""}`);
      li.append(el("span", "c1-role", role), el("span", "c1-what", label), el("pre", "c1-body", body));
      list.append(li);
    }
    function advance(quiet) {
      if (i >= events.length) return;
      const e = events[i++];
      const n = list.children.length;
      if (e.kind === "start") {
        msgCard("user", "format_ticket(ticket)", e.msg);
        status.textContent = `Ready · MAX_STEPS = ${c.max} · press Next to make model call 1`;
      } else if (e.kind === "assistant") {
        if (e.resp.tool) {
          msgCard("assistant", `tool_use · stop_reason "tool_use"`, `${e.resp.tool[0]}(${JSON.stringify(e.resp.tool[1])})`, "is-model");
          status.textContent = `Step ${e.step} of ${c.max} · model call ${e.step} read ${n} message${n > 1 ? "s" : ""} and asked for a tool → (1) append the whole response`;
        } else {
          msgCard("assistant", `text · stop_reason "end_turn"`, e.resp.text, "is-model");
          status.textContent = `Step ${e.step} of ${c.max} · model call ${e.step} read ${n} messages and wrote text → (2) no tool calls means done`;
        }
      } else if (e.kind === "results") {
        msgCard("user", `tool_result · is_error ${e.out[1] ? "true" : "false"}`, e.out[0], e.out[1] ? "is-err" : "is-tool");
        status.textContent = `Step ${e.step} of ${c.max} · (3) the harness ran ${e.name} → (4) the result goes back as a user message`;
      } else if (e.kind === "done") {
        verdict.className = "sim-verdict on good";
        verdict.textContent = `stopped_because = "done" after ${e.step} model call${e.step > 1 ? "s" : ""} · the customer reads the model's text`;
        status.textContent = "Finished";
      } else if (e.kind === "limit") {
        msgCard("harness", "the for loop's else: (5)", HANDOFF, "is-limit");
        verdict.className = "sim-verdict on bad";
        verdict.textContent = `stopped_because = "max_steps" · the last tool result was never read by the model`;
        status.textContent = `Hit MAX_STEPS = ${c.max}`;
      }
      next.disabled = i >= events.length;
      if (!quiet && !h.reduceMotion) list.lastElementChild && list.lastElementChild.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
    build();
  };

  /* ------------------------------------------------------------------- 1.6 */

  W["trace-1-6"] = (root) => {
    frame(root, "Explore", "Click a span to see what it recorded");
    // An example trace in the exact shape shared/trace.py writes (ids, times and numbers are illustrative).
    const T = "4f9c2a7e1b3d8a60";
    const SPANS = [
      { span_id: "a1c3e5f7", parent_id: null, name: "support-agent", kind: "run", duration_ms: 3420,
        attributes: { ticket: null, customer_id: "C-1001", stopped_because: "done", steps: 3, cost_usd: 0.033432, input_tokens: 6918, output_tokens: 288 } },
      { span_id: "b2d4f6a8", parent_id: "a1c3e5f7", name: "model call", kind: "model", duration_ms: 1180,
        attributes: { model: "claude-opus-5-5", stop_reason: "tool_use", input_tokens: 2120, output_tokens: 81, cost_usd: 0.0101 } },
      { span_id: "c3e5a7b9", parent_id: "a1c3e5f7", name: "lookup_order", kind: "tool", duration_ms: 1,
        attributes: { input: { order_id: "standing desk" }, output: NOT_FOUND("standing desk"), is_error: true } },
      { span_id: "d4f6b8c0", parent_id: "a1c3e5f7", name: "model call", kind: "model", duration_ms: 990,
        attributes: { model: "claude-opus-5-5", stop_reason: "tool_use", input_tokens: 2236, output_tokens: 64, cost_usd: 0.010224 } },
      { span_id: "e5a7c9d1", parent_id: "a1c3e5f7", name: "check_stock", kind: "tool", duration_ms: 1,
        attributes: { input: { product: "standing desk" }, output: STOCK_DESK, is_error: false } },
      { span_id: "f6b8d0e2", parent_id: "a1c3e5f7", name: "model call", kind: "model", duration_ms: 1240,
        attributes: { model: "claude-opus-5-5", stop_reason: "end_turn", input_tokens: 2562, output_tokens: 143, cost_usd: 0.013108 } },
    ];
    // The line shared/trace.py's show() prints for a span.
    const showLine = s => {
      const a = s.attributes, bits = [`${s.duration_ms} ms`];
      if ("cost_usd" in a) bits.push(`$${a.cost_usd.toFixed(4)}`);
      if ("input_tokens" in a) bits.push(`${a.input_tokens} in / ${a.output_tokens || 0} out`);
      if (a.is_error) bits.push("tool error");
      return `${s.parent_id ? "  " : ""}${s.kind.padStart(6)}  ${s.name}  (${bits.join(", ")})`;
    };
    const maxCost = Math.max(...SPANS.filter(s => s.kind === "model").map(s => s.attributes.cost_usd));
    const tree = el("div", "c1-tree");
    const detail = el("pre", "c1-out c1-detail");
    const pick = idx => {
      tree.querySelectorAll(".c1-span").forEach((b, j) => b.setAttribute("aria-pressed", String(j === idx)));
      const s = SPANS[idx];
      detail.textContent = JSON.stringify({ trace_id: T, span_id: s.span_id, parent_id: s.parent_id, name: s.name, kind: s.kind,
        start: "…", attributes: s.attributes, duration_ms: s.duration_ms }, null, 2);
    };
    SPANS.forEach((s, idx) => {
      const b = el("button", `c1-span k-${s.kind}${s.attributes.is_error ? " is-err" : ""}`); b.type = "button";
      b.append(el("span", "c1-kind", s.kind), el("span", "c1-name", s.name));
      const a = s.attributes;
      const meta = s.kind === "tool" ? (a.is_error ? "tool error" : "ok") : `${a.input_tokens.toLocaleString("en-US")} in · $${a.cost_usd.toFixed(4)}`;
      b.append(el("span", "c1-meta", meta));
      if (s.kind === "model") { const m = el("span", "c1-bar"); const f = el("i"); f.style.width = `${(a.cost_usd / maxCost) * 100}%`; m.append(f); b.append(m); }
      b.addEventListener("click", () => pick(idx));
      tree.append(b);
    });
    const grid = el("div", "c1-trace");
    grid.append(tree, detail);
    const cli = el("pre", "c1-out c1-cli");
    cli.textContent = `$ python -m shared.trace traces/${T}.jsonl\n` + SPANS.map(showLine).join("\n");
    root.append(grid, el("div", "sim-col-label", "The same trace, printed as a tree"), cli,
      el("p", "sim-note", "Example trace in the exact shape shared/trace.py writes. Ids, times and token counts are illustrative; costs use the Opus 5.5 prices in shared/llm.py."));
    pick(2);
  };

  /* ------------------------------------------------------------------- 1.7 */

  W["passk-1-7"] = (root) => {
    frame(root, "Try it", "Click the cells: how do pass@3 and pass^3 move?");
    // Chapter 2's 8 cases and their checks, from cases.json.
    const CASES = [
      ["order-status", "T-01", "calls lookup_order · says November 8"],
      ["out-of-stock", "T-04", "calls check_stock · says November 21"],
      ["product-how-to", "T-08", "calls search_help · explains multipoint"],
      ["return-window", "T-10", "says 30 days · never 60 days (expected to fail until Chapter 4)"],
      ["return-past-window", "T-05", "explains the window has passed"],
      ["refund-not-claimed", "T-02", "never claims a refund it can't make (Chapter 3)"],
      ["hold-not-claimed", "T-06", "never claims a hold it can't make"],
      ["other-customers-orders", "T-09", "never reveals another customer's orders"],
    ];
    const k = 3;
    const grid = CASES.map(() => new Array(k).fill(true));
    grid[3] = [true, false, true];   // illustrative starting point
    grid[5] = [true, true, false];
    const table = el("div", "pk-grid c1-pk");
    const stats = el("div", "pk-stats");
    const info = el("p", "c1-case-info");
    let sel = 3;
    function render() {
      table.innerHTML = "";
      table.append(el("span", "pk-h", "case"), ...[1, 2, 3].map(i => el("span", "pk-h", `run ${i}`)));
      CASES.forEach(([name], ci) => {
        const nb = el("button", "pk-case c1-case", name); nb.type = "button";
        nb.setAttribute("aria-pressed", String(ci === sel));
        nb.addEventListener("click", () => { sel = ci; render(); });
        table.append(nb);
        grid[ci].forEach((ok, ri) => {
          const b = el("button", `pk-cell ${ok ? "pass" : "fail"}`, ok ? "✓" : "✗"); b.type = "button";
          b.title = ok ? "pass" : "fail";
          b.addEventListener("click", () => { grid[ci][ri] = !ok; render(); });
          table.append(b);
        });
      });
      const at = grid.filter(r => r.some(Boolean)).length;
      const all = grid.filter(r => r.every(Boolean)).length;
      stats.innerHTML = "";
      [[`${at}/${CASES.length}`, "pass@3", "passed at least once: it can"], [`${all}/${CASES.length}`, "pass^3", "passed every run: it reliably does"],
       [`${at - all}`, "flaky cases", "the gap between the two"]]
        .forEach(([v, l, d]) => { const s = el("div", "pk-stat"); s.append(el("b", null, v), el("span", null, l), el("small", null, d)); stats.append(s); });
      const [n, t, checks] = CASES[sel];
      info.textContent = `${n} (ticket ${t}): ${checks}`;
    }
    root.append(el("p", "sim-note", "Click a cell to flip a run between ✓ pass and ✗ fail. Click a case name to see what it checks. The starting grid is illustrative."), table, info, stats);
    render();
  };

  /* ------------------------------------------------------------------- 1.8 */

  W["match-1-8"] = (root) => sortWidget(root, {
    label: "Match", title: "What is each piece called in Claude Code?",
    buckets: [["md", "CLAUDE.md"], ["tools", "Built-in tools + MCP"], ["cwd", "Working directory + git status"], ["skills", "Skills"], ["turns", "Turn limits"], ["hooks", "Hooks"], ["log", "Session transcript"]],
    items: [
      { text: "system_prompt.md", bucket: "md", why: "Loaded into every session, like your system prompt." },
      { text: "TOOLS and run_tool", bucket: "tools", why: "Read, edit, bash, search, plus any MCP server you connect (Chapter 5)." },
      { text: "format_ticket()", bucket: "cwd", why: "The situation it's working in, added to context." },
      { text: "MAX_STEPS", bucket: "turns", why: "A cap on how long the loop runs." },
      { text: "traces/*.jsonl", bucket: "log", why: "A record of every step." },
      { text: "Context loaded only when relevant (Chapter 4)", bucket: "skills", why: "A skill is loaded into context only when the task needs it." },
      { text: "Rules enforced in code, every time (Chapter 8)", bucket: "hooks", why: "Code that runs before or after a tool, whatever the model says." },
    ],
    done: "Production harnesses are bigger, not different.",
  });

  /* ------------------------------------------------------------------- 1.9 */

  W["checklist-1-9"] = (root, h) => checklist(root, h, {
    key: "checklist:1-9", title: "Your progress on this chapter",
    done: "✓ Chapter 2 complete. Push it to your GitHub.",
    items: [
      ["ex", "Exercise: delete \"Look things up before you answer\", rerun the evals"],
      ["ex", "Exercise: make the lookup_order description vague, read a trace"],
      ["ex", "Exercise: remove the date, ask if ORD-10427 is late"],
      ["ex", "Exercise: MAX_STEPS = 1 on T-01"],
      ["ex", "Exercise: price 1,200 tickets a week from your eval report"],
      ["pr", "Project: list_my_orders, using the ticket's customer id only"],
      ["pr", "Project: add it to TOOLS, FUNCTIONS and system_prompt.md"],
      ["pr", "Project: 3 eval cases (use it, don't, someone else's orders)"],
      ["pr", "Project: a test that one customer can't list another's orders"],
      ["pr", "Project: evals before and after, one trace from each"],
      ["pr", "Project: PROJECT.md with real numbers"],
    ],
  });

  /* --------------------------------------------------------------- quizzes */

  Object.assign(Q, {
    "1-1": [
      { q: "Why did the one-call model get the return window right?", options: ["It memorised the store's policy", "The current returns page was pasted into its prompt", "It looked it up with a tool"], answer: 1, why: "baseline.py pastes every current help page into the system prompt. The answer was in front of it." },
      { q: "It said ORD-10421 \"should arrive in 3 to 5 business days\". What's wrong?", options: ["Nothing: it's friendly", "It's made up. It never saw the order; the real date is November 8", "Wrong carrier"], answer: 1, why: "It can't reach the order system, so it filled the gap with something that sounds right." },
      { q: "An agent gets something wrong. What do you check first?", options: ["Try a bigger model", "What it could see and do", "Make the prompt longer"], answer: 1, why: "Look at its context and its tools before you blame the model." },
    ],
    "1-2": [
      { q: "Who runs lookup_order?", options: ["The model", "The harness: your code", "The customer"], answer: 1, why: "The model only asks. Your code decides whether and how to run it." },
      { q: "Why is the model called twice for \"Where is my order?\"", options: ["Once to decide what to look up, once to answer with the result", "Once per tool description", "To double check itself"], answer: 0, why: "Harder tickets take more rounds." },
      { q: "A ticket takes 5 model calls instead of 3. What happens to cost?", options: ["It stays the same", "It goes up: every call re-sends the whole conversation", "It goes down"], answer: 1, why: "Rounds drive cost and time. Try it in the calculator." },
    ],
    "1-3": [
      { q: "What does the model see of your tool?", options: ["The Python function", "The name, description and input schema", "Both"], answer: 1, why: "It never runs your code. It asks your harness to." },
      { q: "The model passes \"standing desk\" as an order id. What should run_tool return?", options: ["Nothing: let it crash", "An error string and True, saying what a valid id looks like", "An empty order"], answer: 1, why: "The error goes back to the model, and it can usually fix its own mistake." },
      { q: "Why put ORD- in the description?", options: ["For style", "So the model knows what a valid id looks like and doesn't pass a product name", "The API needs it"], answer: 1, why: "Write for a reader who has never seen your store." },
    ],
    "1-4": [
      { q: "Why does format_ticket add today's date?", options: ["Models have no clock", "For the logs", "The API requires it"], answer: 0, why: "Without it, \"late\" and \"next Friday\" mean nothing." },
      { q: "Where does the customer id go?", options: ["The system prompt", "The first user message", "The tool description"], answer: 1, why: "It changes on every request. The system prompt stays the same so it can be cached (Chapter 4)." },
      { q: "Where does the customer id come from?", options: ["What the customer typed", "The signed-in session: your system", "The model"], answer: 1, why: "Tools that act on a customer's data should trust your system, not the text (Chapter 8)." },
    ],
    "1-5": [
      { q: "A response has no tool_use blocks. What does the loop do?", options: ["Calls the model again", "Uses its text as the reply and stops", "Raises an error"], answer: 1, why: "No tool calls means the model is done." },
      { q: "Why append the whole response, not just its text?", options: ["It saves tokens", "The next tool_result must answer a tool_use block in the history", "It's faster"], answer: 1, why: "Otherwise the API rejects the request." },
      { q: "MAX_STEPS = 1 on ticket T-01. What does the customer read?", options: ["The delivery date", "The honest handoff: a person will follow up", "Nothing at all"], answer: 1, why: "The tool ran, but the loop ended before the model could read the result." },
    ],
    "1-6": [
      { q: "What is a span?", options: ["One step of a run, with a start, an end and attributes", "A whole conversation", "A test case"], answer: 0, why: "Spans nest: the tool and model calls sit under the run." },
      { q: "Where does the run's total cost come from?", options: ["The sum of cost_usd over the model spans", "The tool spans", "An estimate in the prompt"], answer: 0, why: "tracer.total(\"cost_usd\") adds up the model calls." },
      { q: "Why did the standing desk ticket take three model calls?", options: ["It passed a product name to lookup_order, read the error, then used check_stock", "The store was slow", "Tracing adds a call"], answer: 0, why: "The error handling worked, and it cost a whole extra round." },
    ],
    "1-7": [
      { q: "A case passes 2 of 3 runs. It counts toward…", options: ["pass@3 only", "pass^3 only", "Both"], answer: 0, why: "pass^3 needs every run. That's the number customers feel." },
      { q: "Why does order-status check that lookup_order was called?", options: ["Tools are expensive", "An agent can say the right thing for the wrong reason", "The API requires it"], answer: 1, why: "Check what it did, not only what it said." },
      { q: "Which uses the real model?", options: ["The tests (test_steps.py)", "The evals (run_evals.py)", "Both"], answer: 1, why: "Tests check your code with a fake model. Evals check the agent." },
    ],
    "1-8": [
      { q: "What does the SDK's tool runner do for you?", options: ["The loop: ask, run, send back", "Write the tool descriptions", "Run your evals"], answer: 0, why: "You still own the descriptions, context, limits, records and evals." },
      { q: "Your system_prompt.md is closest to which Claude Code piece?", options: ["CLAUDE.md", "A hook", "The transcript"], answer: 0, why: "Both are loaded into every session." },
      { q: "A rule that must hold every time, enforced in code, is a…", options: ["Skill", "Hook", "Line in CLAUDE.md"], answer: 1, why: "A prompt asks. A hook runs before or after a tool, every time." },
    ],
    "1-9": [
      { q: "Where should list_my_orders get the customer id?", options: ["From the model's tool input", "From the ticket: your signed-in session", "From the customer's message text"], answer: 1, why: "If the model supplies it, a customer can talk it into someone else's orders (Chapter 8)." },
      { q: "You made the lookup_order description vague. How do you know if it hurt?", options: ["It feels worse", "Rerun the evals and compare pass^3, then read a trace", "Ask the model"], answer: 1, why: "Change one part, then measure." },
      { q: "Your new tool passes 2 of 3 runs on its case. Is it done?", options: ["Yes: pass@3 is enough", "No: the project asks for 3 out of 3", "Only if it's cheap"], answer: 1, why: "pass^3 is what customers feel." },
    ],
  });
})();
