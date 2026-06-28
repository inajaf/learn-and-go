const curriculum = window.courseCurriculum;
const storageKey = "senior-go-course-v2";
const state = loadState();
let activeId = state.activeId || curriculum.modules[0].id;
let activeTab = state.activeTab || "read";
let filterTrack = "All";
let query = "";

const icons = {
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m16.5 16.5 4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  target: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};

const app = document.querySelector("#app");
const toast = document.querySelector("#toast");

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || { completed: {}, checks: {}, notes: {} };
  } catch {
    return { completed: {}, checks: {}, notes: {} };
  }
}

function saveState() {
  state.activeId = activeId;
  state.activeTab = activeTab;
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function activeModule() {
  return curriculum.modules.find((module) => module.id === activeId) || curriculum.modules[0];
}

function completionCount() {
  return curriculum.modules.filter((module) => state.completed[module.id]).length;
}

function filteredModules() {
  const needle = query.trim().toLowerCase();
  return curriculum.modules.filter((module) => {
    const inTrack = filterTrack === "All" || module.track === filterTrack;
    const haystack = `${module.title} ${module.phase} ${module.track} ${module.level} ${module.outcome} ${module.topics.join(" ")}`.toLowerCase();
    return inTrack && haystack.includes(needle);
  });
}

function render() {
  const module = activeModule();
  const complete = completionCount();
  const percent = Math.round((complete / curriculum.modules.length) * 100);

  app.innerHTML = `
    <a class="skip-link" href="#lesson-title">Skip to lesson</a>
    <header class="topbar">
      <button class="icon-button mobile-menu" type="button" aria-label="Open curriculum" aria-controls="sidebar" aria-expanded="false">${icons.menu}</button>
      <a class="brand" href="#${module.id}" aria-label="Middle to Staff Production Go home">
        <span class="brand-mark">Go</span>
        <span><strong>${curriculum.title}</strong><small>${curriculum.subtitle}</small></span>
      </a>
      <div class="topbar-actions">
        <button class="quiet-button" id="focus-mode" type="button">Focus</button>
        <button class="quiet-button" id="reset-progress" type="button">Reset</button>
      </div>
    </header>

    <main>
      <section class="hero" aria-labelledby="course-title">
        <div class="hero-copy reveal">
          <span class="eyebrow">Production Go course</span>
          <h1 id="course-title">Become useful in production, not just familiar with syntax.</h1>
          <p>${curriculum.promise}</p>
          <div class="hero-actions">
            <button class="primary-button" id="continue-button" type="button">${icons.arrowRight}<span>Continue module</span></button>
            <button class="secondary-button" id="mark-current" type="button">${icons.check}<span>${state.completed[module.id] ? "Completed" : "Mark complete"}</span></button>
          </div>
          <div class="phase-roadmap" aria-label="Course phases">
            ${renderPhaseRoadmap()}
          </div>
        </div>
        <div class="hero-panel reveal" aria-label="Animated production Go system map">
          <div class="system-stage" aria-hidden="true">
            <div class="mesh-lines">
              <span class="line line-a"></span>
              <span class="line line-b"></span>
              <span class="line line-c"></span>
              <span class="packet packet-a"></span>
              <span class="packet packet-b"></span>
              <span class="packet packet-c"></span>
            </div>
            <div class="system-node node-http">
              <span>HTTP</span>
              <strong>ServeMux</strong>
            </div>
            <div class="system-node node-service">
              <span>Service</span>
              <strong>Context</strong>
            </div>
            <div class="system-node node-db">
              <span>Postgres</span>
              <strong>pgx/sqlc</strong>
            </div>
            <div class="system-node node-events">
              <span>Events</span>
              <strong>Outbox</strong>
            </div>
            <div class="system-node node-otel">
              <span>OTel</span>
              <strong>Trace</strong>
            </div>
            <div class="code-window">
              <div class="window-dots"><span></span><span></span><span></span></div>
              <pre><code>${highlightCode("func CreateOrder(ctx context.Context, req Request) error {\n    ctx, span := tracer.Start(ctx, \"order.create\")\n    defer span.End()\n\n    return tx.Run(ctx, func(ctx context.Context) error {\n        return orders.SaveWithOutbox(ctx, req)\n    })\n}")}</code></pre>
            </div>
            <div class="signal-panel">
              <span>p95 latency</span>
              <strong>142ms</strong>
              <i></i>
            </div>
          </div>
          <div class="stats-grid" aria-label="Course statistics">
            <div><strong>${curriculum.modules.length}</strong><span>modules</span></div>
            <div><strong>${curriculum.phases.length}</strong><span>phases</span></div>
            <div><strong>${percent}%</strong><span>complete</span></div>
          </div>
        </div>
      </section>

      <section class="course-shell" aria-label="Course workspace">
        <aside class="sidebar" id="sidebar" tabindex="-1">
          <div class="sidebar-head">
            <div>
              <span class="panel-label">Roadmap</span>
              <strong>${complete} / ${curriculum.modules.length} complete</strong>
            </div>
            <button class="icon-button close-menu" type="button" aria-label="Close curriculum">${icons.close}</button>
          </div>
          <div class="meter" aria-hidden="true"><span style="width: ${percent}%"></span></div>
          <label class="search-box">
            ${icons.search}
            <span class="sr-only">Search modules</span>
            <input id="module-search" type="search" value="${escapeAttr(query)}" placeholder="Search skills, tools, topics">
          </label>
          <div class="track-filter" aria-label="Filter by track">
            ${["All", ...curriculum.tracks].map((track) => `
              <button type="button" class="track-pill" data-track="${escapeAttr(track)}" aria-pressed="${track === filterTrack}">${track}</button>
            `).join("")}
          </div>
          <nav class="module-list" aria-label="Modules">
            ${renderModuleList()}
          </nav>
        </aside>

        <article class="lesson" id="lesson">
          ${renderLesson(module)}
        </article>
      </section>
    </main>
  `;

  wireEvents();
  observeReveals();
  saveState();
}

function renderModuleList() {
  return filteredModules().map((module, index) => {
    const selected = module.id === activeId;
    const complete = Boolean(state.completed[module.id]);
    return `
      <button class="module-button" type="button" data-module="${module.id}" aria-current="${selected ? "page" : "false"}">
        <span class="module-index">${String(index + 1).padStart(2, "0")}</span>
        <span class="module-copy">
          <strong>${module.title}</strong>
          <span>${module.phase} / ${module.track}</span>
        </span>
        <span class="module-state" aria-label="${complete ? "Complete" : "Not complete"}">${complete ? icons.check : ""}</span>
      </button>
    `;
  }).join("") || '<p class="empty-state">No modules match the current filter.</p>';
}

function renderLesson(module) {
  return `
    <header class="lesson-head reveal">
      <div>
        <span class="eyebrow">${module.phase} / ${module.track} / ${module.level} / ${module.duration}</span>
        <h2 id="lesson-title" tabindex="-1">${module.title}</h2>
        <p>${module.outcome}</p>
      </div>
      <div class="lesson-status">
        <button class="complete-button" id="lesson-complete" type="button" aria-pressed="${Boolean(state.completed[module.id])}">
          ${icons.check}<span>${state.completed[module.id] ? "Completed" : "Mark complete"}</span>
        </button>
      </div>
    </header>

    <section class="topic-strip reveal" aria-label="Module topics">
      ${module.topics.map((signal) => `<span>${signal}</span>`).join("")}
    </section>

    <div class="tabs reveal" role="tablist" aria-label="Lesson sections">
      ${[
        ["read", "Path"],
        ["examples", "Examples"],
        ["lab", "Practice"],
        ["tricky", "Tricky Parts"],
        ["proof", "Proof"],
        ["notes", "Notes"]
      ].map(([id, label]) => `
        <button
          id="tab-${id}"
          type="button"
          role="tab"
          data-tab="${id}"
          aria-selected="${activeTab === id}"
          aria-controls="panel-${id}"
          tabindex="${activeTab === id ? "0" : "-1"}"
        >${label}</button>
      `).join("")}
    </div>

    <section class="tab-panel reveal" id="panel-${activeTab}" role="tabpanel" aria-labelledby="tab-${activeTab}">
      ${renderPanel(module)}
    </section>
  `;
}

function renderPhaseRoadmap() {
  return curriculum.phases.map((phase, index) => `
    <section>
      <span>${String(index + 1).padStart(2, "0")}</span>
      <strong>${phase.name}</strong>
      <p>${phase.intent}</p>
    </section>
  `).join("");
}

function renderPanel(module) {
  if (activeTab === "read") {
    return `
      <div class="reader-grid">
        <section class="content-block">
          <h3>Why this module exists</h3>
          <p>${inlineCode(module.context)}</p>
        </section>
        <section class="content-block">
          <h3>Learning path</h3>
          <ol class="flow-list">
            ${module.path.map((item) => `<li>${inlineCode(item)}</li>`).join("")}
          </ol>
        </section>
        <section class="content-block wide-block">
          <h3>What to understand</h3>
          ${module.read.map((item) => `<p>${inlineCode(item)}</p>`).join("")}
        </section>
        <section class="content-block">
          <h3>How to work</h3>
          <ol class="flow-list">
            <li>Read the idea on this page.</li>
            <li>Compare the simple and production examples.</li>
            <li>Apply the practice task in code.</li>
            <li>Use the proof checklist before moving on.</li>
          </ol>
        </section>
        <section class="content-block">
          <h3>Practice files</h3>
          <ul class="link-list">
            ${renderPracticeFiles(module)}
          </ul>
        </section>
      </div>
    `;
  }

  if (activeTab === "examples") {
    return `
      <div class="example-grid">
        ${renderCodeCard(module.simple.title, module.simple.code)}
        ${renderCodeCard(module.production.title, module.production.code)}
      </div>
    `;
  }

  if (activeTab === "lab") {
    return `
      <section class="content-block lab-block">
        <h3>Production practice</h3>
        <p>${module.lab}</p>
        <div class="command-row">
          <code>go test ./... && go test -race ./...</code>
          <button class="copy-button" type="button" data-copy="go test ./... && go test -race ./...">${icons.copy}<span>Copy</span></button>
        </div>
      </section>
      <section class="checklist">
        <h3>Before moving on</h3>
        ${module.checks.map((label, index) => renderCheck(module.id, index, label)).join("")}
      </section>
    `;
  }

  if (activeTab === "tricky") {
    return `
      <div class="reader-grid">
        <section class="content-block wide-block">
          <h3>Tricky parts</h3>
          <ul class="trap-list">
            ${module.tricky.map((item) => `<li>${inlineCode(item)}</li>`).join("")}
          </ul>
        </section>
        <section class="content-block">
          <h3>How to practice the hard part</h3>
          <p>Write the smallest reproduction for one tricky point, then make the production example handle it. Keep the reproduction as a test.</p>
        </section>
        <section class="content-block">
          <h3>Senior check</h3>
          <p>Explain the trade-off, the failure mode, and how you would observe this behavior in production.</p>
        </section>
      </div>
    `;
  }

  if (activeTab === "proof") {
    return `
      <div class="proof-grid">
        <section class="content-block">
          <h3>Definition of done</h3>
          <p>For this module, do not stop at reading. Produce one working change, one test, and one written explanation of the trade-off.</p>
        </section>
        <section class="content-block">
          <h3>Interview proof</h3>
          <p>Explain the failure mode, show the command output, and describe how the production version differs from the simple example.</p>
        </section>
        <section class="content-block">
          <h3>ADR prompt</h3>
          <p>Write five sentences: context, decision, rejected alternative, consequence, and how to revisit the decision.</p>
        </section>
      </div>
    `;
  }

  const value = state.notes[module.id] || "";
  return `
    <section class="content-block">
      <h3>Study notes</h3>
      <p>Capture boundary, failure, test, and production difference. Notes are saved locally in this browser.</p>
      <textarea id="notes-area" class="notes-area" aria-label="Notes for ${module.title}">${escapeHtml(value)}</textarea>
    </section>
  `;
}

function renderCodeCard(title, code) {
  return `
    <section class="code-card">
      <div class="code-card-head">
        <h3>${title}</h3>
        <button class="copy-button" type="button" data-copy="${escapeAttr(code)}">${icons.copy}<span>Copy</span></button>
      </div>
      <pre><code>${highlightCode(code)}</code></pre>
    </section>
  `;
}

function renderPracticeFiles(module) {
  if (!module.existing.length) {
    return "<li><span>No separate reading files needed. Use the browser lesson, then apply the lab in the closest module code.</span></li>";
  }

  return module.existing.map((path) => `<li><a href="../${path}">${path}</a></li>`).join("");
}

function renderCheck(moduleId, index, label) {
  const key = `${moduleId}:${index}`;
  return `
    <label class="check-item">
      <input type="checkbox" data-check="${key}" ${state.checks[key] ? "checked" : ""}>
      <span>${label}</span>
    </label>
  `;
}

function wireEvents() {
  document.querySelectorAll("[data-module]").forEach((button) => {
    button.addEventListener("click", () => {
      activeId = button.dataset.module;
      activeTab = "read";
      history.replaceState(null, "", `#${activeId}`);
      render();
      document.querySelector("#lesson-title")?.focus();
    });
  });

  document.querySelectorAll("[data-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      activeTab = button.dataset.tab;
      render();
    });
  });

  document.querySelector(".tabs")?.addEventListener("keydown", (event) => {
    const tabs = [...document.querySelectorAll("[data-tab]")];
    const current = tabs.findIndex((tab) => tab === document.activeElement);
    if (current < 0) return;

    let next = current;
    if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
    if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;
    if (next !== current) {
      event.preventDefault();
      activeTab = tabs[next].dataset.tab;
      render();
      document.querySelector(`#tab-${activeTab}`)?.focus();
    }
  });

  document.querySelectorAll("[data-track]").forEach((button) => {
    button.addEventListener("click", () => {
      filterTrack = button.dataset.track;
      render();
    });
  });

  const search = document.querySelector("#module-search");
  search?.addEventListener("input", debounce((event) => {
    query = event.target.value;
    render();
    document.querySelector("#module-search")?.focus();
  }, 120));

  document.querySelectorAll("#lesson-complete, #mark-current").forEach((button) => {
    button.addEventListener("click", toggleComplete);
  });

  document.querySelector("#continue-button")?.addEventListener("click", () => {
    document.querySelector("#lesson")?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start"
    });
  });

  document.querySelector("#reset-progress")?.addEventListener("click", () => {
    localStorage.removeItem(storageKey);
    state.completed = {};
    state.checks = {};
    state.notes = {};
    showToast("Progress reset.");
    render();
  });

  document.querySelector("#focus-mode")?.addEventListener("click", () => {
    document.body.classList.toggle("focus-mode");
    showToast(document.body.classList.contains("focus-mode") ? "Focus mode on." : "Focus mode off.");
  });

  document.querySelector(".mobile-menu")?.addEventListener("click", (event) => {
    document.body.classList.add("nav-open");
    event.currentTarget.setAttribute("aria-expanded", "true");
    document.querySelector("#sidebar")?.focus();
  });

  document.querySelector(".close-menu")?.addEventListener("click", () => {
    closeMobileNav();
  });

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      await copyText(button.dataset.copy);
      showToast("Copied.");
    });
  });

  document.querySelectorAll("[data-check]").forEach((input) => {
    input.addEventListener("change", () => {
      state.checks[input.dataset.check] = input.checked;
      const module = activeModule();
      const done = module.checks.every((_, index) => state.checks[`${module.id}:${index}`]);
      if (done) state.completed[module.id] = true;
      render();
      showToast(done ? "Module completed." : "Checklist saved.");
    });
  });

  document.querySelector("#notes-area")?.addEventListener("input", (event) => {
    state.notes[activeId] = event.target.value;
    saveState();
  });
}

