// ===== konfiguracja =====
const API_BASE = "http://localhost:3001"; // backend
const DEFAULT_IMG = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450">
  <rect width="100%" height="100%" fill="#0b1020"/>
  <text x="50%" y="50%" fill="#b0b1b3" font-family="system-ui" font-size="26" text-anchor="middle">
    Brak zdjęcia
  </text>
</svg>
`);

const state = {
  fish: [],
  filtered: [],
  env: "all",          // all|fresh|salt
  type: "all",         // all|predatory|other
  q: "",
  user: null,          // {id,email,display_name,role} po login
  modalFishId: null,
  catchesPage: 1,
  catchesLimit: 5,
};


function showToast(msg, ms = 2200) {
  const el = document.getElementById("toast");
  if (!el) return;

  el.textContent = msg;
  el.classList.remove("hidden");
  requestAnimationFrame(() => el.classList.add("show"));

  clearTimeout(el._t);
  el._t = setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => el.classList.add("hidden"), 200);
  }, ms);
}


// ===== helpers =====
const $ = (sel) => document.querySelector(sel);

function setStatus(msg, type = "") {
  const el = $("#statusMsg");
  el.className = "status-msg " + (type || "");
  el.textContent = msg || "";
}

async function apiFetch(path, { method = "GET", body, credentials = true } = {}) {
  const res = await fetch(API_BASE + path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: credentials ? "include" : "omit",
  });

  const contentType = res.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await res.json() : null;

  if (!res.ok) {
    const msg = payload?.error?.message || `HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.payload = payload;
    throw err;
  }
  return payload;
}

function envLabel(env) {
  if (env === "fresh") return { text: "Wody słodkie", cls: "fish-tag-env-slodkie" };
  if (env === "salt") return { text: "Wody słone", cls: "fish-tag-env-slonowodne" };
  return { text: "Inne", cls: "badge" };
}

function typeLabel(type) {
  if (type === "predatory") return { text: "Drapieżne", cls: "fish-tag-type-drapiezne" };
  return { text: "Inne", cls: "fish-tag-type-inne" };
}

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("pl-PL");
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[c]));
}

// ===== render: fish cards =====
function renderFishGrid() {
  const grid = $("#fishGrid");
  grid.innerHTML = "";

  if (state.filtered.length === 0) {
    grid.innerHTML = `<div class="muted" style="padding:16px;">Brak wyników.</div>`;
    return;
  }

  const html = state.filtered.map((f) => {
    const img = f.image_url || DEFAULT_IMG;
    const env = envLabel(f.environment);
    const typ = typeLabel(f.type);

    return `
      <article class="fish-card" data-fish-id="${f.id}">
        <div class="fish-image-wrap">
          <img src="${img}" alt="${escapeHtml(f.common_name)}" class="fish-image" />
        </div>
        <h2 class="fish-name">${escapeHtml(f.common_name)}</h2>
        <p class="fish-latin"><em>${escapeHtml(f.latin_name || "")}</em></p>
        <div class="fish-tags">
          <span class="${env.cls}">${env.text}</span>
          <span class="${typ.cls}">${typ.text}</span>
        </div>
        <button class="more-info-button" data-open="${f.id}">Zobacz szczegóły</button>
      </article>
    `;
  }).join("");

  grid.innerHTML = html;

  // click: modal
  grid.querySelectorAll("[data-open]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const id = Number(btn.getAttribute("data-open"));
      openFishModal(id);
    });
  });
}

// ===== filtrowanie =====
function applyFilters() {
  const q = state.q.trim().toLowerCase();

  state.filtered = state.fish.filter((f) => {
    const okQ =
      !q ||
      (f.common_name || "").toLowerCase().includes(q) ||
      (f.latin_name || "").toLowerCase().includes(q);

    const okEnv = state.env === "all" || f.environment === state.env;
    const okType = state.type === "all" || f.type === state.type;

    return okQ && okEnv && okType;
  });

  renderFishGrid();
}

// ===== modal: open / close =====
function openBackdrop(id) {
  const b = $(id);
  b.classList.remove("hidden");
}
function closeBackdrop(id) {
  const b = $(id);
  b.classList.add("hidden");
}

