/**
 * Interactive engine for Oscar Medina's 34-Year Career Bio & Infographic
 */
(function () {
  const data = window.CAREER_DATA;
  if (!data) return;

  const state = {
    activeBio: "executive",
    activeEraIndex: data.eras.length - 1, // Start on current HashiCorp/IBM era
    showAllEras: false,
    activePillarIndex: 0,
    activeImpactFilter: "all",
    activeNoteFilter: "all"
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* ---------- Theme Toggle ---------- */
  function initTheme() {
    const saved = localStorage.getItem("om-theme");
    const theme = saved || "dark";
    document.documentElement.setAttribute("data-theme", theme);
    updateThemeIcon(theme);

    $("#themeToggle")?.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("om-theme", next);
      updateThemeIcon(next);
    });
  }

  function updateThemeIcon(theme) {
    const icon = $(".theme-icon");
    if (icon) icon.textContent = theme === "dark" ? "☀" : "☾";
  }

  /* ---------- Hero & KPIs ---------- */
  function renderHero() {
    const sub = $("#heroSubheadline");
    if (sub) sub.textContent = data.profile.subheadline;

    const kpiStrip = $("#kpiStrip");
    if (!kpiStrip) return;
    kpiStrip.innerHTML = data.kpis
      .map(
        (k, idx) => `
      <div class="kpi-card">
        <div class="kpi-value" data-target="${k.value}" data-suffix="${k.suffix}" id="kpi-val-${idx}">${k.value.toLocaleString()}${k.suffix}</div>
        <div class="kpi-label">${k.label}</div>
        <div class="kpi-detail">${k.detail}</div>
      </div>`
      )
      .join("");
  }

  /* ---------- Bio Studio ---------- */
  function renderBioStudio() {
    const tabsEl = $("#bioTabs");
    const keys = Object.keys(data.bios);
    tabsEl.innerHTML = keys
      .map(
        (key) => `
      <button type="button" role="tab" class="tab-btn ${key === state.activeBio ? "active" : ""}"
        aria-selected="${key === state.activeBio}" data-bio="${key}">
        ${data.bios[key].label}
      </button>`
      )
      .join("");

    $$("#bioTabs .tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeBio = btn.dataset.bio;
        renderBioStudio();
      });
    });

    const bio = data.bios[state.activeBio];
    $("#bioBody").innerHTML = `
      <span class="bio-tag">${bio.tag}</span>
      <h3>${bio.title}</h3>
      ${bio.paragraphs.map((p) => `<p>${p}</p>`).join("")}
    `;
  }

  async function copyBioText(bioKey) {
    const bio = data.bios[bioKey || state.activeBio];
    const text = bio.paragraphs.join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied "${bio.label}" to clipboard!`);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(`Copied "${bio.label}" to clipboard!`);
    }
  }

  /* ---------- 34-Year Career Arc SVG Infographic ---------- */
  function renderCareerArc() {
    const pillsEl = $("#eraPills");
    pillsEl.innerHTML = data.eras
      .map(
        (era, idx) => `
      <button type="button" role="tab" class="era-pill ${idx === state.activeEraIndex ? "active" : ""}"
        style="--pill-color:${era.color}" data-era-idx="${idx}" aria-selected="${idx === state.activeEraIndex}">
        <span class="dot" style="background:${era.color}"></span>
        <span>${era.years} · ${era.shortLabel}</span>
      </button>`
      )
      .join("");

    $$("#eraPills .era-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeEraIndex = Number(btn.dataset.eraIdx);
        renderCareerArc();
      });
    });

    const svg = $("#careerArcSvg");
    const defs = svg.querySelector("defs").outerHTML;
    const title = svg.querySelector("title").outerHTML;

    // Build smooth cubic path connecting era coordinates
    const pts = data.eras.map((e) => ({ x: e.svgX, y: e.svgY }));
    let pathD = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      pathD += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    const areaD = `${pathD} L ${pts[pts.length - 1].x} 265 L ${pts[0].x} 265 Z`;

    // Vertical grid lines & baseline
    const gridLines = data.eras
      .map(
        (e) => `
      <line class="svg-grid-line" x1="${e.svgX}" y1="28" x2="${e.svgX}" y2="265" />
      <text class="svg-year-label" x="${e.svgX}" y="284" text-anchor="middle">${e.startYear}</text>`
      )
      .join("");

    // Era nodes
    const nodes = data.eras
      .map((e, idx) => {
        const isActive = idx === state.activeEraIndex;
        const labelY = e.svgY < 105 ? e.svgY + 34 : e.svgY - 24;
        const subY = labelY + 14;
        return `
        <g class="svg-era-node" data-era-idx="${idx}" tabindex="0" role="button" aria-label="${e.years}: ${e.title}">
          ${
            isActive
              ? `<circle cx="${e.svgX}" cy="${e.svgY}" r="22" fill="${e.color}" fill-opacity="0.20" />
                 <circle cx="${e.svgX}" cy="${e.svgY}" r="15" fill="none" stroke="${e.color}" stroke-width="2" stroke-opacity="0.7" />`
              : ""
          }
          <circle class="core" cx="${e.svgX}" cy="${e.svgY}" r="${isActive ? 10 : 7.5}"
            fill="${e.color}" stroke="#080c14" stroke-width="2.5" ${isActive ? 'filter="url(#nodeGlow)"' : ""} />
          <text class="svg-node-title" x="${e.svgX}" y="${labelY}" text-anchor="middle">${e.shortLabel}</text>
          <text class="svg-node-years" x="${e.svgX}" y="${subY}" text-anchor="middle">${e.years}</text>
        </g>`;
      })
      .join("");

    svg.innerHTML = `
      ${title}
      ${defs}
      <line x1="40" y1="265" x2="985" y2="265" stroke="var(--border-strong)" stroke-width="1" />
      ${gridLines}
      <path d="${areaD}" fill="url(#arcAreaGrad)" />
      <path d="${pathD}" fill="none" stroke="url(#arcGradient)" stroke-width="4" stroke-linecap="round" />
      ${nodes}
    `;

    $$("#careerArcSvg .svg-era-node").forEach((node) => {
      const select = () => {
        state.activeEraIndex = Number(node.dataset.eraIdx);
        renderCareerArc();
      };
      node.addEventListener("click", select);
      node.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          select();
        }
      });
    });

    renderEraInspector();
  }

  function renderEraInspector() {
    const era = data.eras[state.activeEraIndex];
    const el = $("#eraInspector");
    el.style.setProperty("--era-accent", era.color);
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
      <div class="mini-era-card" style="--era-accent:${e.color}">
        <span class="era-years-badge">${e.years} · ${e.shortLabel}</span>
        <h4>${e.title}</h4>
        <ul>
          ${e.roles.slice(0, 2).map((r) => `<li><strong>${r}</strong></li>`).join("")}
          ${e.highlights.map((h) => `<li>${h}</li>`).join("")}
        </ul>
      </div>`
      )
      .join("");
  }

  /* ---------- Dual-Altitude Mastery Radar SVG ---------- */
  function renderMastery() {
    const svg = $("#masteryRadarSvg");
    const cx = 230;
    const cy = 198;
    const maxR = 128;
    const count = data.masteryPillars.length;

    const pointAt = (idx, pct) => {
      const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
      const r = (pct / 100) * maxR;
      return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
    };

    // Concentric rings
    const rings = [25, 50, 75, 100]
      .map((pct) => {
        const pts = data.masteryPillars
          .map((_, i) => {
            const p = pointAt(i, pct);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(" ");
        return `<polygon points="${pts}" fill="none" stroke="var(--border)" stroke-width="1" />`;
      })
      .join("");

    // Axes & Labels
    const axes = data.masteryPillars
      .map((pillar, i) => {
        const outer = pointAt(i, 100);
        const lbl = pointAt(i, 124);
        const lines = pillar.shortLabel.split("\n");
        const isActive = i === state.activePillarIndex;
        return `
        <line x1="${cx}" y1="${cy}" x2="${outer.x.toFixed(1)}" y2="${outer.y.toFixed(1)}" stroke="var(--border)" stroke-width="1" />
        <text x="${lbl.x.toFixed(1)}" y="${lbl.y.toFixed(1)}" text-anchor="middle"
          font-family="var(--font-display)" font-size="11.5" font-weight="${isActive ? 700 : 500}"
          fill="${isActive ? "var(--cyan)" : "var(--text-secondary)"}" style="cursor:pointer" data-pillar-idx="${i}">
          ${lines.map((ln, li) => `<tspan x="${lbl.x.toFixed(1)}" dy="${li === 0 ? 0 : 14}">${ln}</tspan>`).join("")}
        </text>`;
      })
      .join("");

    // Polygons
    const stratPts = data.masteryPillars
      .map((p, i) => {
        const pt = pointAt(i, p.strategy);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(" ");

    const handsPts = data.masteryPillars
      .map((p, i) => {
        const pt = pointAt(i, p.handsOn);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(" ");

    // Interactive vertices
    const dots = data.masteryPillars
      .map((p, i) => {
        const ps = pointAt(i, p.strategy);
        const ph = pointAt(i, p.handsOn);
        const active = i === state.activePillarIndex;
        return `
        <circle cx="${ps.x.toFixed(1)}" cy="${ps.y.toFixed(1)}" r="${active ? 6 : 4}" fill="var(--cyan)" style="cursor:pointer" data-pillar-idx="${i}" />
        <circle cx="${ph.x.toFixed(1)}" cy="${ph.y.toFixed(1)}" r="${active ? 6 : 4}" fill="var(--orange)" style="cursor:pointer" data-pillar-idx="${i}" />`;
      })
      .join("");

    svg.innerHTML = `
      ${rings}
      ${axes}
      <polygon points="${stratPts}" fill="var(--cyan)" fill-opacity="0.18" stroke="var(--cyan)" stroke-width="2.2" />
      <polygon points="${handsPts}" fill="var(--orange)" fill-opacity="0.16" stroke="var(--orange)" stroke-width="2.2" />
      ${dots}
    `;

    svg.querySelectorAll("[data-pillar-idx]").forEach((el) => {
      el.addEventListener("click", () => {
        state.activePillarIndex = Number(el.dataset.pillarIdx);
        renderMastery();
      });
    });

    // Pillar selector list
    const listEl = $("#pillarList");
    listEl.innerHTML = data.masteryPillars
      .map(
        (p, i) => `
      <button type="button" class="pillar-btn ${i === state.activePillarIndex ? "active" : ""}" data-pillar-idx="${i}">
        <span>${p.label}</span>
        <span class="pillar-scores">${p.strategy}/${p.handsOn}</span>
      </button>`
      )
      .join("");

    $$("#pillarList .pillar-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activePillarIndex = Number(btn.dataset.pillarIdx);
        renderMastery();
      });
    });

    const activePillar = data.masteryPillars[state.activePillarIndex];
    $("#pillarDetail").innerHTML = `
      <h3>${activePillar.label}</h3>
      <p>${activePillar.summary}</p>
      <div class="dual-bars">
        <div class="bar-row">
          Strategy &amp; GTM (${activePillar.strategy}%)
          <div class="bar-track"><div class="bar-fill" style="width:${activePillar.strategy}%;background:var(--cyan)"></div></div>
        </div>
        <div class="bar-row">
          Hands-On Engineering (${activePillar.handsOn}%)
          <div class="bar-track"><div class="bar-fill" style="width:${activePillar.handsOn}%;background:var(--orange)"></div></div>
        </div>
      </div>
    `;
  }

  /* ---------- Impact / Accomplishments ---------- */
  function renderImpact() {
    const items =
      state.activeImpactFilter === "all"
        ? data.accomplishments
        : data.accomplishments.filter((a) => a.category === state.activeImpactFilter);

    $("#impactGrid").innerHTML = items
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
        <a href="${a.link}" target="_blank" rel="noopener noreferrer" class="impact-link">${a.linkLabel} ↗</a>
      </article>`
      )
      .join("");
  }

  function initImpactFilters() {
    $$("#impactFilters .filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$("#impactFilters .filter-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.activeImpactFilter = btn.dataset.filter;
        renderImpact();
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
              : `<div class="book-cover-fallback">${b.title}</div>`
          }
        </div>
        <span class="book-role">${b.role}</span>
        <h3>${b.title}</h3>
        <div class="book-pub">${b.publisher}</div>
        <p>${b.blurb}</p>
        <a href="${b.link}" target="_blank" rel="noopener noreferrer" class="impact-link">View Book ↗</a>
      </article>`
      )
      .join("");

    $("#ossGrid").innerHTML = data.openSource
      .map(
        (o) => `
      <a href="${o.link}" target="_blank" rel="noopener noreferrer" class="oss-card">
        <div class="oss-name">${o.name} ↗</div>
        <div class="oss-role">${o.role}</div>
        <p>${o.description}</p>
      </a>`
      )
      .join("");
  }

  /* ---------- Enterprise Footprint ---------- */
  function renderEnterprises() {
    $("#enterpriseTags").innerHTML = data.enterprises
      .map((name) => `<span class="enterprise-tag">${name}</span>`)
      .join("");
  }

  /* ---------- Beyond the Terminal Gallery & Lightbox ---------- */
  function renderCredentials() {
    const el = $("#credPills");
    if (!el || !data.credentials) return;
    el.innerHTML = data.credentials
      .map((c) => `<span class="cred-pill">${c}</span>`)
      .join("");
  }

  function renderFieldNotes() {
    const grid = $("#notesGrid");
    if (!grid || !data.fieldNotes) return;
    const items =
      state.activeNoteFilter === "all"
        ? data.fieldNotes
        : data.fieldNotes.filter((n) => n.category === state.activeNoteFilter);

    grid.innerHTML = items
      .map(
        (n) => `
      <a href="${n.link}" target="_blank" rel="noopener noreferrer" class="note-card">
        <div class="note-meta">
          <span class="note-platform is-${n.category}">${n.platform}</span>
          <span class="note-date">${n.date}</span>
        </div>
        <h4>${n.title}</h4>
        <p class="note-quote">“${n.quote}”</p>
        <span class="note-cta">View Original Post ↗</span>
      </a>`
      )
      .join("");
  }

  function initNoteFilters() {
    $$("#notesFilters .filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$("#notesFilters .filter-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.activeNoteFilter = btn.dataset.noteFilter;
        renderFieldNotes();
      });
    });
  }

  function renderGallery() {
    $("#personalGallery").innerHTML = data.personalGallery
      .map(
        (item) => `
      <article class="gallery-card">
        <button type="button" class="gallery-img-btn" data-lightbox="${item.image}" data-caption="${item.title} — ${item.caption}" aria-label="View ${item.title}">
          <img src="${item.image}" alt="${item.title}" loading="lazy" />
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

  function initLightbox() {
    const lb = $("#lightbox");
    const img = $("#lightboxImg");
    const cap = $("#lightboxCaption");

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-lightbox]");
      if (!trigger) return;
      img.src = trigger.dataset.lightbox;
      img.alt = trigger.dataset.caption || "";
      cap.textContent = trigger.dataset.caption || "";
      lb.classList.remove("hidden");
    });

    const close = () => lb.classList.add("hidden");
    $("#lightboxClose")?.addEventListener("click", close);
    lb.addEventListener("click", (e) => {
      if (e.target === lb) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }

  /* ---------- Wire Global Controls ---------- */
  function initControls() {
    $("#copyBioBtn")?.addEventListener("click", () => copyBioText(state.activeBio));
    $("#heroCopyBioBtn")?.addEventListener("click", () => copyBioText("speaker"));
    $("#printBtn")?.addEventListener("click", () => window.print());

    $("#prevEraBtn")?.addEventListener("click", () => {
      if (state.activeEraIndex > 0) {
        state.activeEraIndex -= 1;
        renderCareerArc();
      }
    });

    $("#nextEraBtn")?.addEventListener("click", () => {
      if (state.activeEraIndex < data.eras.length - 1) {
        state.activeEraIndex += 1;
        renderCareerArc();
      }
    });

    $("#toggleAllErasBtn")?.addEventListener("click", () => {
      state.showAllEras = !state.showAllEras;
      $("#allErasGrid").classList.toggle("hidden", !state.showAllEras);
      $("#toggleAllErasBtn").textContent = state.showAllEras
        ? "Hide Stacked View"
        : "Show All 6 Eras Stacked";
    });
  }

  /* ---------- Bootstrap ---------- */
  initTheme();
  renderHero();
  renderBioStudio();
  renderCareerArc();
  renderAllErasGrid();
  renderMastery();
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
})();