function toggleComplete() {
  const module = activeModule();
  state.completed[module.id] = !state.completed[module.id];
  showToast(state.completed[module.id] ? `${module.title} completed.` : `${module.title} reopened.`);
  render();
}

async function copyText(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.append(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function observeReveals() {
  if (prefersReducedMotion()) {
    document.querySelectorAll(".reveal").forEach((node) => node.classList.add("is-visible"));
    return;
  }

  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((node) => node.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach((node) => observer.observe(node));
}

function closeMobileNav() {
  document.body.classList.remove("nav-open");
  const menu = document.querySelector(".mobile-menu");
  menu?.setAttribute("aria-expanded", "false");
  menu?.focus();
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function debounce(fn, wait) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), wait);
  };
}

function inlineCode(value) {
  return escapeHtml(value).replace(/`([^`]+)`/g, "<code>$1</code>");
}

function highlightCode(value) {
  const source = String(value);
  const keywords = new Set([
    "package", "import", "func", "type", "struct", "interface", "return", "if", "else", "for", "range",
    "select", "case", "defer", "go", "var", "const", "map", "chan", "BEGIN", "COMMIT", "SELECT", "INSERT",
    "UPDATE", "DELETE", "FROM", "WHERE", "RETURNING", "CREATE", "TABLE", "PRIMARY", "KEY", "NOT", "NULL",
    "DEFAULT", "WITH", "AS", "message", "service", "rpc", "returns", "reserved", "syntax", "RUN", "COPY",
    "USER", "ENTRYPOINT"
  ]);
  const types = new Set([
    "context", "error", "string", "int", "bool", "time", "Order", "Job", "Handler", "Service", "Repo",
    "Cache", "APIError", "OrderResponse", "NotFoundError", "http", "slog", "pgxpool", "pprof", "codes",
    "status", "JSONB", "TEXT", "TIMESTAMPTZ"
  ]);
  let output = "";
  let index = 0;

  const wrap = (className, text) => `<span class="${className}">${escapeHtml(text)}</span>`;

  while (index < source.length) {
    const rest = source.slice(index);
    const char = source[index];

    if (rest.startsWith("//") || rest.startsWith("--") || char === "#") {
      const end = source.indexOf("\n", index);
      const next = end === -1 ? source.length : end;
      output += wrap("tok-comment", source.slice(index, next));
      index = next;
      continue;
    }

    if (char === '"' || char === "'" || char === "`") {
      const quote = char;
      let next = index + 1;
      while (next < source.length) {
        if (source[next] === "\\" && quote !== "`") {
          next += 2;
          continue;
        }
        if (source[next] === quote) {
          next += 1;
          break;
        }
        next += 1;
      }
      output += wrap("tok-string", source.slice(index, next));
      index = next;
      continue;
    }

    if (/[0-9]/.test(char)) {
      const match = rest.match(/^(0x[0-9a-fA-F]+|\d+(?:\.\d+)?)/);
      output += wrap("tok-number", match[0]);
      index += match[0].length;
      continue;
    }

    if (/[A-Za-z_]/.test(char)) {
      const match = rest.match(/^[A-Za-z_][A-Za-z0-9_]*/);
      const word = match[0];
      const after = source.slice(index + word.length).match(/^\s*[:(]/)?.[0] || "";
      if (keywords.has(word)) output += wrap("tok-keyword", word);
      else if (types.has(word)) output += wrap("tok-type", word);
      else if (after.trim() === "(") output += wrap("tok-func", word);
      else if (after.trim() === ":") output += wrap("tok-attr", word);
      else output += escapeHtml(word);
      index += word.length;
      continue;
    }

    output += escapeHtml(char);
    index += 1;
  }

  return output;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("'", "&#39;");
}

function bootFromHash() {
  const id = location.hash.replace("#", "");
  if (curriculum.modules.some((module) => module.id === id)) activeId = id;
}

window.addEventListener("hashchange", () => {
  bootFromHash();
  render();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.body.classList.contains("nav-open")) {
    closeMobileNav();
    return;
  }

  if (event.target.matches("input, textarea")) return;
  const index = curriculum.modules.findIndex((module) => module.id === activeId);
  if (event.altKey && event.key === "ArrowRight" && index < curriculum.modules.length - 1) {
    activeId = curriculum.modules[index + 1].id;
    activeTab = "read";
    render();
  }
  if (event.altKey && event.key === "ArrowLeft" && index > 0) {
    activeId = curriculum.modules[index - 1].id;
    activeTab = "read";
    render();
  }
});

bootFromHash();
render();
