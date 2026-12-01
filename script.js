(function () {
  // ---------- Theme toggle ----------
  const root = document.documentElement;
  document.getElementById("themeToggle").addEventListener("click", () => {
    const isDark =
      root.dataset.theme === "dark" ||
      (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
    root.dataset.theme = isDark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
  });

  // ---------- Mobile menu ----------
  const navLinks = document.getElementById("navLinks");
  document.getElementById("menuToggle").addEventListener("click", () => navLinks.classList.toggle("open"));
  navLinks.addEventListener("click", (e) => { if (e.target.tagName === "A") navLinks.classList.remove("open"); });

  // ---------- About me: English / Norwegian toggle ----------
  const aboutEn = document.getElementById("aboutEn");
  const aboutNo = document.getElementById("aboutNo");
  const langBtn = document.getElementById("langToggle");
  const aboutTitle = document.getElementById("aboutTitle");
  function setLang(lang) {
    const no = lang === "no";
    aboutEn.hidden = no;
    aboutNo.hidden = !no;
    aboutTitle.textContent = no ? "Om meg" : "About me";
    langBtn.textContent = no ? "Read in English" : "Les på norsk";
    try { localStorage.setItem("aboutLang", lang); } catch (e) {}
  }
  if (aboutNo.textContent.trim()) {
    langBtn.hidden = false;
    langBtn.addEventListener("click", () => setLang(aboutEn.hidden ? "en" : "no"));
    let saved = null;
    try { saved = localStorage.getItem("aboutLang"); } catch (e) {}
    if (saved === "no") setLang("no");
  }

  // ---------- Typing effect in hero ----------
  const words = ["games", "web apps", "tools", "cool stuff"];
  const typedEl = document.getElementById("typed");
  let w = 0, c = words[0].length, deleting = true;
  function tick() {
    const word = words[w];
    c += deleting ? -1 : 1;
    typedEl.textContent = word.slice(0, c);
    let delay = deleting ? 55 : 95;
    if (!deleting && c === word.length) { deleting = true; delay = 1800; }
    else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 300; }
    setTimeout(tick, delay);
  }
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setTimeout(tick, 1800);

  // ---------- Projects ----------
  const grid = document.getElementById("projectGrid");
  const filtersEl = document.getElementById("filters");
  const projects = [...PROJECTS].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

  document.getElementById("statProjects").textContent = projects.length;

  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  function card(p) {
    const media = p.image
      ? `<img src="${esc(p.image)}" alt="Screenshot of ${esc(p.title)}" loading="lazy" />`
      : `<span aria-hidden="true">${esc(p.emoji || "💻")}</span>`;
    const links = [
      p.demo && `<a href="${esc(p.demo)}" target="_blank" rel="noopener">${esc(p.demoLabel || "Live demo")} ↗</a>`,
      p.code && `<a href="${esc(p.code)}" target="_blank" rel="noopener">Source code ↗</a>`,
    ].filter(Boolean).join("");
    return `
      <article class="card">
        <div class="card-media">${media}</div>
        <div class="card-body">
          ${p.featured ? '<span class="featured-badge">★ Featured</span>' : ""}
          <div class="card-head">
            <h3>${esc(p.title)}</h3>
            ${p.year ? `<span class="year">${esc(p.year)}</span>` : ""}
          </div>
          <p>${esc(p.description)}</p>
          <div class="tags">${(p.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
          ${links ? `<div class="card-links">${links}</div>` : ""}
        </div>
      </article>`;
  }

  function render(filter) {
    const list = filter === "All" ? projects : projects.filter((p) => (p.tags || []).includes(filter));
    grid.innerHTML = list.map(card).join("");
    filtersEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.dataset.tag === filter));
  }

  const tags = ["All", ...new Set(projects.flatMap((p) => p.tags || []))];
  filtersEl.innerHTML = tags
    .map((t) => `<button class="filter-btn" role="tab" data-tag="${esc(t)}">${esc(t)}</button>`)
    .join("");
  filtersEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (btn) render(btn.dataset.tag);
  });
  render("All");

  document.getElementById("year").textContent = new Date().getFullYear();
})();
