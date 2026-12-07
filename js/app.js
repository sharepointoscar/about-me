/**
 * Interactive engine for Oscar Medina's 34-Year Career Bio & Infographic
 * Hardened for WCAG AA, keyboard/ARIA compliance, mobile nav, and focus preservation.
 */
(function () {
  const data = window.CAREER_DATA;
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  if (!data) {
    const banner = $("#dataErrorBanner");
    if (banner) {
      banner.textContent = "Career data could not be loaded. Please refresh the page.";
      banner.classList.remove("hidden");
    }
    return;
  }

  const state = {
    activeBio: "executive",
    activeEraIndex: data.eras.length - 1, // Start on current Agentic AI era
    showAllEras: false,
    activePillarIndex: 0,
    activeImpactFilter: "all",
    activeNoteFilter: "all"
  };

  /* ---------- Safe Storage ---------- */
  function readStorage(key) {
    try { return window.localStorage.getItem(key); } catch { return null; }
  }
  function writeStorage(key, val) {
    try { window.localStorage.setItem(key, val); } catch { /* ignore in restricted contexts */ }
  }

  /* ---------- Privacy-Friendly Analytics Events (GoatCounter) ---------- */
  function trackEvent(path, title) {
    try {
      if (window.goatcounter && typeof window.goatcounter.count === "function") {
        window.goatcounter.count({ path, title, event: true });
      }
    } catch { /* ignore if blocked or unavailable */ }
  }

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3000);
  }

  /* ---------- Theme Toggle (prefers-color-scheme + SVG icons) ---------- */
  const SUN_SVG = '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>';
  const MOON_SVG = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = $("#themeToggle");
    const svg = $("#themeIconSvg");
    const nextLabel = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
    if (btn) {
      btn.setAttribute("aria-label", nextLabel);
      btn.setAttribute("title", nextLabel);
    }
    if (svg) svg.innerHTML = theme === "dark" ? SUN_SVG : MOON_SVG;
  }

  function initTheme() {
    const saved = readStorage("om-theme");
    const initial = saved || "light";
    applyTheme(initial);

    $("#themeToggle")?.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      writeStorage("om-theme", next);
      trackEvent(`theme-toggle/${next}`, `Theme: ${next}`);
    });
  }

  /* ---------- Mobile Navigation Drawer ---------- */
  function initMobileNav() {
    const btn = $("#mobileMenuBtn");
    const nav = $("#mobileNav");
    if (!btn || !nav) return;

    const closeNav = () => {
      nav.classList.add("hidden");
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", "Open navigation menu");
    };

    btn.addEventListener("click", () => {
      const opening = nav.classList.contains("hidden");
      nav.classList.toggle("hidden", !opening);
      btn.setAttribute("aria-expanded", String(opening));
      btn.setAttribute("aria-label", opening ? "Close navigation menu" : "Open navigation menu");
    });

    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeNav));
    document.addEventListener("click", (e) => {
      if (!nav.classList.contains("hidden") && !nav.contains(e.target) && !btn.contains(e.target)) {
        closeNav();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !nav.classList.contains("hidden")) {
        closeNav();
        btn.focus();
      }
    });
  }

  /* ---------- Scrollspy Active Nav Indicator ---------- */
  function initScrollspy() {
    if (!("IntersectionObserver" in window)) return;
    const navLinks = $$(".nav-links a, .mobile-nav-inner a");
    const desktopMap = { footprint: "publications", notes: "beyond" };
    const sections = ["bio", "timeline", "mastery", "impact", "publications", "footprint", "beyond", "notes"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          const desktopId = desktopMap[id] || id;
          navLinks.forEach((a) => {
            const isMobile = Boolean(a.closest(".mobile-nav-inner"));
            const targetId = isMobile ? id : desktopId;
            const match = a.getAttribute("href") === `#${targetId}`;
            a.classList.toggle("active", match);
            if (match) a.setAttribute("aria-current", "location");
            else a.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0.01 }
    );

    sections.forEach((s) => observer.observe(s));
  }

  /* ---------- WAI-ARIA Arrow-Key Helper for Tablists ---------- */
  function bindTablistKeys(container, selector, onSelectIndex) {
    container.addEventListener("keydown", (e) => {
      const tabs = Array.from(container.querySelectorAll(selector));
      const idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;

      let nextIdx = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") nextIdx = (idx + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = tabs.length - 1;

      if (nextIdx !== null) {
        e.preventDefault();
        onSelectIndex(nextIdx);
        tabs[nextIdx].focus();
      }
    });
  }

  /* ---------- Hero & KPIs ---------- */
  function renderHero() {
    const sub = $("#heroSubheadline");
    if (sub) sub.textContent = data.profile.subheadline;

    const kpiStrip = $("#kpiStrip");
    if (!kpiStrip) return;
    kpiStrip.innerHTML = data.kpis
      .map(
        (k) => `
      <div class="kpi-card">
        <div class="kpi-value">${k.value}</div>
        <div class="kpi-label">${k.label}</div>
        <div class="kpi-detail">${k.detail}</div>
      </div>`
      )
      .join("");
  }

  /* ---------- URL State Sync (?bio=...&era=...) ---------- */
  function readUrlState() {
    try {
      const params = new URLSearchParams(window.location.search);
      const bioParam = params.get("bio");
      if (bioParam && data.bios[bioParam]) state.activeBio = bioParam;
      const eraParam = params.get("era");
      if (eraParam) {
        const idx = data.eras.findIndex((e) => e.id === eraParam);
        if (idx !== -1) state.activeEraIndex = idx;
      }
    } catch { /* ignore */ }
  }

  function syncUrlState() {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("bio", state.activeBio);
      url.searchParams.set("era", data.eras[state.activeEraIndex].id);
      window.history.replaceState(null, "", url.toString());
    } catch { /* ignore */ }
  }

  /* ---------- Bio Studio (In-Place Tab Updates — Focus Preserved) ---------- */
  function initBioStudio() {
    const tabsEl = $("#bioTabs");
    const keys = Object.keys(data.bios);

    tabsEl.innerHTML = keys
      .map(
        (key) => `
      <button type="button" role="tab" class="tab-btn" id="bio-tab-${key}"
        aria-controls="bioBody" data-bio="${key}">
        ${data.bios[key].label}
      </button>`
      )
      .join("");

    tabsEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (!btn) return;
      state.activeBio = btn.dataset.bio;
      updateBioStudio();
      syncUrlState();
      trackEvent(`bio-tab/${state.activeBio}`, `Bio Tab: ${data.bios[state.activeBio].label}`);
    });

    bindTablistKeys(tabsEl, ".tab-btn", (idx) => {
      state.activeBio = keys[idx];
      updateBioStudio();
      syncUrlState();
      trackEvent(`bio-tab/${state.activeBio}`, `Bio Tab: ${data.bios[state.activeBio].label}`);
    });

    updateBioStudio();
  }

  function updateBioStudio() {
    const keys = Object.keys(data.bios);
    keys.forEach((key) => {
      const btn = $(`#bio-tab-${key}`);
      if (!btn) return;
      const active = key === state.activeBio;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
      btn.setAttribute("tabindex", active ? "0" : "-1");
    });

    const bio = data.bios[state.activeBio];
    const body = $("#bioBody");
    body.setAttribute("aria-labelledby", `bio-tab-${state.activeBio}`);
    body.innerHTML = `
      <span class="bio-tag">${bio.tag}</span>
      <h3>${bio.title}</h3>
      ${bio.paragraphs.map((p) => `<p>${p}</p>`).join("")}
    `;
  }

  function stripHtml(html) {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    tmp.querySelectorAll(".sr-only").forEach((el) => el.remove());
    return (tmp.textContent || "").replace(/\s+/g, " ").trim();
  }

  async function copyBioText(bioKey) {
    const targetKey = bioKey || state.activeBio;
    const bio = data.bios[targetKey];
    const text = bio.paragraphs.map(stripHtml).join("\n\n");

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(`Copied "${bio.label}" to clipboard.`);
        return;
      }
      throw new Error("Clipboard API unavailable");
    } catch {
      let ok = false;
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
      if (ok) {
        showToast(`Copied "${bio.label}" to clipboard.`);
      } else {
        state.activeBio = targetKey;
        updateBioStudio();
        $("#bio")?.scrollIntoView({ behavior: "smooth" });
        const body = $("#bioBody");
        if (body && window.getSelection) {
          const range = document.createRange();
          range.selectNodeContents(body);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        }
        showToast("Bio selected below — press Cmd/Ctrl+C to copy.");
      }
    }
  }

  /* ---------- 34-Year Career Arc SVG Infographic ---------- */
  function initCareerArc() {
    const pillsEl = $("#eraPills");
    pillsEl.innerHTML = data.eras
      .map(
        (era, idx) => `
      <button type="button" role="tab" class="era-pill era-tone-${era.tone}" id="era-tab-${idx}"
        aria-controls="eraInspector" data-era-idx="${idx}">
        <span class="dot" aria-hidden="true"></span>
        <span>${era.years} · ${era.shortLabel}</span>
      </button>`
      )
      .join("");

    pillsEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".era-pill");
      if (!btn) return;
      selectEra(Number(btn.dataset.eraIdx), false);
    });

    bindTablistKeys(pillsEl, ".era-pill", (idx) => selectEra(idx, false));

    buildCareerArcSvg();
    updateCareerArc(false);
    // Center the active Era 6 node on narrow mobile viewports after initial paint
    requestAnimationFrame(() => centerActiveEraInScroll(false));
  }

  function buildCareerArcSvg() {
    const svg = $("#careerArcSvg");
    const defs = svg.querySelector("defs").outerHTML;

    const pts = data.eras.map((e) => ({ x: e.svgX, y: e.svgY }));
    let pathD = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      pathD += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    const areaD = `${pathD} L ${pts[pts.length - 1].x} 265 L ${pts[0].x} 265 Z`;

    const gridLines = data.eras
      .map(
        (e) => `
      <line class="svg-grid-line" x1="${e.svgX}" y1="30" x2="${e.svgX}" y2="265" />
      <text class="svg-year-label" x="${e.svgX}" y="286" text-anchor="middle">${e.startYear}</text>`
      )
      .join("");

    const nodes = data.eras
      .map((e, idx) => {
        const labelY = e.svgY < 96 ? e.svgY + 34 : e.svgY - 26;
        const subY = labelY + 14;
        return `
        <g class="svg-era-node era-tone-${e.tone}" id="svg-era-node-${idx}" data-era-idx="${idx}">
          <circle class="hit" cx="${e.svgX}" cy="${e.svgY}" r="32" fill="transparent" />
          <circle class="halo" cx="${e.svgX}" cy="${e.svgY}" r="20" fill="var(--era-color)" fill-opacity="0" />
          <circle class="ring" cx="${e.svgX}" cy="${e.svgY}" r="14" fill="none" stroke="var(--era-color)" stroke-width="2" stroke-opacity="0" />
          <circle class="core" cx="${e.svgX}" cy="${e.svgY}" r="7.5" fill="var(--era-color)" stroke="var(--bg-surface)" stroke-width="2.5" />
          <text class="svg-node-title" x="${e.svgX}" y="${labelY}" text-anchor="middle">${e.shortLabel}</text>
          <text class="svg-node-years" x="${e.svgX}" y="${subY}" text-anchor="middle">${e.years}</text>
        </g>`;
      })
      .join("");

    svg.innerHTML = `
      ${defs}
      <text class="svg-axis-label" x="34" y="22">6-CHAPTER PROGRESSION · 1992–2026</text>
      <line x1="34" y1="265" x2="986" y2="265" stroke="var(--border-strong)" stroke-width="1" />
      ${gridLines}
      <path d="${areaD}" fill="url(#arcAreaGrad)" />
      <path d="${pathD}" fill="none" stroke="url(#arcGradient)" stroke-width="4" stroke-linecap="round" />
      ${nodes}
    `;

    $$("#careerArcSvg .svg-era-node").forEach((node) => {
      const idx = Number(node.dataset.eraIdx);
      node.addEventListener("click", () => selectEra(idx, true));
    });
  }

  function selectEra(idx, smoothScroll) {
    state.activeEraIndex = idx;
    updateCareerArc(smoothScroll);
    syncUrlState();
    const era = data.eras[idx];
    if (era) trackEvent(`era-select/${era.id}`, `Era: ${era.years} ${era.shortLabel}`);
  }

  function updateCareerArc(smoothScroll) {
    data.eras.forEach((era, idx) => {
      const active = idx === state.activeEraIndex;
      const pill = $(`#era-tab-${idx}`);
      if (pill) {
        pill.classList.toggle("active", active);
        pill.setAttribute("aria-selected", String(active));
        pill.setAttribute("tabindex", active ? "0" : "-1");
      }

      const node = $(`#svg-era-node-${idx}`);
      if (node) {
        node.setAttribute("aria-pressed", String(active));
        node.querySelector(".halo")?.setAttribute("fill-opacity", active ? "0.22" : "0");
        node.querySelector(".ring")?.setAttribute("stroke-opacity", active ? "0.75" : "0");
        node.querySelector(".core")?.setAttribute("r", active ? "10" : "7.5");
      }
    });

    renderEraInspector();
    centerActiveEraInScroll(smoothScroll);
  }

  function centerActiveEraInScroll(smooth) {
    const stage = $("#svgStage");
    if (!stage || stage.scrollWidth <= stage.clientWidth) return;
    const era = data.eras[state.activeEraIndex];
    const ratio = era.svgX / 1020;
    const targetLeft = Math.max(0, ratio * stage.scrollWidth - stage.clientWidth / 2);
    stage.scrollTo({ left: targetLeft, behavior: smooth ? "smooth" : "auto" });
  }

  function renderEraInspector() {
    const era = data.eras[state.activeEraIndex];
    const el = $("#eraInspector");
    el.className = `era-inspector era-tone-${era.tone}`;
    el.setAttribute("aria-labelledby", `era-tab-${state.activeEraIndex}`);
    el.innerHTML = `
      <div class="era-inspector-top">
        <h3>${era.title}</h3>
        <span class="era-years-badge">${era.years}</span>
      </div>
      <p class="era-tagline">${era.tagline}</p>
      <div class="era-columns">
        <div class="era-col">
          <h4>Roles &amp; Foundations</h4>
          <ul class="era-list">
            ${era.roles.map((r) => `<li>${r}</li>`).join("")}
          </ul>
        </div>
        <div class="era-col">
          <h4>Key Outcomes &amp; Milestones</h4>
          <ul class="era-list">
            ${era.highlights.map((h) => `<li>${h}</li>`).join("")}
          </ul>
        </div>
      </div>
      <div class="stack-chips">
        ${era.stack.map((s) => `<span class="stack-chip">${s}</span>`).join("")}
      </div>
    `;

    $("#prevEraBtn").disabled = state.activeEraIndex === 0;
    $("#nextEraBtn").disabled = state.activeEraIndex === data.eras.length - 1;
  }

  function renderAllErasGrid() {
    const grid = $("#allErasGrid");
    grid.innerHTML = data.eras
      .map(
        (e) => `
      <div class="mini-era-card era-tone-${e.tone}">
        <span class="era-years-badge">${e.years} · ${e.shortLabel}</span>
        <h4>${e.title}</h4>
        <ul>
          ${e.roles.map((r) => `<li><strong>${r}</strong></li>`).join("")}
          ${e.highlights.map((h) => `<li>${h}</li>`).join("")}
        </ul>
      </div>`
      )
      .join("");
  }

  /* ---------- Dual-Altitude Proof Studio (Boardroom → Working Code) ---------- */
  function initMastery() {
    const listEl = $("#pillarList");
    listEl.innerHTML = data.masteryPillars
      .map(
        (p, i) => `
      <button type="button" role="tab" class="pillar-btn" id="pillar-tab-${i}"
        aria-controls="pillarDetail" data-pillar-idx="${i}">
        ${p.label}
      </button>`
      )
      .join("");

    listEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".pillar-btn");
      if (!btn) return;
      state.activePillarIndex = Number(btn.dataset.pillarIdx);
      updateMastery();
      const pillar = data.masteryPillars[state.activePillarIndex];
      if (pillar) trackEvent(`pillar-select/${pillar.id}`, `Pillar: ${pillar.label}`);
    });

    bindTablistKeys(listEl, ".pillar-btn", (idx) => {
      state.activePillarIndex = idx;
      updateMastery();
      const pillar = data.masteryPillars[state.activePillarIndex];
      if (pillar) trackEvent(`pillar-select/${pillar.id}`, `Pillar: ${pillar.label}`);
    });

    // Populate complete print-only Dual-Altitude summary so PDF export never drops pillars
    const printEl = $("#allPillarsPrint");
    if (printEl) {
      printEl.innerHTML = data.masteryPillars
        .map(
          (p) => `
        <div class="mini-era-card">
          <h4>${p.label}</h4>
          <p><strong>Boardroom:</strong> ${p.boardroom}</p>
          <p><strong>Hands-On:</strong> ${p.handsOn}</p>
          <p class="proof-line"><strong>Proof:</strong> ${p.proof}</p>
        </div>`
        )
        .join("");
    }

    updateMastery();
  }

  function updateMastery() {
    data.masteryPillars.forEach((_, i) => {
      const btn = $(`#pillar-tab-${i}`);
      if (!btn) return;
      const active = i === state.activePillarIndex;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
      btn.setAttribute("tabindex", active ? "0" : "-1");
    });

    const p = data.masteryPillars[state.activePillarIndex];
    const detail = $("#pillarDetail");
    detail.setAttribute("aria-labelledby", `pillar-tab-${state.activePillarIndex}`);
    detail.innerHTML = `
      <div class="pillar-detail-head">
        <h3>${p.label}</h3>
        <span class="pillar-tag">${p.tag}</span>
      </div>
      <div class="altitude-pair">
        <div class="altitude-box">
          <span class="altitude-label is-boardroom">Boardroom &amp; Strategy</span>
          <p>${p.boardroom}</p>
        </div>
        <div class="altitude-box">
          <span class="altitude-label is-handson">Hands-On Working Code</span>
          <p>${p.handsOn}</p>
        </div>
      </div>
      <p class="proof-line"><strong>Verified proof:</strong> ${p.proof}</p>
    `;
  }

  /* ---------- Impact / Accomplishments ---------- */
  function renderImpact() {
    const items =
      state.activeImpactFilter === "all"
        ? data.accomplishments
        : data.accomplishments.filter((a) => a.category === state.activeImpactFilter);

    const grid = $("#impactGrid");
    if (items.length === 0) {
      grid.innerHTML = `<div class="empty-state"><p>No highlights match this filter.</p><button type="button" class="btn btn-sm btn-outline" id="resetImpactBtn">Show All Highlights</button></div>`;
      $("#resetImpactBtn")?.addEventListener("click", () => {
        state.activeImpactFilter = "all";
        updateFilterButtons("#impactFilters", "filter", "all");
        renderImpact();
      });
    } else {
      grid.innerHTML = items
        .map(
          (a) => `
        <article class="impact-card">
          <div class="impact-top">
            <span class="impact-badge">${a.badge}</span>
            <span class="impact-year">${a.year}</span>
          </div>
          <h3>${a.title}</h3>
          <div class="impact-metric">${a.metric}</div>
          <p>${a.description}</p>
          <a href="${a.link}" target="_blank" rel="noopener noreferrer" class="impact-link">${a.linkLabel}<span class="sr-only"> (opens in new tab)</span></a>
        </article>`
        )
        .join("");
    }

    const status = $("#impactStatus");
    if (status) status.textContent = `Showing ${items.length} of ${data.accomplishments.length} highlights.`;
  }

  function updateFilterButtons(containerSel, dataKey, activeVal) {
    $$(containerSel + " .filter-pill").forEach((b) => {
      const match = b.dataset[dataKey] === activeVal;
      b.classList.toggle("active", match);
      b.setAttribute("aria-pressed", String(match));
    });
  }

  function initImpactFilters() {
    $$("#impactFilters .filter-pill").forEach((btn) => {
      const f = btn.dataset.filter;
      const count = f === "all" ? data.accomplishments.length : data.accomplishments.filter((a) => a.category === f).length;
      btn.textContent = `${btn.textContent} (${count})`;
      btn.addEventListener("click", () => {
        state.activeImpactFilter = f;
        updateFilterButtons("#impactFilters", "filter", f);
        renderImpact();
        trackEvent(`impact-filter/${f}`, `Impact Filter: ${f}`);
      });
    });
  }

  /* ---------- Books & Open Source ---------- */
  function renderBooksAndOss() {
    $("#booksGrid").innerHTML = data.books
      .map(
        (b) => `
      <article class="book-card">
        <div class="book-cover-wrap">
          ${
            b.cover
              ? `<img src="${b.cover}" alt="Book cover: ${b.title}" loading="lazy" />`
              : `<div class="book-jacket" aria-label="Book cover: ${b.title}">
                   <span class="book-jacket-band">${b.publisher}</span>
                   <span class="book-jacket-title">${b.title}</span>
                   <span class="book-jacket-foot">${b.role} · Oscar Medina</span>
                 </div>`
          }
        </div>
        <span class="book-role">${b.role}</span>
        <h3>${b.title}</h3>
        <div class="book-pub">${b.publisher}</div>
        <p>${b.blurb}</p>
        <a href="${b.link}" target="_blank" rel="noopener noreferrer" class="impact-link">View Book</a>
      </article>`
      )
      .join("");

    $("#ossGrid").innerHTML = data.openSource
      .map(
        (o) => `
      <a href="${o.link}" target="_blank" rel="noopener noreferrer" class="oss-card">
        <div class="oss-name">${o.name}</div>
        <div class="oss-role">${o.role}</div>
        <p>${o.description}</p>
      </a>`
      )
      .join("");
  }

  /* ---------- Categorized Enterprise Footprint ---------- */
  function renderEnterprises() {
    $("#enterpriseGroups").innerHTML = data.enterpriseGroups
      .map(
        (g) => `
      <div class="enterprise-group">
        <div class="enterprise-group-label">${g.label}</div>
        <div class="enterprise-tags">
          ${g.items.map((name) => `<span class="enterprise-tag">${name}</span>`).join("")}
        </div>
      </div>`
      )
      .join("");
  }

  /* ---------- Credentials, Gallery & Field Notes ---------- */
  function renderCredentials() {
    const el = $("#credPills");
    if (!el || !data.credentials) return;
    el.innerHTML = data.credentials.map((c) => `<span class="cred-pill">${c}</span>`).join("");
  }

  function renderGallery() {
    $("#personalGallery").innerHTML = data.personalGallery
      .map(
        (item) => `
      <article class="gallery-card">
        <button type="button" class="gallery-img-btn" data-lightbox="${item.image}" data-caption="${item.title} — ${item.caption}" aria-label="View ${item.title}">
          <img src="${item.image}" alt="${item.alt || item.title}" loading="lazy" />
        </button>
        <div class="gallery-body">
          <span class="gallery-tag">${item.tag}</span>
          <h3>${item.title}</h3>
          <p>${item.caption}</p>
        </div>
      </article>`
      )
      .join("");
  }

  function renderFieldNotes() {
    const grid = $("#notesGrid");
    if (!grid || !data.fieldNotes) return;
    const items =
      state.activeNoteFilter === "all"
        ? data.fieldNotes
        : data.fieldNotes.filter((n) => n.category === state.activeNoteFilter);

    if (items.length === 0) {
      grid.innerHTML = `<div class="empty-state"><p>No field notes match this filter.</p><button type="button" class="btn btn-sm btn-outline" id="resetNotesBtn">Show All Moments</button></div>`;
      $("#resetNotesBtn")?.addEventListener("click", () => {
        state.activeNoteFilter = "all";
        updateFilterButtons("#notesFilters", "noteFilter", "all");
        renderFieldNotes();
      });
    } else {
      grid.innerHTML = items
        .map(
          (n) => `
        <a href="${n.link}" target="_blank" rel="noopener noreferrer" class="note-card">
          <div class="note-meta">
            <span class="note-platform is-${n.category}">${n.platform}</span>
            <span class="note-date">${n.date}</span>
          </div>
          <h3>${n.title}</h3>
          <p class="note-quote">“${n.quote}”</p>
          <span class="note-cta">View Original Post ↗<span class="sr-only"> (opens in new tab)</span></span>
        </a>`
        )
        .join("");
    }

    const status = $("#notesStatus");
    if (status) status.textContent = `Showing ${items.length} of ${data.fieldNotes.length} field notes.`;
  }

  function initNoteFilters() {
    $$("#notesFilters .filter-pill").forEach((btn) => {
      const f = btn.dataset.noteFilter;
      const count = f === "all" ? data.fieldNotes.length : data.fieldNotes.filter((n) => n.category === f).length;
      btn.textContent = `${btn.textContent} (${count})`;
      btn.addEventListener("click", () => {
        state.activeNoteFilter = f;
        updateFilterButtons("#notesFilters", "noteFilter", f);
        renderFieldNotes();
      });
    });
  }

  /* ---------- Lightbox with Focus Move, Focus Trap, Scroll Lock & Restore ---------- */
  function initLightbox() {
    const lb = $("#lightbox");
    const closeBtn = $("#lightboxClose");
    const img = $("#lightboxImg");
    const cap = $("#lightboxCaption");
    const bgLandmarks = [$("#siteHeader"), $("main"), $("#siteFooter")].filter(Boolean);
    let lastFocused = null;

    function openLightbox(src, caption, triggerEl) {
      lastFocused = triggerEl || document.activeElement;
      img.src = src;
      img.alt = "";
      cap.textContent = caption || "";
      lb.classList.remove("hidden");
      document.body.style.overflow = "hidden";
      bgLandmarks.forEach((el) => el.setAttribute("inert", ""));
      closeBtn?.focus();
    }

    function closeLightbox() {
      if (lb.classList.contains("hidden")) return;
      lb.classList.add("hidden");
      img.removeAttribute("src");
      document.body.style.overflow = "";
      bgLandmarks.forEach((el) => el.removeAttribute("inert"));
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
      lastFocused = null;
    }

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-lightbox]");
      if (!trigger) return;
      openLightbox(trigger.dataset.lightbox, trigger.dataset.caption, trigger);
    });

    closeBtn?.addEventListener("click", closeLightbox);
    lb.addEventListener("click", (e) => {
      if (e.target === lb) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (lb.classList.contains("hidden")) return;
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "Tab") {
        // Only focusable control inside lightbox is closeBtn; keep focus trapped
        e.preventDefault();
        closeBtn?.focus();
      }
    });
  }

  /* ---------- Global Controls ---------- */
  function initControls() {
    $("#copyBioBtn")?.addEventListener("click", () => {
      trackEvent(`copy-bio/${state.activeBio}`, `Copy Bio: ${state.activeBio}`);
      copyBioText(state.activeBio);
    });
    $("#heroCopyBioBtn")?.addEventListener("click", () => {
      trackEvent("copy-bio/hero-speaker", "Copy Speaker Bio (Hero)");
      copyBioText("speaker");
    });
    $("#closingCopyBioBtn")?.addEventListener("click", () => {
      trackEvent("copy-bio/closing-speaker", "Copy Speaker Bio (Footer)");
      copyBioText("speaker");
    });
    $("#printBtn")?.addEventListener("click", () => {
      trackEvent("export-pdf", "Export PDF");
      window.print();
    });

    $("#prevEraBtn")?.addEventListener("click", () => {
      if (state.activeEraIndex > 0) selectEra(state.activeEraIndex - 1, true);
    });

    $("#nextEraBtn")?.addEventListener("click", () => {
      if (state.activeEraIndex < data.eras.length - 1) selectEra(state.activeEraIndex + 1, true);
    });

    $("#toggleAllErasBtn")?.addEventListener("click", () => {
      state.showAllEras = !state.showAllEras;
      $("#allErasGrid").classList.toggle("hidden", !state.showAllEras);
      $("#toggleAllErasBtn").setAttribute("aria-expanded", String(state.showAllEras));
      $("#toggleAllErasBtn").textContent = state.showAllEras
        ? "Hide Stacked View"
        : "Show All 6 Eras Stacked";
    });
    // Temporarily show all filtered cards during PDF print export
    let savedImpactFilter = null;
    let savedNoteFilter = null;
    window.addEventListener("beforeprint", () => {
      if (state.activeImpactFilter !== "all") {
        savedImpactFilter = state.activeImpactFilter;
        state.activeImpactFilter = "all";
        renderImpact();
      }
      if (state.activeNoteFilter !== "all") {
        savedNoteFilter = state.activeNoteFilter;
        state.activeNoteFilter = "all";
        renderFieldNotes();
      }
    });
    window.addEventListener("afterprint", () => {
      if (savedImpactFilter) {
        state.activeImpactFilter = savedImpactFilter;
        savedImpactFilter = null;
        renderImpact();
      }
      if (savedNoteFilter) {
        state.activeNoteFilter = savedNoteFilter;
        savedNoteFilter = null;
        renderFieldNotes();
      }
    });
  }

  /* ---------- Bootstrap ---------- */
  readUrlState();
  initTheme();
  initMobileNav();
  renderHero();
  initBioStudio();
  initCareerArc();
  renderAllErasGrid();
  initMastery();
  renderImpact();
  initImpactFilters();
  renderBooksAndOss();
  renderEnterprises();
  renderCredentials();
  renderGallery();
  renderFieldNotes();
  initNoteFilters();
  initLightbox();
  initControls();
  initScrollspy();
})();
