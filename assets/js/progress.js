/* Course progress, saved in this browser only (no accounts).
   A section counts as done when its recap comes into view; a chapter is complete when its quiz is passed.
   Shows: a bar at the top of every chapter page, a check beside done sections in the menu,
   and a Module 1 line with "Continue" on the landing page. */
(function () {
  const KEY = "aec-progress:v1";
  const SECTION = /\/chapters\/([^/]+)\/(\d+)-(\d+)-[^/]*\.html$/;   // 1-2-talking-to-an-llm.html

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private mode */ } };
  const quizPassed = n => { try { return localStorage.getItem(`quiz-passed:ch${n}`) === "1"; } catch (e) { return false; } };
  const idOf = href => { const m = new URL(href, location.href).pathname.match(SECTION); return m ? `${m[1]}/${m[2]}-${m[3]}` : null; };

  // Every section link in the menu, grouped by chapter folder, in menu order.
  function sections() {
    const seen = new Set(), chapters = new Map();
    document.querySelectorAll(".md-sidebar--primary a.md-nav__link[href], .md-nav--primary a.md-nav__link[href]").forEach(a => {
      const id = idOf(a.getAttribute("href"));
      if (!id || seen.has(id)) return;
      seen.add(id);
      const ch = id.split("/")[0];
      if (!chapters.has(ch)) chapters.set(ch, []);
      chapters.get(ch).push({ id, href: a.href, title: a.textContent.trim() });
    });
    return chapters;
  }

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  function bar(label, done, total, next) {
    const box = el("div", "pb");
    const row = el("div", "pb-row");
    row.append(el("span", "pb-label", label), el("span", "pb-count", done === total ? "✓ Complete" : `${done} of ${total} done`));
    const track = el("div", "pb-track");
    const fill = el("span", "pb-fill");
    fill.style.width = `${total ? Math.round(100 * done / total) : 0}%`;
    track.append(fill);
    box.append(row, track);
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", String(total));
    track.setAttribute("aria-valuenow", String(done));
    if (next) {
      const a = el("a", "pb-next", `Continue: ${next.title} →`);
      a.href = next.href;
      box.append(a);
    }
    return box;
  }

  function render() {
    document.querySelectorAll(".pb").forEach(e => e.remove());
    const data = load(), chapters = sections();
    if (!chapters.size) return;
    const isDone = s => !!data[s.id];

    // Menu checks.
    document.querySelectorAll("a.md-nav__link[href]").forEach(a => {
      const id = idOf(a.getAttribute("href"));
      a.classList.toggle("is-done", !!(id && data[id]));
    });

    const here = location.pathname.match(/\/chapters\/([^/]+)\//);
    const content = document.querySelector(".md-content__inner");
    if (here && content && chapters.has(here[1])) {
      // A chapter page: this chapter's bar.
      const list = chapters.get(here[1]);
      const n = Number(here[1].slice(0, 2));
      const done = list.filter(isDone).length;
      const next = list.find(s => !isDone(s) && s.id !== idOf(location.href));
      const name = here[1].replace(/^\d+-/, "").split("-").map(w => w[0].toUpperCase() + w.slice(1)).join(" ");
      const b = bar(`Chapter ${n} · ${name}`, done, list.length, null);
      if (done === list.length && !quizPassed(n)) b.querySelector(".pb-count").textContent = "Pass the chapter quiz to finish";
      if (next && /\/index\.html$/.test(location.pathname)) {
        const a = el("a", "pb-next", `${done ? "Continue" : "Start"}: ${next.title} →`);
        a.href = next.href;
        b.append(a);
      }
      content.prepend(b);
      return;
    }

    // The landing page: Module 1 in total, with Continue.
    const slot = document.querySelector(".lp-progress");
    if (!slot) return;
    const all = [...chapters.values()].flat();
    const done = all.filter(isDone).length;
    if (!done) { slot.hidden = true; return; }
    slot.hidden = false;
    slot.append(bar("Module 1 progress", done, all.length, all.find(s => !isDone(s))));
  }

  // Mark this section done once its recap (or, without one, the page end) is on screen.
  let observer;
  function watch() {
    if (observer) observer.disconnect();
    const id = idOf(location.href);
    if (!id || !("IntersectionObserver" in window)) return;
    const target = document.querySelector(".md-content__inner .recap") || document.querySelector(".md-content__inner > :last-child");
    if (!target) return;
    observer = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      const data = load();
      if (!data[id]) { data[id] = Date.now(); save(data); render(); }
      observer.disconnect();
    }, { threshold: 0.4 });
    observer.observe(target);
  }

  // The chapter quiz writes its own key; redraw when it is passed.
  document.addEventListener("click", e => { if (e.target.closest(".quiz")) setTimeout(render, 50); });

  const start = () => setTimeout(() => { render(); watch(); }, 0);
  if (window.document$ && typeof window.document$.subscribe === "function") window.document$.subscribe(start);
  else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
