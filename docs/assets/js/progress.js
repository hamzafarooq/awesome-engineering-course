/* Course progress, saved in this browser only (no accounts).
   A section counts as done when its recap comes into view.
   Shows: a check beside done sections in the menu. The header's "Get started" pill shows on the landing page only;
   inside the course it is hidden until there is progress, then it becomes
   "Continue →" (the section after the one finished last) once a learner has started. The pill hides
   on that very section, and once every open section is done. */
(function () {
  const KEY = "aec-progress:v1";
  const SECTION = /\/chapters\/([^/]+)\/(\d+)-(\d+)-[^/]*\.html$/;   // 1-2-talking-to-an-llm.html

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private mode */ } };
  const idOf = href => { const m = new URL(href, location.href).pathname.match(SECTION); return m ? `${m[1]}/${m[2]}-${m[3]}` : null; };

  // Every section link in the menu, in menu order.
  function sections() {
    const seen = new Set(), list = [];
    document.querySelectorAll(".md-sidebar--primary a.md-nav__link[href], .md-nav--primary a.md-nav__link[href]").forEach(a => {
      const id = idOf(a.getAttribute("href"));
      if (!id || seen.has(id)) return;
      seen.add(id);
      list.push({ id, href: a.href, title: a.textContent.trim() });
    });
    return list;
  }

  // Where to pick up: the first unfinished section after the one finished most recently,
  // else the first unfinished section anywhere. null when nothing is done yet or everything is.
  function resumeAt(list, data) {
    const doneIdx = list.map((s, i) => (data[s.id] ? i : -1)).filter(i => i >= 0);
    if (!doneIdx.length || doneIdx.length === list.length) return null;
    const last = doneIdx.reduce((a, b) => (data[list[b].id] > data[list[a].id] ? b : a));
    return list.slice(last + 1).find(s => !data[s.id]) || list.find(s => !data[s.id]);
  }

  function render() {
    const data = load(), list = sections();
    if (!list.length) return;

    // Menu checks.
    document.querySelectorAll("a.md-nav__link[href]").forEach(a => {
      const id = idOf(a.getAttribute("href"));
      a.classList.toggle("is-done", !!(id && data[id]));
    });

    // Header pill: "Get started" for new visitors, "Continue →" once started.
    const pill = document.querySelector(".cta-pill");
    if (!pill) return;
    if (!pill.dataset.startText) { pill.dataset.startText = pill.textContent; pill.dataset.startHref = pill.getAttribute("href"); }
    const started = list.some(s => data[s.id]);
    const allDone = list.every(s => data[s.id]);
    const next = resumeAt(list, data);
    const onLanding = !!document.querySelector(".lp-hero2");   // the home page's hero; every other page is "in the course"
    if (!started) {
      // "Get started" belongs on the landing page only: anyone reading a course page has already started.
      pill.textContent = pill.dataset.startText;
      pill.setAttribute("href", pill.dataset.startHref);
      pill.removeAttribute("title");
      pill.hidden = !onLanding;
    } else if (allDone || !next || next.id === idOf(location.href)) {
      pill.hidden = true;
    } else {
      pill.textContent = "Continue →";
      pill.href = next.href;
      pill.title = `Continue: ${next.title}`;
      pill.hidden = false;
    }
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

  const start = () => setTimeout(() => { render(); watch(); }, 0);
  if (window.document$ && typeof window.document$.subscribe === "function") window.document$.subscribe(start);
  else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