async function openFishModal(fishId) {
  state.modalFishId = fishId;
  state.catchesPage = 1;

  openBackdrop("#fishModalBackdrop");
  setStatus("");

  // basic UI reset
  $("#modalTitle").textContent = "Ładowanie…";
  $("#modalSubtitle").textContent = "";
  $("#modalDescription").textContent = "—";
  $("#modalOccurrence").textContent = "—";
  $("#modalCuriosities").textContent = "—";
  $("#modalMaxLen").textContent = "—";
  $("#modalMaxW").textContent = "—";
  $("#modalTags").innerHTML = "";
  $("#catchesList").innerHTML = `<div class="muted">Ładowanie połowów…</div>`;
  $("#catchesPageLabel").textContent = `str. ${state.catchesPage}`;

  // load fish details + catches
  try {
    const fish = await apiFetch(`/api/fish/${fishId}`);
    fillFishDetails(fish.data);

    await loadCatches();
    updateCatchFormState();
  } catch (e) {
    setStatus(e.message, "error");
    $("#catchesList").innerHTML = `<div class="muted">Nie udało się pobrać danych.</div>`;
  }
}

function fillFishDetails(f) {
  $("#modalTitle").textContent = f.common_name || "Ryba";
  $("#modalSubtitle").textContent = f.latin_name ? `(${f.latin_name})` : "";
  $("#modalImage").src = f.image_url || DEFAULT_IMG;
  $("#modalImage").alt = f.common_name || "Ryba";

  const env = envLabel(f.environment);
  const typ = typeLabel(f.type);
  $("#modalTags").innerHTML = `
    <span class="${env.cls}">${env.text}</span>
    <span class="${typ.cls}">${typ.text}</span>
  `;

  $("#modalDescription").textContent = f.description || "—";
  $("#modalOccurrence").textContent = f.occurrence || "—";
  $("#modalCuriosities").textContent = f.curiosities || "—";
  $("#modalMaxLen").textContent = f.max_length_cm ? `${f.max_length_cm} cm` : "—";
  $("#modalMaxW").textContent = f.max_weight_kg ? `${f.max_weight_kg} kg` : "—";
}

async function loadCatches() {
  const fishId = state.modalFishId;
  const page = state.catchesPage;
  const limit = state.catchesLimit;

  $("#catchesList").innerHTML = `<div class="muted">Ładowanie…</div>`;
  $("#catchesPageLabel").textContent = `str. ${page}`;

  const payload = await apiFetch(`/api/fish/${fishId}/catches?page=${page}&limit=${limit}`);
  const rows = payload.data || [];

  if (rows.length === 0) {
    $("#catchesList").innerHTML = `<div class="muted">Brak połowów dla tej ryby.</div>`;
    return;
  }

  $("#catchesList").innerHTML = rows.map((c) => `
    <div class="list-item" data-catch-id="${c.id}">
      <div class="list-item-head">
        <div>
          <strong>${escapeHtml(c.author || "Użytkownik")}</strong>
          <span class="badge">${formatDate(c.catch_date)}</span>
        </div>
        <div class="muted">
          ${c.length_cm ? `${c.length_cm} cm` : "—"} · ${c.weight_kg ? `${c.weight_kg} kg` : "—"}
        </div>
      </div>
      <div class="muted">Miejsce: ${escapeHtml(c.place || "—")}</div>

      <div style="margin-top:10px;">
        <button class="mini-btn" data-toggle-comments="${c.id}">Komentarze</button>
      </div>

      <div class="comments hidden" id="comments-${c.id}" style="margin-top:10px;">
        <div class="muted">Ładowanie komentarzy…</div>
      </div>
    </div>
  `).join("");

  // komentarze: toggle + load
  $("#catchesList").querySelectorAll("[data-toggle-comments]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const catchId = Number(btn.getAttribute("data-toggle-comments"));
      const box = $(`#comments-${catchId}`);
      const hidden = box.classList.contains("hidden");

      if (!hidden) {
        box.classList.add("hidden");
        return;
      }

      box.classList.remove("hidden");
      await loadCommentsInto(catchId, box);
    });
  });
}

async function loadCommentsInto(catchId, container) {
  try {
    const payload = await apiFetch(`/api/catches/${catchId}/comments?page=1&limit=10`, { credentials: false });
    const rows = payload.data || [];

    const listHtml = rows.length
      ? rows.map((cm) => `
          <div class="list-item" style="padding:10px; margin-top:8px;">
            <div class="list-item-head">
              <strong>${escapeHtml(cm.author || "Użytkownik")}</strong>
              <span class="badge">${formatDate(cm.created_at)}</span>
            </div>
            <div>${escapeHtml(cm.body)}</div>
          </div>
        `).join("")
      : `<div class="muted">Brak komentarzy.</div>`;

    const formHtml = state.user
      ? `
        <form class="form" data-comment-form="${catchId}" style="margin-top:10px;">
          <label>Dodaj komentarz
            <input name="body" minlength="2" placeholder="Napisz komentarz…" required />
          </label>
          <button class="primary-btn" type="submit">Dodaj</button>
        </form>
      `
      : `<div class="muted" style="margin-top:10px;">Zaloguj się, aby dodać komentarz.</div>`;

    container.innerHTML = listHtml + formHtml;

    // obsługa dodania komentarza
    const form = container.querySelector(`[data-comment-form="${catchId}"]`);
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const body = form.body.value;

        try {
          await apiFetch(`/api/catches/${catchId}/comments`, {
            method: "POST",
            body: { body },
            credentials: true,
          });
          await loadCommentsInto(catchId, container);
        } catch (err) {
          setStatus(err.message, "error");
        }
      });
    }
  } catch (err) {
    container.innerHTML = `<div class="muted">Nie udało się pobrać komentarzy: ${escapeHtml(err.message)}</div>`;
  }
}

// ===== auth ui =====
function updateAuthUI() {
  const btn = $("#authBtn");
  const adminBtn = $("#adminBtn");

  if (!btn) return;

  if (state.user) {
    btn.textContent = `Wyloguj (${state.user.display_name || state.user.email})`;
  } else {
    btn.textContent = "Zaloguj";
  }

  if (adminBtn) {
    const isAdmin = !!state.user && state.user.role === "admin";
    adminBtn.classList.toggle("hidden", !isAdmin);
  }
}

function openAdmin() {
  $("#adminMsg").textContent = "";
  openBackdrop("#adminModalBackdrop");
  renderAdminFishList();
}

function closeAdmin() {
  closeBackdrop("#adminModalBackdrop");
}

function setAdminMsg(msg) {
  $("#adminMsg").textContent = msg || "";
}

function resetAdminForm() {
  const form = $("#adminFishForm");
  if (!form) {
    console.error("Brak #adminFishForm w HTML — nie dodałeś modala admina albo masz inne ID.");
    return;
  }
  form.reset();
  form.id.value = "";
  $("#adminDeleteBtn")?.classList.add("hidden");
  setAdminMsg("Tryb: dodawanie nowej ryby.");
}


function fillAdminFormFromFish(f) {
  const form = $("#adminFishForm");
  form.id.value = f.id;
  form.common_name.value = f.common_name || "";
  form.latin_name.value = f.latin_name || "";
  form.environment.value = f.environment || "";
  form.type.value = f.type || "";
  form.max_length_cm.value = f.max_length_cm ?? "";
  form.max_weight_kg.value = f.max_weight_kg ?? "";
  form.description.value = f.description || "";
  form.occurrence.value = f.occurrence || "";
  form.curiosities.value = f.curiosities || "";
  form.image_url.value = f.image_url || "";

  $("#adminDeleteBtn").classList.remove("hidden");
  setAdminMsg(`Tryb: edycja ryby ID=${f.id}`);
}

async function renderAdminFishList() {
  const box = $("#adminFishList");
  box.innerHTML = `<div class="muted">Ładowanie…</div>`;

  try {
    const payload = await apiFetch("/api/fish", { credentials: false });
    const rows = payload.data || [];

    box.innerHTML = rows.map(r => `
      <div class="admin-row">
        <div>
          <strong>${escapeHtml(r.common_name)}</strong>
          <div class="muted" style="font-size:12px;">ID: ${r.id}</div>
        </div>
        <button class="mini-btn" type="button" data-edit-fish="${r.id}">Edytuj</button>
      </div>
    `).join("");

    box.querySelectorAll("[data-edit-fish]").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = Number(btn.getAttribute("data-edit-fish"));
        const one = await apiFetch(`/api/fish/${id}`, { credentials: false });
        fillAdminFormFromFish(one.data);
      });
    });

  } catch (e) {
    box.innerHTML = `<div class="muted">Błąd: ${escapeHtml(e.message)}</div>`;
  }
}

function readAdminFormBody() {
  const f = $("#adminFishForm");
  return {
    common_name: f.common_name.value.trim(),
    latin_name: f.latin_name.value.trim() || null,
    environment: f.environment.value || null,
    type: f.type.value || null,
    max_length_cm: f.max_length_cm.value ? Number(f.max_length_cm.value) : null,
    max_weight_kg: f.max_weight_kg.value ? Number(f.max_weight_kg.value) : null,
    description: f.description.value.trim() || null,
    occurrence: f.occurrence.value.trim() || null,
    curiosities: f.curiosities.value.trim() || null,
    image_url: f.image_url.value.trim() || null,
  };
}



function updateCatchFormState() {
  const hint = $("#catchFormHint");
  const form = $("#addCatchForm");

  if (!state.user) {
    hint.textContent = "Musisz być zalogowany, aby dodać połów.";
    form.querySelectorAll("input, button").forEach((x) => (x.disabled = true));
  } else {
    hint.textContent = "";
    form.querySelectorAll("input, button").forEach((x) => (x.disabled = false));
  }
}

async function login(email, password) {
  const payload = await apiFetch("/api/auth/login", {
    method: "POST",
    body: { email, password },
    credentials: true,
  });
  state.user = payload.user;
  updateAuthUI();
  updateCatchFormState(); 
  showToast("Zalogowano"); 
  setStatus("");
  console.log("LOGIN OK - zamykam model");
  closeBackdrop("#loginModalBackdrop");
}

async function logout() {
  // jeśli masz endpoint /api/auth/logout — super. Jak nie, to i tak czyścimy stan po stronie frontu.
  try {
    await apiFetch("/api/auth/logout", { method: "POST", credentials: true });
  } catch {}
  state.user = null;
  updateAuthUI();
  updateCatchFormState();
  showToast("Wylogowano");
  setStatus("");
}

// ===== init events =====
document.addEventListener("DOMContentLoaded", async () => {
    // spróbuj odczytać sesję z cookie (żeby wiedzieć czy jesteś zalogowany/admin po odświeżeniu)
  try {
    const me = await apiFetch("/api/auth/me", { credentials: true });
    state.user = me.user;
  } catch {}
  // UI: close modals
  $("#modalCloseBtn").addEventListener("click", () => closeBackdrop("#fishModalBackdrop"));
  $("#fishModalBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "fishModalBackdrop") closeBackdrop("#fishModalBackdrop");
  });

  $("#loginCloseBtn").addEventListener("click", () => closeBackdrop("#loginModalBackdrop"));
  $("#loginModalBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "loginModalBackdrop") closeBackdrop("#loginModalBackdrop");
  });

  // auth button
  $("#authBtn").addEventListener("click", async () => {
    if (!state.user) {
      $("#loginMsg").textContent = "";
      openBackdrop("#loginModalBackdrop");
      return;
    }
    await logout();
  });

  // login form
  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const email = fd.get("email");
    const password = fd.get("password");

    try {
      await login(email, password);
      closeBackdrop("#loginModalBackdrop");
      updateCatchFormState();
    } catch (err) {
      $("#loginMsg").textContent = err.message;
      setStatus(err.message, "error");
    }
  });
  
  // admin modal
  $("#adminBtn")?.addEventListener("click", () => {
    if (state.user?.role !== "admin") return;
    resetAdminForm();
    openAdmin();
  });

  $("#adminCloseBtn")?.addEventListener("click", closeAdmin);
  $("#adminModalBackdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "adminModalBackdrop") closeAdmin();
  });

  $("#adminNewBtn")?.addEventListener("click", () => resetAdminForm());

  // submit: create or update
  $("#adminFishForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (state.user?.role !== "admin") return;

    const form = e.target;
    const id = form.id.value ? Number(form.id.value) : null;
    const body = readAdminFormBody();

    try {
      if (!body.common_name) {
        setAdminMsg("Nazwa wspólna jest wymagana.");
        return;
      }

      if (!id) {
        await apiFetch("/api/admin/fish", { method: "POST", body, credentials: true });
        setAdminMsg("✅ Dodano rybę.");
        form.reset();
      } else {
        await apiFetch(`/api/admin/fish/${id}`, { method: "PATCH", body, credentials: true });
        setAdminMsg("✅ Zapisano zmiany.");
      }

      // odśwież listę i katalog na stronie
      await renderAdminFishList();
      const payload = await apiFetch("/api/fish", { credentials: false });
      state.fish = payload.data || [];
      applyFilters();
    } catch (err) {
      setAdminMsg("❌ " + err.message);
    }
  });

  // delete
  $("#adminDeleteBtn")?.addEventListener("click", async () => {
    if (state.user?.role !== "admin") return;

    const id = Number($("#adminFishForm").id.value);
    if (!id) return;

    if (!confirm(`Na pewno usunąć rybę ID=${id}?`)) return;

    try {
      await apiFetch(`/api/admin/fish/${id}`, { method: "DELETE", credentials: true });
      setAdminMsg("🗑️ Usunięto rybę.");
      resetAdminForm();

      await renderAdminFishList();
      const payload = await apiFetch("/api/fish", { credentials: false });
      state.fish = payload.data || [];
      applyFilters();
    } catch (err) {
      setAdminMsg("❌ " + err.message);
    }
  });


  // search
  $("#searchBtn").addEventListener("click", () => {
    state.q = $("#searchInput").value;
    applyFilters();
  });
  $("#searchInput").addEventListener("input", () => {
    state.q = $("#searchInput").value;
    applyFilters();
  });

  // filters
  $("#envFilters").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-env]");
    if (!btn) return;
    $("#envFilters").querySelectorAll(".filter-button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.env = btn.dataset.env;
    applyFilters();
  });

  $("#typeFilters").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-type]");
    if (!btn) return;
    $("#typeFilters").querySelectorAll(".filter-button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.type = btn.dataset.type;
    applyFilters();
  });

  // catches pager
  $("#catchesPrevBtn").addEventListener("click", async () => {
    if (state.catchesPage <= 1) return;
    state.catchesPage -= 1;
    await loadCatches();
  });
  $("#catchesNextBtn").addEventListener("click", async () => {
    state.catchesPage += 1;
    await loadCatches();
  });

  // add catch form
  $("#addCatchForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!state.user) return;

    const fd = new FormData(e.target);
    const body = {
      length_cm: Number(fd.get("length_cm")),
      weight_kg: fd.get("weight_kg") ? Number(fd.get("weight_kg")) : null,
      place: String(fd.get("place")),
      catch_date: String(fd.get("catch_date")),
    };

    try {
      await apiFetch(`/api/fish/${state.modalFishId}/catches`, {
        method: "POST",
        body,
        credentials: true,
      });
      e.target.reset();
      setStatus("Dodano połów.", "ok");
      state.catchesPage = 1;
      await loadCatches();
    } catch (err) {
      setStatus(err.message, "error");
    }
  });

  // initial load
  try {
    setStatus("Ładowanie ryb…");
    const payload = await apiFetch("/api/fish", { credentials: false });
    state.fish = payload.data || [];
    state.filtered = [...state.fish];
    renderFishGrid();
    setStatus("");
  } catch (err) {
    setStatus("Błąd pobierania ryb: " + err.message, "error");
  }

  updateAuthUI();
});

// aktywny link w navbarze na podstawie sekcji w widoku
(() => {
  const links = [...document.querySelectorAll(".nav-right a[href^='#']")];
  const sections = links
    .map(a => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if (!links.length || !sections.length) return;

  const setActive = (id) => {
    links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === `#${id}`));
  };

  const io = new IntersectionObserver((entries) => {
    // bierzemy tę sekcję, która jest najbardziej "na wierzchu"
    const visible = entries
      .filter(e => e.isIntersecting)
      .sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (visible?.target?.id) setActive(visible.target.id);
  }, { root: null, threshold: [0.2, 0.35, 0.5, 0.65] });

  sections.forEach(s => io.observe(s));

  // start: jeśli ktoś wejdzie od razu na #contact itp.
  const hash = location.hash?.slice(1);
  if (hash) setActive(hash);
})();
