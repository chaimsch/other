/* WashDesk client application */
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

const ICONS = {
  layout: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
  bay: '<svg viewBox="0 0 24 24"><path d="M3 21V8l9-5 9 5v13"/><path d="M9 21v-8h6v8"/></svg>',
  users: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="7" r="3.5"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a3.5 3.5 0 0 1 0 6.74"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>',
  droplet: '<svg viewBox="0 0 24 24"><path d="M12 2.7C12 2.7 5 10 5 15a7 7 0 0 0 14 0c0-5-7-12.3-7-12.3z"/></svg>',
  car: '<svg viewBox="0 0 24 24"><path d="M3 13l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5"/><path d="M3 13h18v5H3z"/><circle cx="7" cy="18" r="1.5"/><circle cx="17" cy="18" r="1.5"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 17V9"/><path d="M12 17V6"/><path d="M16 17v-7"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c.3.6.9 1 1.5 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>',
  logOut: '<svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M18 8A6 6 0 1 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>',
  alert: '<svg viewBox="0 0 24 24"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.2 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.2a2 2 0 0 0-3.4 0z"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  dollar: '<svg viewBox="0 0 24 24"><path d="M12 2v20"/><path d="M17 6.5c0-2-2.2-3.5-5-3.5s-5 1.4-5 3.5 2 3.2 5 3.5 5 1.4 5 3.5-2.2 3.5-5 3.5-5-1.4-5-3.5"/></svg>',
  download: '<svg viewBox="0 0 24 24"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M5 21h14"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 2l1.5 7L21 12l-7.5 3L12 22l-1.5-7L3 12l7.5-3L12 2z"/></svg>',
};

function icon(name) {
  return `<span class="icon" aria-hidden="true">${ICONS[name] || ICONS.spark}</span>`;
}

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "layout" },
  { id: "bays", label: "Bays", icon: "bay" },
  { id: "employees", label: "Employees", icon: "users" },
  { id: "cameras", label: "Cameras", icon: "camera" },
  { id: "supplies", label: "Supplies", icon: "droplet" },
  { id: "washes", label: "Washes", icon: "car" },
  { id: "reports", label: "Reports", icon: "chart" },
];

const WIZARD_STEPS = [
  { id: "welcome", label: "Welcome" },
  { id: "account", label: "Your shop" },
  { id: "bays", label: "Bays" },
  { id: "employees", label: "Employees" },
  { id: "payroll", label: "Payroll" },
  { id: "supplies", label: "Supplies" },
  { id: "packages", label: "Packages" },
  { id: "cameras", label: "Cameras" },
  { id: "done", label: "Ready" },
];

const BAY_TYPES = [
  { value: "automatic", label: "Automatic" },
  { value: "self-serve", label: "Self-serve" },
  { value: "detail", label: "Detail" },
];
const ROLES = ["Washer", "Detailer", "Supervisor", "Team Lead", "Cashier"];
const SIZES = ["small", "medium", "large"];

const state = {
  me: null,
  route: "dashboard",
  data: {},
  wizardStep: 0,
  toast: null,
  supplyTab: "supplies",
  report: { period: "weekly", bay_id: "", employee_id: "", car_size: "", package_id: "" },
  loginError: "",
};

function money(n) {
  const v = Number(n);
  return Number.isFinite(v) ? v.toLocaleString(undefined, { style: "currency", currency: "USD" }) : "$0.00";
}
function initials(name) {
  return (name || "?").split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
}
function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function fmtTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

async function api(path, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  if (opts.json) {
    headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(opts.json);
  }
  const res = await fetch(path, { credentials: "include", ...opts, headers });
  if (res.status === 401 && !path.includes("/auth/login") && !path.includes("/auth/me")) {
    state.me = { authenticated: false };
    render();
    const err = new Error("Please sign in.");
    err.status = 401;
    throw err;
  }
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const detail = data && data.detail;
    const err = new Error(typeof detail === "string" ? detail : (detail ? JSON.stringify(detail) : res.statusText));
    err.status = res.status;
    throw err;
  }
  return data;
}

function toast(msg) {
  state.toast = msg;
  renderToast();
  setTimeout(() => { if (state.toast === msg) { state.toast = null; renderToast(); } }, 2800);
}
function renderToast() {
  let el = $("#toast");
  if (!state.toast) { if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = state.toast;
}

window.addEventListener("hashchange", () => {
  const id = location.hash.replace(/^#\/?/, "") || "dashboard";
  if (NAV.some((n) => n.id === id) || id === "settings") {
    state.route = id;
    render();
    loadRoute().then(() => render());
  }
});

function avatar(person) {
  if (person.photo_url) return `<span class="avatar"><img src="${escapeHtml(person.photo_url)}" alt=""></span>`;
  return `<span class="avatar">${escapeHtml(initials(person.name))}</span>`;
}
function typePill(t) {
  const map = { automatic: "pill-teal", "self-serve": "pill-blue", detail: "pill-amber" };
  return `<span class="pill ${map[t] || ""}">${escapeHtml(t || "")}</span>`;
}
function logo() {
  return `<div class="logo"><span class="logo-mark">${icon("droplet")}</span><span>WashDesk</span></div>`;
}

function renderLogin() {
  return `
  <div class="auth-screen">
    <form class="auth-card" id="loginForm">
      ${logo()}
      <h1>Welcome back</h1>
      <p class="lede">Sign in to run your car wash from one screen — bays, team, cameras, and costs.</p>
      <div class="form-grid">
        <label class="field">Username
          <input name="username" value="owner" autocomplete="username" required>
        </label>
        <label class="field">Password
          <input name="password" type="password" value="wash-demo" autocomplete="current-password" required>
        </label>
      </div>
      ${state.loginError ? `<p class="error-text" style="margin-top:10px">${escapeHtml(state.loginError)}</p>` : ""}
      <button class="btn btn-primary btn-block" style="margin-top:16px" type="submit">Sign in</button>
      <div class="auth-help">First time here? Use username <b>owner</b> and password <b>wash-demo</b>. You can change the password after you sign in.</div>
    </form>
  </div>`;
}


function renderWizard() {
  const rail = WIZARD_STEPS.map((s, i) => `
    <div class="wstep ${i === state.wizardStep ? "active" : ""} ${i < state.wizardStep ? "done" : ""}">
      <span class="n">${i < state.wizardStep ? "✓" : i + 1}</span><span class="lbl">${s.label}</span>
    </div>`).join("");
  return `
  <div class="wizard">
    <aside class="wizard-rail">
      ${logo()}
      <div class="wizard-steps">${rail}</div>
    </aside>
    <div class="wizard-main" id="wizardMain">${wizardBody(WIZARD_STEPS[state.wizardStep].id)}</div>
  </div>`;
}

function wizardBody(id) {
  if (id === "welcome") {
    return `
      <h1>Let’s set up your car wash</h1>
      <p class="lede">In a few short steps you’ll add your bays, team, supplies, and cameras. You can change anything later. Or load a sample shop first to click around.</p>
      <p class="hint" style="margin:-12px 0 20px">You’ll see cost and profit per car, who’s on pace, and a live board for every bay.</p>
      <div class="grid-2">
        <div class="wizard-card">
          <h2>Set up my shop</h2>
          <p class="hint" style="margin:8px 0 16px">Walk through bays, employees, payroll, supplies, packages, and cameras.</p>
          <button class="btn btn-primary" data-act="wiz-next">Start setup</button>
        </div>
        <div class="wizard-card">
          <h2>Load a demo</h2>
          <p class="hint" style="margin:8px 0 16px">See Harbor Shine Car Wash with example data, clearly labeled as a demo.</p>
          <button class="btn" data-act="load-demo">Load demo data</button>
        </div>
      </div>`;
  }
  if (id === "account") {
    const s = state.data.settings || {};
    return `
      <h1>Your shop</h1>
      <p class="lede">This name appears at the top of your dashboard. Keep the default password, or choose one you’ll remember.</p>
      <div class="wizard-card form-grid">
        <label class="field">Shop name
          <input id="w-business" value="${escapeHtml(s.business_name || "My Car Wash")}">
        </label>
        <div class="form-grid cols-2">
          <label class="field">Sign-in username
            <input value="owner" disabled>
          </label>
          <label class="field">Password
            <input id="w-password" type="password" placeholder="Leave blank to keep wash-demo">
            <span class="hint">Default is wash-demo. Leave blank if you don’t want to change it.</span>
          </label>
        </div>
      </div>
      ${wizActions()}`;
  }
  if (id === "bays") {
    const bays = state.data.bays || [];
    const rows = (bays.length ? bays : [{ name: "Automatic 1", type: "automatic", max_time_small: 8, max_time_medium: 10, max_time_large: 12 }]).map((b) => bayEditorRow(b)).join("");
    return `
      <h1>How many bays do you have?</h1>
      <p class="lede">Name each bay and pick its type. Times are the “should be done by” minutes for a small, medium, and large car — we’ll alert you when a wash runs long.</p>
      <div id="w-bays" class="list-stack">${rows}</div>
      <button class="btn" style="margin-top:12px" data-act="add-bay-row">${icon("plus")} Add another bay</button>
      ${wizActions()}`;
  }
  if (id === "employees") {
    const emps = state.data.employees || [];
    const rows = emps.map((e) => empEditorRow(e)).join("") || empEditorRow({ name: "", hourly_rate: 16, role: "Washer" });
    return `
      <h1>Who’s on the team?</h1>
      <p class="lede">Add names, roles, and hourly wages. Photos are optional and can be used later for camera check-in.</p>
      <div id="w-emps" class="list-stack">${rows}</div>
      <button class="btn" style="margin-top:12px" data-act="add-emp-row">${icon("plus")} Add employee</button>
      ${wizActions(true)}`;
  }
  if (id === "payroll") {
    const s = state.data.settings || {};
    return `
      <h1>Payroll costs</h1>
      <p class="lede">On top of hourly wages, most shops add a percent for payroll taxes and benefits. We’ll include that when we calculate labor cost per car.</p>
      <div class="wizard-card form-grid cols-2">
        <label class="field">Payroll tax &amp; overhead
          <input id="w-overhead" type="number" step="0.5" value="${s.payroll_overhead_pct ?? 18}">
          <span class="hint">Percent added on top of wages. 18% is a common starting point.</span>
        </label>
        <label class="field">Typical shift length (hours)
          <input id="w-shift" type="number" step="0.5" value="${s.typical_shift_hours ?? 8}">
        </label>
      </div>
      ${wizActions()}`;
  }
  if (id === "supplies") {
    const items = state.data.supplies && state.data.supplies.length ? state.data.supplies : defaultSupplies();
    return `
      <h1>Cleaning supplies</h1>
      <p class="lede">Enter what a bottle or unit costs, and how much a small, medium, or large car uses. We’ll turn that into a cost per car.</p>
      <div id="w-supplies" class="list-stack">${items.map((s) => supplyEditorRow(s)).join("")}</div>
      <button class="btn" style="margin-top:12px" data-act="add-supply-row">${icon("plus")} Add supply</button>
      ${wizActions(true)}`;
  }
  if (id === "packages") {
    const packs = state.data.packages && state.data.packages.length ? state.data.packages : defaultPackages();
    const supplies = state.data.supplies || [];
    return `
      <h1>Wash packages and prices</h1>
      <p class="lede">What do you sell, and for how much? Tick the supplies each package uses so profit per car is honest.</p>
      <div id="w-packages" class="list-stack">${packs.map((p) => packageEditorRow(p, supplies)).join("")}</div>
      <button class="btn" style="margin-top:12px" data-act="add-pack-row">${icon("plus")} Add package</button>
      ${wizActions()}`;
  }
  if (id === "cameras") {
    const bays = state.data.bays || [];
    const cams = state.data.cameras || [];
    const seed = cams.length ? cams : bays.map((b) => ({ name: b.name + " bay", bay_id: b.id, role: "bay", rtsp_url: "" }));
    return `
      <h1>Link cameras</h1>
      <p class="lede">Add a camera for each bay you want to watch. For Reolink cameras, after setup you will find exact stream addresses on the Cameras page. Paste the address here (it usually starts with rtsp://). Live video from the online app needs the camera to be reachable from the internet, or WashDesk running at the shop.</p>
      <div id="w-cams" class="list-stack">${seed.map((c) => cameraEditorRow(c, bays)).join("")}</div>
      <button class="btn" style="margin-top:12px" data-act="add-cam-row">${icon("plus")} Add camera</button>
      ${wizActions(true)}`;
  }
  return `
    <h1>You’re ready</h1>
    <p class="lede">Your shop is set up. On the dashboard you’ll see today’s cars, cost and profit per car, which bays are busy, and who on the team is on pace.</p>
    <div class="wizard-card">
      <p>You can add or edit anything later from the menu. If you just want to explore, you can also load the Harbor Shine demo at any time from Settings.</p>
    </div>
    <div class="wizard-actions">
      <button class="btn" data-act="wiz-back">Back</button>
      <button class="btn btn-primary" data-act="wiz-finish">Open my dashboard</button>
    </div>`;
}

function wizActions(skippable) {
  return `<div class="wizard-actions">
    <button class="btn" data-act="wiz-back">Back</button>
    ${skippable ? `<button class="btn btn-ghost" data-act="wiz-skip">Skip for now</button>` : ""}
    <button class="btn btn-primary" data-act="wiz-next">Continue</button>
  </div>`;
}

function bayEditorRow(b) {
  const types = BAY_TYPES.map((t) => `<option value="${t.value}" ${b.type === t.value ? "selected" : ""}>${t.label}</option>`).join("");
  return `<div class="row-card bay-edit" data-id="${b.id || ""}">
    <div style="flex:1;width:100%;display:flex;flex-direction:column;gap:14px">
      <div class="form-grid cols-2">
        <label class="field">Bay name <input class="b-name" value="${escapeHtml(b.name || "")}" placeholder="e.g. Automatic 1"></label>
        <label class="field">Type <select class="b-type">${types}</select></label>
      </div>
      <div class="form-grid cols-3">
        <label class="field">Max minutes — small <input class="b-s" type="number" step="0.5" value="${b.max_time_small ?? 10}"></label>
        <label class="field">Medium <input class="b-m" type="number" step="0.5" value="${b.max_time_medium ?? 12}"></label>
        <label class="field">Large <input class="b-l" type="number" step="0.5" value="${b.max_time_large ?? 15}"></label>
      </div>
    </div>
  </div>`;
}
function empEditorRow(e) {
  const roles = ROLES.map((r) => `<option ${e.role === r ? "selected" : ""}>${r}</option>`).join("");
  return `<div class="row-card emp-edit" data-id="${e.id || ""}">
    <div class="form-grid cols-3" style="flex:1;width:100%">
      <label class="field">Name <input class="e-name" value="${escapeHtml(e.name || "")}" placeholder="Full name"></label>
      <label class="field">Role <select class="e-role">${roles}</select></label>
      <label class="field">Hourly wage ($) <input class="e-rate" type="number" step="0.5" value="${e.hourly_rate ?? 16}"></label>
    </div>
  </div>`;
}
function supplyEditorRow(s) {
  return `<div class="row-card supply-edit" data-id="${s.id || ""}">
    <div class="form-grid" style="flex:1;width:100%;grid-template-columns:1.3fr .7fr .8fr .7fr .7fr .7fr">
      <label class="field">Supply <input class="s-name" value="${escapeHtml(s.name || "")}"></label>
      <label class="field">Unit <input class="s-unit" value="${escapeHtml(s.unit || "oz")}"></label>
      <label class="field">Cost / unit ($) <input class="s-cost" type="number" step="0.01" value="${s.cost_per_unit ?? 0}"></label>
      <label class="field">Use / small <input class="s-us" type="number" step="0.1" value="${s.usage_small ?? 0}"></label>
      <label class="field">Medium <input class="s-um" type="number" step="0.1" value="${s.usage_medium ?? 0}"></label>
      <label class="field">Large <input class="s-ul" type="number" step="0.1" value="${s.usage_large ?? 0}"></label>
    </div>
  </div>`;
}
function packageEditorRow(p, supplies) {
  const ids = p.included_supply_ids || [];
  const checks = supplies.map((s) => `<label style="display:flex;gap:6px;align-items:center;font-weight:600;font-size:13px">
    <input type="checkbox" class="p-sup" value="${s.id}" ${ids.includes(s.id) ? "checked" : ""}>${escapeHtml(s.name)}</label>`).join("");
  return `<div class="row-card pack-edit" data-id="${p.id || ""}">
    <div class="form-grid" style="flex:1;width:100%">
      <div class="form-grid cols-2">
        <label class="field">Package name <input class="p-name" value="${escapeHtml(p.name || "")}"></label>
        <label class="field">Price ($) <input class="p-price" type="number" step="0.5" value="${p.price ?? 0}"></label>
      </div>
      <label class="field">What it includes <input class="p-desc" value="${escapeHtml(p.description || "")}"></label>
      <div style="display:flex;flex-wrap:wrap;gap:10px">${checks || "<span class='hint'>Add supplies first, then come back to tick them off.</span>"}</div>
    </div>
  </div>`;
}
function cameraEditorRow(c, bays) {
  const opts = [`<option value="">No bay yet</option>`].concat((bays || []).map((b) => `<option value="${b.id}" ${String(c.bay_id) === String(b.id) ? "selected" : ""}>${escapeHtml(b.name)}</option>`)).join("");
  return `<div class="row-card cam-edit" data-id="${c.id || ""}">
    <div class="form-grid cols-2" style="flex:1;width:100%">
      <label class="field">Camera name <input class="c-name" value="${escapeHtml(c.name || "")}" placeholder="e.g. Automatic 1 entry"></label>
      <label class="field">Bay <select class="c-bay">${opts}</select></label>
      <label class="field">Stream address
        <input class="c-url" value="${escapeHtml(c.rtsp_url || "")}" placeholder="rtsp://192.168.1.20:554/stream">
      </label>
      <label class="field">Watches
        <select class="c-role">
          ${["entry","bay","exit","overview"].map((r) => `<option ${c.role===r?"selected":""}>${r}</option>`).join("")}
        </select>
      </label>
    </div>
  </div>`;
}

function defaultSupplies() {
  return [
    { name: "Wash soap", unit: "oz", cost_per_unit: 0.12, usage_small: 3, usage_medium: 4.5, usage_large: 6 },
    { name: "Wax", unit: "oz", cost_per_unit: 0.28, usage_small: 2, usage_medium: 3, usage_large: 4 },
    { name: "Tire shine", unit: "oz", cost_per_unit: 0.22, usage_small: 1, usage_medium: 1.5, usage_large: 2 },
    { name: "Microfiber towels", unit: "each", cost_per_unit: 0.35, usage_small: 2, usage_medium: 3, usage_large: 4 },
    { name: "Water", unit: "gal", cost_per_unit: 0.08, usage_small: 18, usage_medium: 25, usage_large: 35 },
  ];
}
function defaultPackages() {
  return [
    { name: "Basic", price: 18, description: "Soap, rinse, and dry", included_supply_ids: [] },
    { name: "Deluxe", price: 28, description: "Adds wax and tire shine", included_supply_ids: [] },
    { name: "Full Detail", price: 85, description: "Complete interior and exterior detail", included_supply_ids: [] },
  ];
}

function renderShell(body) {
  const nav = NAV.map((n) => `<a href="#/${n.id}" class="${state.route === n.id ? "active" : ""}">${icon(n.icon)} ${n.label}</a>`).join("");
  const demo = state.me && state.me.demo_mode ? `<div class="demo-banner">
      <span>You’re looking at <strong>example data</strong> for Harbor Shine Car Wash — not a live shop.</span>
      <span style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-sm" data-act="start-fresh">Set up my own shop</button>
      </span>
    </div>` : "";
  const titles = { dashboard: "Dashboard", bays: "Bays", employees: "Employees", cameras: "Cameras", supplies: "Supplies & packages", washes: "Washes", reports: "Reports", settings: "Settings" };
  return `
  <div class="app">
    <aside class="sidebar">
      ${logo()}
      <nav class="nav">${nav}</nav>
      <div class="sidebar-foot">
        <a href="#/settings" class="${state.route === "settings" ? "active" : ""}" style="display:flex;gap:12px;align-items:center;color:inherit;text-decoration:none;padding:10px 12px;border-radius:12px;font-weight:600">${icon("gear")} Settings</a>
        <button class="btn btn-ghost" style="color:#c9d6de;justify-content:flex-start" data-act="logout">${icon("logOut")} Sign out</button>
      </div>
    </aside>
    <div class="main">
      <header class="topbar">
        <h1>${titles[state.route] || "WashDesk"}</h1>
        <div class="topbar-right">
          <span class="pill pill-teal">${escapeHtml(state.me.business_name || "My Car Wash")}</span>
          <a href="#/settings" class="icon-btn topbar-settings" title="Settings">${icon("gear")}</a>
        </div>
      </header>
      <div class="content">${demo}${body}</div>
    </div>
    <nav class="bottom-nav">${NAV.map((n) => `<a href="#/${n.id}" class="${state.route === n.id ? "active" : ""}">${icon(n.icon)}${n.label}</a>`).join("")}</nav>
  </div>`;
}


function renderDashboard() {
  const d = state.data.dashboard;
  if (!d) return `<div class="card">Loading your dashboard…</div>`;
  const k = d.kpis;
  const scope = d.kpi_scope === "today" ? "Today so far" : d.kpi_scope === "week" ? "Last 7 days" : "Across the example days";
  const kpis = `
    <div class="kpi-grid">
      <div class="kpi k-cars"><div class="kpi-icon">${icon("car")}</div>
        <div class="kpi-label">Cars today</div><div class="kpi-value">${k.cars_today}</div>
        <div class="kpi-detail">${k.cars_today === 1 ? "1 car" : k.cars_today + " cars"} · ${money(k.revenue_today)} in finished sales today</div></div>
      <div class="kpi k-time"><div class="kpi-icon" style="--soft:var(--blue-soft);--accent:var(--blue)">${icon("clock")}</div>
        <div class="kpi-label">Avg minutes / car</div><div class="kpi-value">${k.avg_minutes}</div>
        <div class="kpi-detail">${scope}</div></div>
      <div class="kpi k-cost"><div class="kpi-icon" style="--soft:var(--amber-soft);--accent:var(--amber)">${icon("dollar")}</div>
        <div class="kpi-label">Cost / car</div><div class="kpi-value">${money(k.cost_per_car)}</div>
        <div class="kpi-detail">Labor + supplies, with payroll overhead</div></div>
      <div class="kpi k-profit"><div class="kpi-icon" style="--soft:var(--green-soft);--accent:var(--green)">${icon("spark")}</div>
        <div class="kpi-label">Profit / car</div><div class="kpi-value">${money(k.profit_per_car)}</div>
        <div class="kpi-detail">Package price minus variable cost</div></div>
    </div>`;
  const alertItems = d.alerts || [];
  const shownAlerts = alertItems.slice(0, 3);
  const moreAlerts = alertItems.length - shownAlerts.length;
  const alerts = shownAlerts.length ? `<div class="card">
      <div class="section-head"><h2>Needs a look</h2>${moreAlerts > 0 ? `<a href="#/reports" class="hint">+ ${moreAlerts} more in Reports</a>` : ""}</div>
      <div class="alert-list">${shownAlerts.map((a) => `<div class="alert-item ${a.severity === "danger" ? "danger" : ""}">${icon("alert")}<span>${escapeHtml(a.message)}</span></div>`).join("")}</div>
    </div>` : "";
  const bays = `<div class="card">
      <div class="section-head"><h2>Bay status right now</h2>
        <button class="btn btn-sm btn-primary" data-act="open-start-wash">${icon("plus")} Start a wash</button></div>
      <div class="bay-board">${d.bays.map(bayTile).join("")}</div>
    </div>`;
  const charts = `<div class="grid-2">
      <div class="card"><h2>Cost per car: labor vs supplies</h2><div class="chart-box"><canvas id="chartSplit"></canvas></div></div>
      <div class="card"><h2>Cars per hour</h2><p class="hint" style="margin:-8px 0 12px">${d.kpi_scope === "today" ? "Today so far" : "Average per hour, last 7 days"}</p><div class="chart-box"><canvas id="chartHours"></canvas></div></div>
    </div>
    <div class="card">
      <h2>Busiest times</h2>
      <div class="heatmap">${heatmapHtml(d.heatmap)}</div>
    </div>`;
  const board = `<div class="card">
      <h2>Employee standards</h2>
      <p class="hint" style="margin-bottom:12px">Average time on the washes each person worked, compared with typical times for the same kind of bay. Green is on pace, yellow is a little slow, red is off standard. Shop-wide average is ${d.team_avg_min} min.</p>
      ${leaderboardTable(d.leaderboard)}
    </div>`;
  return kpis + alerts + bays + charts + board;
}

function bayTile(b) {
  if (b.status === "free") {
    return `<div class="bay-tile free">
      <div class="section-head"><strong class="bay-name">${escapeHtml(b.name)}</strong>${typePill(b.type)}</div>
      <span class="pill pill-green">Free</span>
      <p class="hint">Ready for the next car.</p>
      <button class="btn btn-sm btn-primary" data-act="open-start-wash" data-bay="${b.id}">Start a wash</button>
    </div>`;
  }
  const cls = b.status === "overtime" ? "overtime" : "busy";
  const pill = b.status === "overtime"
    ? `<span class="pill pill-rose">${Number(b.over_by).toFixed(0)} min over</span>`
    : `<span class="pill pill-blue">In progress</span>`;
  return `<div class="bay-tile ${cls}">
    <div class="section-head"><strong class="bay-name">${escapeHtml(b.name)}</strong>${pill}</div>
    <div class="elapsed">${Number(b.elapsed_min).toFixed(0)} min</div>
    <p>${escapeHtml((b.car_size || "") + " · " + (b.package_name || "Wash"))}<br>
      <span class="hint">${(b.employee_names || []).join(", ") || "No team assigned"} · standard ${b.standard_min} min</span></p>
    <button class="btn btn-sm btn-primary" data-act="finish-wash" data-id="${b.wash_id}">Finish wash</button>
  </div>`;
}

function heatmapHtml(hm) {
  if (!hm) return "";
  const head = `<div class="hm-row"><div class="hm-lab"></div>${hm.hours.map((h) => `<div class="hm-lab">${escapeHtml(h.replace(":00",""))}</div>`).join("")}</div>`;
  const rows = hm.days.map((d) => `<div class="hm-row"><div class="hm-lab">${escapeHtml(d.label)}</div>${d.counts.map((n) => `<div class="hm-cell" data-n="${Math.min(8, n)}" title="${n} cars"></div>`).join("")}</div>`).join("");
  return head + rows;
}

function leaderboardTable(rows) {
  if (!rows || !rows.length) return empty("users", "No washes yet", "As soon as cars go through, you’ll see who is on pace.");
  return `<div class="table-wrap"><table class="data">
    <thead><tr><th>Team member</th><th>Role</th><th class="num">Cars</th><th class="num">Avg min</th><th class="num">Vs team</th><th class="num">Labor / car</th><th>Standard</th></tr></thead>
    <tbody>${rows.map((r) => {
      const label = r.flag === "green" ? "On pace" : r.flag === "yellow" ? "A little slow" : "Off standard";
      const vs = r.vs_avg_min <= 0 ? `${Math.abs(r.vs_avg_min).toFixed(1)} min faster` : `${r.vs_avg_min.toFixed(1)} min slower`;
      return `<tr>
        <td><div class="person">${avatar(r)} ${escapeHtml(r.name)}</div></td>
        <td>${escapeHtml(r.role)}</td>
        <td class="num">${r.cars}</td>
        <td class="num">${r.avg_min}</td>
        <td class="num">${vs}</td>
        <td class="num">${money(r.labor_per_car)}</td>
        <td><span class="pill ${r.flag === "green" ? "pill-green" : r.flag === "yellow" ? "pill-amber" : "pill-rose"}"><span class="flag flag-${r.flag}"></span> ${label}</span></td>
      </tr>`;
    }).join("")}</tbody></table></div>`;
}

function empty(ic, title, detail, action) {
  return `<div class="empty"><div class="illu">${icon(ic)}</div><h3>${title}</h3><p>${detail}</p>${action || ""}</div>`;
}

function renderBays() {
  const rows = state.data.bays || [];
  const btn = `<button class="btn btn-primary" data-act="edit-bay">${icon("plus")} Add a bay</button>`;
  if (!rows.length) return `<div class="card">${empty("bay", "No bays yet", "Add your first bay — automatic, self-serve, or detail.", btn)}</div>`;
  return `<div class="section-head"><p class="hint">These are the lanes in your shop. Times are the standard minutes for each car size.</p>${btn}</div>
    <div class="list-stack">${rows.map((b) => `<div class="row-card">
      <div><strong>${escapeHtml(b.name)}</strong> ${typePill(b.type)}
        <div class="hint">Standards: ${b.max_time_small} / ${b.max_time_medium} / ${b.max_time_large} min (S/M/L)</div></div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-sm" data-act="edit-bay" data-id="${b.id}">${icon("edit")} Edit</button>
        <button class="btn btn-sm" data-act="delete-bay" data-id="${b.id}">${icon("trash")} Delete</button>
      </div></div>`).join("")}</div>`;
}

function renderEmployees() {
  const rows = state.data.employees || [];
  const btn = `<button class="btn btn-primary" data-act="edit-emp">${icon("plus")} Add employee</button>`;
  if (!rows.length) return `<div class="card">${empty("users", "No employees yet", "Add your first team member with a name, role, and hourly wage.", btn)}</div>`;
  return `<div class="section-head"><p class="hint">Wages plus your payroll overhead go into labor cost per car.</p>${btn}</div>
    <div class="list-stack">${rows.map((e) => `<div class="row-card">
      <div class="person">${avatar(e)} <div><strong>${escapeHtml(e.name)}</strong><div class="hint">${escapeHtml(e.role)} · ${money(e.hourly_rate)}/hr</div></div></div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-sm" data-act="edit-emp" data-id="${e.id}">${icon("edit")} Edit</button>
        <button class="btn btn-sm" data-act="delete-emp" data-id="${e.id}">${icon("trash")} Delete</button>
      </div></div>`).join("")}</div>`;
}

function renderCameraGuides() {
  return `
    <details class="guide-fold" open>
      <summary>How to connect a Reolink camera</summary>
      <div class="guide-body">
        <div class="callout warn">This online WashDesk app runs on the internet. It cannot see a camera that only lives on your shop Wi-Fi (addresses like 192.168...). You can still save the stream address here, and you can count cars by uploading a snapshot. For live counting, either run WashDesk on a computer at the wash, or carefully publish the camera (port forwarding) so it has a public address.</div>
        <h3>1. Turn on the camera's stream (RTSP)</h3>
        <p>On your phone, open the <strong>Reolink</strong> app, sign in, and open the camera (or the NVR / Home Hub).</p>
        <ol>
          <li>Tap the gear (settings) for that device.</li>
          <li>Go to <strong>More Features &rarr; Advanced Network Settings &rarr; Server Settings</strong>.</li>
          <li>Turn <strong>RTSP</strong> on. Leave the port at <strong>554</strong> unless you already changed it. If you changed it, write the new number down &mdash; you'll need it in the address.</li>
          <li>Some models also let you turn on <strong>HTTP</strong> (usually port 80). That's useful later for a still photo.</li>
        </ol>
        <p>On a computer: in the Reolink Client, or in a web browser at the camera's address, go to <strong>Network &rarr; Advanced &rarr; Server Settings</strong> (or <strong>Port Settings</strong> on an NVR) and enable RTSP the same way.</p>
        <p class="hint">Battery-powered Reolink cameras often cannot leave RTSP on, and when they can, the stream may sleep after a few minutes. Plug-in cameras work more reliably.</p>
        <h3>2. Find the camera's IP address</h3>
        <ol>
          <li>In the Reolink app, open the device settings and look for <strong>Network Information</strong> or <strong>IP address</strong>.</li>
          <li>Or open the Reolink Client on a computer on the same Wi-Fi &mdash; it lists each camera and its IP, like <strong>192.168.1.25</strong>.</li>
          <li>For cameras plugged into a <strong>Reolink NVR or Home Hub</strong>, use the <strong>NVR's / Hub's IP</strong>, not each camera's IP, and use the channel number below.</li>
        </ol>
        <h3>3. Build the stream address</h3>
        <p>Use the camera (or NVR) login. Reolink recommends a password <strong>without special characters</strong> in this address. If you changed the RTSP port from 554, put <code>:PORT</code> after the IP.</p>
        <p><strong>A single camera</strong> (channel is always 01):</p>
        <pre class="code-box">Clear picture (main stream):
rtsp://USERNAME:PASSWORD@CAMERA_IP/Preview_01_main

Smaller / smoother (sub stream &mdash; usually better to start with):
rtsp://USERNAME:PASSWORD@CAMERA_IP/Preview_01_sub

If you changed the port from 554:
rtsp://USERNAME:PASSWORD@CAMERA_IP:554/Preview_01_sub</pre>
        <p><strong>A Reolink NVR or Home Hub</strong> &mdash; use the NVR/Hub username and password. Channel numbers in the address start at <strong>01</strong> for the first camera, <strong>02</strong> for the second, and so on:</p>
        <pre class="code-box">Channel 1, clear:  rtsp://USERNAME:PASSWORD@NVR_IP/Preview_01_main
Channel 1, fluent: rtsp://USERNAME:PASSWORD@NVR_IP/Preview_01_sub
Channel 2, fluent: rtsp://USERNAME:PASSWORD@NVR_IP/Preview_02_sub</pre>
        <p class="hint">Some older software uses <code>h264Preview_01_main</code> instead of <code>Preview_01_main</code>. If one form doesn't work, try the other.</p>
        <h3>4. Paste it into WashDesk</h3>
        <ol>
          <li>On this page, click <strong>Add camera</strong> (or Edit).</li>
          <li>Name it (for example, "Automatic 1 entry"), pick the bay, and paste the address into <strong>Stream address</strong>.</li>
          <li>Click <strong>Save camera</strong>, then <strong>Test connection</strong>. That checks the address is written correctly. It does not prove this online server can see the live picture yet.</li>
        </ol>
        <p>To confirm the address on the shop network, you can also paste it into <strong>VLC</strong> (Media &rarr; Open Network Stream) on a computer connected to the same Wi-Fi.</p>
      </div>
    </details>
    <details class="guide-fold">
      <summary>How to count cars (free Roboflow model)</summary>
      <div class="guide-body">
        <p>WashDesk uses <strong>Roboflow</strong> to count cars in a still photo. The free plan does not need a credit card and includes monthly credits &mdash; enough for tens of thousands of photos. We recommend the public <strong>coco/50</strong> model (it already knows cars, trucks, and buses), so you don't have to train anything.</p>
        <div class="callout info">You can try counting right now by uploading a photo once your API key is saved. Automatic counting from a live Reolink on the shop Wi-Fi is not available from this online server. For that, run WashDesk at the wash, or give the camera a public snapshot address.</div>
        <h3>Sign up and get your key</h3>
        <ol>
          <li>Open <a href="https://app.roboflow.com" target="_blank" rel="noopener">app.roboflow.com</a> and create a free account (email or Google is fine). Choose the <strong>Free</strong> plan &mdash; you should not need a credit card.</li>
          <li>After you sign in, click your workspace or account in the lower-left, then open <strong>Settings</strong> (or go to <a href="https://app.roboflow.com/settings/api" target="_blank" rel="noopener">app.roboflow.com/settings/api</a>).</li>
          <li>Open <strong>Roboflow API</strong> or <strong>API Keys</strong> and copy the <strong>Private API Key</strong>. Keep this private, like a password.</li>
          <li>In WashDesk, go to <a href="#/settings">Settings</a>. Paste the key into <strong>Roboflow API key</strong>. Leave the model as <strong>coco/50</strong> unless you have a different model from Roboflow Universe.</li>
          <li>Click <strong>Save car-detection settings</strong>, then come back here and upload a photo of the bay to try it.</li>
        </ol>
        <p class="hint">The first count can take several seconds while Roboflow wakes the model. After that it is usually quicker.</p>
      </div>
    </details>`;
}

function renderDetectPanel() {
  const s = state.data.settings || {};
  const keySet = s.roboflow_api_key_set;
  const last = state.detectResult;
  let result = "";
  if (last) {
    if (last.error) result = `<p class="error-text detect-result">${escapeHtml(last.error)}</p>`;
    else {
      const parts = Object.entries(last.by_class || {}).map(([k,v]) => `${v} ${escapeHtml(k)}`).join(", ");
      result = `<div class="detect-result">
        <div class="big">${last.vehicle_count} vehicle${last.vehicle_count === 1 ? "" : "s"} found</div>
        <p class="hint">${parts || "No vehicle labels in this photo."}${last.note ? "<br>" + escapeHtml(last.note) : ""}</p>
      </div>`;
    }
  }
  return `<div class="card">
    <h2>Count cars in a photo</h2>
    <p class="hint" style="margin-bottom:12px">${keySet ? "Your Roboflow key is saved" + (s.roboflow_api_key_hint ? " (" + escapeHtml(s.roboflow_api_key_hint) + ")" : "") + ". Upload a snapshot from a bay camera, or any photo of cars, to try the model." : "Save a free Roboflow API key in Settings first — the steps are in “How to count cars” above."}</p>
    <form id="detectForm" class="form-grid">
      <label class="field">Photo from the bay (or any car photo)
        <input name="file" type="file" accept="image/*" ${keySet ? "" : "disabled"}>
      </label>
      <button class="btn btn-primary" type="submit" ${keySet ? "" : "disabled"}>${icon("spark")} Count cars</button>
    </form>
    ${result}
  </div>`;
}

function renderCameras() {
  const rows = state.data.cameras || [];
  const bays = state.data.bays || [];
  const bayName = (id) => (bays.find((b) => b.id === id) || {}).name || "Unassigned";
  const btn = `<button class="btn btn-primary" data-act="edit-cam">${icon("plus")} Add camera</button>`;
  const intro = `${renderCameraGuides()}${renderDetectPanel()}`;
  if (!rows.length) return `${intro}<div class="card">${empty("camera", "No cameras yet", "Link a camera to a bay with its stream address. You can test the connection before going live.", btn)}</div>`;
  return `${intro}<div class="section-head"><p class="hint">Paste the stream address from each camera. Live video from this online app needs the camera to be reachable from the internet.</p>${btn}</div>
    <div class="cam-grid">${rows.map((c) => `
      <div class="cam-card">
        <div class="cam-preview">
          <span class="live pill">${c.last_tested_ok ? "Address OK" : "No live preview"}</span>
          ${icon("camera")}
          <span>Live view needs a real stream</span>
        </div>
        <div class="cam-body">
          <strong>${escapeHtml(c.name)}</strong>
          <div class="hint">${escapeHtml(bayName(c.bay_id))} · ${escapeHtml(c.role)}<br>${escapeHtml(c.rtsp_url || "No address yet")}</div>
          ${c.last_test_message ? `<div class="hint">${escapeHtml(c.last_test_message)}</div>` : ""}
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-sm btn-primary" data-act="test-cam" data-id="${c.id}">Test connection</button>
            <button class="btn btn-sm" data-act="edit-cam" data-id="${c.id}">Edit</button>
            <button class="btn btn-sm" data-act="delete-cam" data-id="${c.id}">Delete</button>
          </div>
        </div>
      </div>`).join("")}</div>`;
}

function renderSupplies() {
  const tab = state.supplyTab || "supplies";
  const tabs = `<div class="tabs">
    <button class="tab ${tab === "supplies" ? "active" : ""}" data-act="supply-tab" data-tab="supplies">Supplies</button>
    <button class="tab ${tab === "packages" ? "active" : ""}" data-act="supply-tab" data-tab="packages">Wash packages</button>
  </div>`;
  if (tab === "packages") {
    const packs = state.data.packages || [];
    const supplies = state.data.supplies || [];
    const btn = `<button class="btn btn-primary" data-act="edit-pack">${icon("plus")} Add package</button>`;
    const names = (ids) => (ids || []).map((id) => (supplies.find((s) => s.id === id) || {}).name).filter(Boolean).join(", ") || "No supplies attached";
    if (!packs.length) return tabs + `<div class="card">${empty("dollar", "No packages yet", "Add Basic, Deluxe, or Full Detail — with a price and the supplies it uses.", btn)}</div>`;
    return `${tabs}<div class="section-head"><p class="hint">Package price minus labor and supplies is profit per car.</p>${btn}</div>
      <div class="list-stack">${packs.map((p) => `<div class="row-card">
        <div><strong>${escapeHtml(p.name)}</strong> · ${money(p.price)}
          <div class="hint">${escapeHtml(p.description || "")}<br>${escapeHtml(names(p.included_supply_ids))}</div></div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-sm" data-act="edit-pack" data-id="${p.id}">Edit</button>
          <button class="btn btn-sm" data-act="delete-pack" data-id="${p.id}">Delete</button>
        </div></div>`).join("")}</div>`;
  }
  const rows = state.data.supplies || [];
  const btn = `<button class="btn btn-primary" data-act="edit-supply">${icon("plus")} Add supply</button>`;
  if (!rows.length) return tabs + `<div class="card">${empty("droplet", "No supplies yet", "Add soap, wax, towels, and the rest — cost per unit and how much each car size uses.", btn)}</div>`;
  return `${tabs}<div class="section-head"><p class="hint">Cost per car = cost per unit × how much that size uses.</p>${btn}</div>
    <div class="card"><div class="table-wrap"><table class="data">
      <thead><tr><th>Supply</th><th>Unit</th><th class="num">$/unit</th><th class="num">Small</th><th class="num">Medium</th><th class="num">Large</th><th></th></tr></thead>
      <tbody>${rows.map((s) => `<tr>
        <td><strong>${escapeHtml(s.name)}</strong></td><td>${escapeHtml(s.unit)}</td>
        <td class="num">${money(s.cost_per_unit)}</td>
        <td class="num">${money(s.cost_small)}</td><td class="num">${money(s.cost_medium)}</td><td class="num">${money(s.cost_large)}</td>
        <td class="num"><button class="btn btn-sm" data-act="edit-supply" data-id="${s.id}">Edit</button>
            <button class="btn btn-sm" data-act="delete-supply" data-id="${s.id}">Delete</button></td>
      </tr>`).join("")}</tbody></table></div></div>`;
}

function renderWashes() {
  const rows = state.data.washes || [];
  const actions = `<div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn btn-primary" data-act="open-start-wash">${icon("plus")} Start a wash</button>
    <button class="btn" data-act="open-simulate">Log a finished wash</button>
  </div>`;
  if (!rows.length) return `<div class="section-head">${actions}</div><div class="card">${empty("car", "No washes yet", "Start a car in a bay, or log a finished wash to see time, cost, and profit.")}</div>`;
  return `<div class="section-head"><p class="hint">Open washes appear on the dashboard until you mark them finished.</p>${actions}</div>
    <div class="card"><div class="table-wrap"><table class="data">
      <thead><tr><th>When</th><th>Bay</th><th>Package</th><th>Size</th><th class="num">Min</th><th class="num">Cost</th><th class="num">Profit</th><th></th></tr></thead>
      <tbody>${rows.slice(0, 80).map((w) => `<tr>
        <td>${w.in_progress ? '<span class="pill pill-blue">In bay now</span>' : escapeHtml(fmtTime(w.entry_time))}</td>
        <td>${escapeHtml(w.bay_name || "")}</td>
        <td>${escapeHtml(w.package_name || "")} ${w.alerted ? '<span class="pill pill-rose">Over time</span>' : ""}</td>
        <td>${escapeHtml(w.car_size || "")}</td>
        <td class="num">${w.in_progress ? "—" : (w.duration_minutes ?? "—")}</td>
        <td class="num">${money((w.labor_cost || 0) + (w.consumable_cost || 0))}</td>
        <td class="num">${w.in_progress ? "—" : money(w.profit)}</td>
        <td class="num">${w.in_progress ? `<button class="btn btn-sm btn-primary" data-act="finish-wash" data-id="${w.id}">Finish</button>` : ""}
          <button class="btn btn-sm" data-act="delete-wash" data-id="${w.id}">Delete</button></td>
      </tr>`).join("")}</tbody></table></div></div>`;
}

function renderReports() {
  const r = state.data.report;
  const f = state.report;
  const bays = state.data.bays || [];
  const emps = state.data.employees || [];
  const packs = state.data.packages || [];
  if (!r) return `<div class="card">Loading reports…</div>`;
  const s = r.summary;
  const filters = `<form class="filters" id="reportFilters">
    <label class="field">Period
      <select name="period">
        <option value="daily" ${f.period==="daily"?"selected":""}>Today</option>
        <option value="weekly" ${f.period==="weekly"?"selected":""}>Last 7 days</option>
        <option value="monthly" ${f.period==="monthly"?"selected":""}>Last 30 days</option>
      </select></label>
    <label class="field">Bay
      <select name="bay_id"><option value="">All bays</option>${bays.map((b)=>`<option value="${b.id}" ${String(f.bay_id)===String(b.id)?"selected":""}>${escapeHtml(b.name)}</option>`).join("")}</select></label>
    <label class="field">Employee
      <select name="employee_id"><option value="">All team</option>${emps.map((e)=>`<option value="${e.id}" ${String(f.employee_id)===String(e.id)?"selected":""}>${escapeHtml(e.name)}</option>`).join("")}</select></label>
    <label class="field">Car size
      <select name="car_size"><option value="">All sizes</option>${SIZES.map((sz)=>`<option ${f.car_size===sz?"selected":""}>${sz}</option>`).join("")}</select></label>
    <label class="field">Package
      <select name="package_id"><option value="">All packages</option>${packs.map((p)=>`<option value="${p.id}" ${String(f.package_id)===String(p.id)?"selected":""}>${escapeHtml(p.name)}</option>`).join("")}</select></label>
    <button class="btn btn-primary" type="submit">Apply</button>
    <a class="btn" data-act="export-csv" href="#">${icon("download")} Export to Excel (CSV)</a>
  </form>`;
  const kpis = `<div class="kpi-grid">
    <div class="kpi k-cars"><div class="kpi-label">Cars</div><div class="kpi-value">${s.cars}</div><div class="kpi-detail">${s.alerts} ran over standard</div></div>
    <div class="kpi k-time"><div class="kpi-label">Avg minutes</div><div class="kpi-value">${s.avg_minutes}</div></div>
    <div class="kpi k-cost"><div class="kpi-label">Cost / car</div><div class="kpi-value">${money(s.avg_cost)}</div><div class="kpi-detail">Labor ${money(s.avg_labor)} · supplies ${money(s.avg_supplies)}</div></div>
    <div class="kpi k-profit"><div class="kpi-label">Profit / car</div><div class="kpi-value">${money(s.avg_profit)}</div><div class="kpi-detail">${money(s.total_profit)} total profit</div></div>
  </div>`;
  const allWashes = r.washes || [];
  const tableRows = allWashes.slice(0, 25).map((w) => `<tr>
        <td>${escapeHtml(fmtTime(w.entry_time))}</td><td>${escapeHtml(w.bay_name||"")}</td>
        <td>${escapeHtml(w.package_name||"")} ${w.alerted ? '<span class="pill pill-rose">Over</span>' : ""}</td>
        <td>${escapeHtml(w.car_size||"")}</td>
        <td class="num">${w.duration_minutes ?? "—"}</td>
        <td class="num">${money((w.labor_cost||0)+(w.consumable_cost||0))}</td>
        <td class="num">${money(w.revenue)}</td>
        <td class="num">${money(w.profit)}</td>
      </tr>`).join("") || `<tr><td colspan="8">No washes in this period.</td></tr>`;
  return `${filters}${kpis}
    <div class="card"><h2>By day</h2><div class="chart-box"><canvas id="chartReport"></canvas></div></div>
    <div class="card"><div class="section-head"><h2>Washes</h2><p class="hint">${allWashes.length > 25 ? "Showing the 25 most recent. Export to Excel for the full list." : (allWashes.length ? allWashes.length + " washes in this period." : "")}</p></div>
      <div class="table-wrap"><table class="data">
      <thead><tr><th>When</th><th>Bay</th><th>Package</th><th>Size</th><th class="num">Min</th><th class="num">Cost</th><th class="num">Revenue</th><th class="num">Profit</th></tr></thead>
      <tbody>${tableRows}</tbody>
    </table></div></div>`;
}

function renderSettings() {
  const s = state.data.settings || {};
  return `
    <div class="grid-2">
      <div class="card form-grid">
        <h2>Shop</h2>
        <label class="field">Shop name <input id="set-name" value="${escapeHtml(s.business_name || "")}"></label>
        <label class="field">Payroll tax &amp; overhead (%)
          <input id="set-oh" type="number" step="0.5" value="${s.payroll_overhead_pct ?? 18}"></label>
        <label class="field">Typical shift hours
          <input id="set-shift" type="number" step="0.5" value="${s.typical_shift_hours ?? 8}"></label>
        <button class="btn btn-primary" data-act="save-settings">Save changes</button>
      </div>
      <div class="card form-grid">
        <h2>Sign-in</h2>
        <p class="hint">Username is <strong>owner</strong>. ${s.using_default_password ? "You’re still using the default password <strong>wash-demo</strong>." : "You’re using a custom password."}</p>
        <label class="field">Current password <input id="set-cur" type="password"></label>
        <label class="field">New password <input id="set-new" type="password"></label>
        <button class="btn" data-act="save-password">Change password</button>
        <button class="btn btn-ghost" data-act="logout">${icon("logOut")} Sign out</button>
      </div>
    </div>
    <div class="card form-grid">
      <h2>Car detection (Roboflow)</h2>
      <p class="hint">Paste your free Private API key from <a href="https://app.roboflow.com/settings/api" target="_blank" rel="noopener">Roboflow → Settings → API</a>. Leave the model as coco/50 unless you have another Universe model. Step-by-step help is on the <a href="#/cameras">Cameras</a> page.</p>
      <label class="field">Roboflow API key
        <input id="set-rf-key" type="password" placeholder="${s.roboflow_api_key_set ? "Key saved" + (s.roboflow_api_key_hint ? " " + s.roboflow_api_key_hint : "") + " — paste a new one to replace it" : "Paste your Private API Key"}" autocomplete="off">
      </label>
      <label class="field">Model ID
        <input id="set-rf-model" value="${escapeHtml(s.roboflow_model_id || "coco/50")}" placeholder="coco/50">
        <span class="hint">Default coco/50 detects cars, trucks, and buses. You usually don’t need to change this.</span>
      </label>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-primary" data-act="save-detection">Save car-detection settings</button>
        ${s.roboflow_api_key_set ? `<button class="btn" data-act="clear-detection">Remove saved key</button>` : ""}
      </div>
    </div>
    <div class="card">
      <h2>Demo data</h2>
      <p class="hint" style="margin:8px 0 14px">Load the Harbor Shine example shop (clearly labeled), or erase everything and run the setup wizard for your own wash.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn" data-act="load-demo">Load demo data</button>
        <button class="btn" data-act="start-fresh">Start fresh with setup wizard</button>
      </div>
    </div>`;
}


function openModal(html) {
  closeModal();
  const wrap = document.createElement("div");
  wrap.className = "overlay";
  wrap.id = "overlay";
  wrap.innerHTML = `<div class="modal">${html}</div>`;
  wrap.addEventListener("click", (e) => { if (e.target === wrap) closeModal(); });
  document.body.appendChild(wrap);
}
function closeModal() { const el = $("#overlay"); if (el) el.remove(); }

function bayForm(b) {
  b = b || {};
  const types = BAY_TYPES.map((t) => `<option value="${t.value}" ${b.type===t.value?"selected":""}>${t.label}</option>`).join("");
  openModal(`<h2>${b.id ? "Edit bay" : "Add a bay"}</h2>
    <form class="form-grid" id="entityForm" data-kind="bay" data-id="${b.id || ""}">
      <label class="field">Bay name <input name="name" required value="${escapeHtml(b.name||"")}" placeholder="e.g. Automatic 1"></label>
      <label class="field">Type <select name="type">${types}</select></label>
      <div class="form-grid cols-3">
        <label class="field">Max min — small <input name="max_time_small" type="number" step="0.5" value="${b.max_time_small??10}"></label>
        <label class="field">Medium <input name="max_time_medium" type="number" step="0.5" value="${b.max_time_medium??12}"></label>
        <label class="field">Large <input name="max_time_large" type="number" step="0.5" value="${b.max_time_large??15}"></label>
      </div>
      <div class="modal-actions"><button type="button" class="btn" data-act="close-modal">Cancel</button>
        <button class="btn btn-primary" type="submit">Save bay</button></div>
    </form>`);
}
function empForm(e) {
  e = e || {};
  const roles = ROLES.map((r) => `<option ${e.role===r?"selected":""}>${r}</option>`).join("");
  openModal(`<h2>${e.id ? "Edit employee" : "Add employee"}</h2>
    <form class="form-grid" id="entityForm" data-kind="emp" data-id="${e.id || ""}">
      <label class="field">Name <input name="name" required value="${escapeHtml(e.name||"")}" placeholder="Full name"></label>
      <div class="form-grid cols-2">
        <label class="field">Role <select name="role">${roles}</select></label>
        <label class="field">Hourly wage ($) <input name="hourly_rate" type="number" step="0.5" required value="${e.hourly_rate??16}"></label>
      </div>
      <label class="field">Photo (optional) <input name="photo" type="file" accept="image/*"></label>
      <div class="modal-actions"><button type="button" class="btn" data-act="close-modal">Cancel</button>
        <button class="btn btn-primary" type="submit">Save employee</button></div>
    </form>`);
}
function camForm(c) {
  c = c || {};
  const bays = state.data.bays || [];
  const opts = bays.map((b) => `<option value="${b.id}" ${String(c.bay_id)===String(b.id)?"selected":""}>${escapeHtml(b.name)}</option>`).join("");
  openModal(`<h2>${c.id ? "Edit camera" : "Add camera"}</h2>
    <form class="form-grid" id="entityForm" data-kind="cam" data-id="${c.id || ""}">
      <label class="field">Camera name <input name="name" required value="${escapeHtml(c.name||"")}" placeholder="e.g. Automatic 1 entry"></label>
      <label class="field">Bay <select name="bay_id">${opts}</select></label>
      <label class="field">Stream address
        <input name="rtsp_url" value="${escapeHtml(c.rtsp_url||"")}" placeholder="rtsp://192.168.1.20:554/stream">
        <span class="hint">Copy this from your camera’s settings. It usually starts with rtsp://</span>
      </label>
      <label class="field">This camera watches
        <select name="role">${["entry","bay","exit","overview"].map((r)=>`<option ${c.role===r?"selected":""}>${r}</option>`).join("")}</select>
      </label>
      <div class="modal-actions"><button type="button" class="btn" data-act="close-modal">Cancel</button>
        <button class="btn btn-primary" type="submit">Save camera</button></div>
    </form>`);
}
function supplyForm(s) {
  s = s || {};
  openModal(`<h2>${s.id ? "Edit supply" : "Add supply"}</h2>
    <form class="form-grid" id="entityForm" data-kind="supply" data-id="${s.id || ""}">
      <div class="form-grid cols-2">
        <label class="field">Name <input name="name" required value="${escapeHtml(s.name||"")}"></label>
        <label class="field">Unit <input name="unit" value="${escapeHtml(s.unit||"oz")}" placeholder="oz, gal, each"></label>
      </div>
      <label class="field">Cost per unit ($) <input name="cost_per_unit" type="number" step="0.01" value="${s.cost_per_unit??0}"></label>
      <div class="form-grid cols-3">
        <label class="field">Used on a small car <input name="usage_small" type="number" step="0.1" value="${s.usage_small??0}"></label>
        <label class="field">Medium <input name="usage_medium" type="number" step="0.1" value="${s.usage_medium??0}"></label>
        <label class="field">Large <input name="usage_large" type="number" step="0.1" value="${s.usage_large??0}"></label>
      </div>
      <div class="modal-actions"><button type="button" class="btn" data-act="close-modal">Cancel</button>
        <button class="btn btn-primary" type="submit">Save supply</button></div>
    </form>`);
}
function packForm(p) {
  p = p || {};
  const supplies = state.data.supplies || [];
  const ids = p.included_supply_ids || [];
  const checks = supplies.map((s) => `<label style="display:flex;gap:8px;align-items:center;font-weight:600">
    <input type="checkbox" name="included" value="${s.id}" ${ids.includes(s.id)?"checked":""}> ${escapeHtml(s.name)}</label>`).join("") || "<p class='hint'>Add supplies first.</p>";
  openModal(`<h2>${p.id ? "Edit package" : "Add package"}</h2>
    <form class="form-grid" id="entityForm" data-kind="pack" data-id="${p.id || ""}">
      <div class="form-grid cols-2">
        <label class="field">Name <input name="name" required value="${escapeHtml(p.name||"")}"></label>
        <label class="field">Price ($) <input name="price" type="number" step="0.5" required value="${p.price??0}"></label>
      </div>
      <label class="field">Description <input name="description" value="${escapeHtml(p.description||"")}"></label>
      <div><p class="hint" style="margin-bottom:8px">Supplies included</p><div class="form-grid">${checks}</div></div>
      <div class="modal-actions"><button type="button" class="btn" data-act="close-modal">Cancel</button>
        <button class="btn btn-primary" type="submit">Save package</button></div>
    </form>`);
}
function startWashForm(preBay) {
  const bays = state.data.bays || [];
  const packs = state.data.packages || [];
  const emps = state.data.employees || [];
  openModal(`<h2>Start a wash</h2>
    <form class="form-grid" id="entityForm" data-kind="start-wash">
      <label class="field">Bay <select name="bay_id">${bays.map((b)=>`<option value="${b.id}" ${String(preBay)===String(b.id)?"selected":""}>${escapeHtml(b.name)}</option>`).join("")}</select></label>
      <div class="form-grid cols-2">
        <label class="field">Package <select name="package_id">${packs.map((p)=>`<option value="${p.id}">${escapeHtml(p.name)} — ${money(p.price)}</option>`).join("")}</select></label>
        <label class="field">Car size <select name="car_size"><option>small</option><option selected>medium</option><option>large</option></select></label>
      </div>
      <div><p class="hint" style="margin-bottom:8px">Who’s working this car?</p>
        <div class="form-grid">${emps.map((e)=>`<label style="display:flex;gap:8px;align-items:center;font-weight:600">
          <input type="checkbox" name="emps" value="${e.id}"> ${escapeHtml(e.name)}</label>`).join("") || "Add employees first."}</div></div>
      <div class="modal-actions"><button type="button" class="btn" data-act="close-modal">Cancel</button>
        <button class="btn btn-primary" type="submit">Start wash</button></div>
    </form>`);
}
function simulateForm() {
  const bays = state.data.bays || [];
  const packs = state.data.packages || [];
  const emps = state.data.employees || [];
  openModal(`<h2>Log a finished wash</h2>
    <form class="form-grid" id="entityForm" data-kind="simulate">
      <label class="field">Bay <select name="bay_id">${bays.map((b)=>`<option value="${b.id}">${escapeHtml(b.name)}</option>`).join("")}</select></label>
      <div class="form-grid cols-2">
        <label class="field">Package <select name="package_id">${packs.map((p)=>`<option value="${p.id}">${escapeHtml(p.name)}</option>`).join("")}</select></label>
        <label class="field">Car size <select name="car_size"><option>small</option><option selected>medium</option><option>large</option></select></label>
      </div>
      <label class="field">How many minutes did it take? <input name="duration_min" type="number" step="0.5" value="11"></label>
      <div><p class="hint" style="margin-bottom:8px">Who worked this car?</p>
        <div class="form-grid">${emps.map((e)=>`<label style="display:flex;gap:8px;align-items:center;font-weight:600">
          <input type="checkbox" name="emps" value="${e.id}"> ${escapeHtml(e.name)}</label>`).join("")}</div></div>
      <div class="modal-actions"><button type="button" class="btn" data-act="close-modal">Cancel</button>
        <button class="btn btn-primary" type="submit">Save wash</button></div>
    </form>`);
}

const charts = {};
function paintCharts() {
  if (typeof Chart === "undefined") return;
  Chart.defaults.animation = false;
  Chart.defaults.font.family = "Plus Jakarta Sans, Segoe UI, system-ui, sans-serif";
  Object.values(charts).forEach((c) => { try { c.destroy(); } catch (e) {} });
  const teal = "#0f766e", amber = "#d97706";
  const d = state.data.dashboard;
  if (d && $("#chartSplit")) {
    charts.split = new Chart($("#chartSplit"), {
      type: "doughnut",
      data: { labels: ["Labor", "Supplies"], datasets: [{ data: [d.cost_split.labor, d.cost_split.supplies], backgroundColor: [teal, amber], borderWidth: 0 }] },
      options: { maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { boxWidth: 12, font: { family: "Plus Jakarta Sans", weight: "600" } } } }, cutout: "62%" },
    });
  }
  if (d && $("#chartHours")) {
    charts.hours = new Chart($("#chartHours"), {
      type: "bar",
      data: { labels: d.cars_per_hour.map((x) => x.hour.replace(":00","")), datasets: [{ label: "Cars", data: d.cars_per_hour.map((x) => x.count), backgroundColor: teal, borderRadius: 6 }] },
      options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: "#e8eef2" } }, x: { grid: { display: false } } } },
    });
  }
  const r = state.data.report;
  if (r && $("#chartReport")) {
    charts.report = new Chart($("#chartReport"), {
      type: "line",
      data: {
        labels: ((r.daily || []).filter((x) => x.cars >= 3 || (r.daily || []).length <= 2)).map((x) => x.day.slice(5)),
        datasets: [
          { label: "Cost / car", data: ((r.daily || []).filter((x) => x.cars >= 3 || (r.daily || []).length <= 2)).map((x) => x.avg_cost), borderColor: amber, backgroundColor: "rgba(217,119,6,.12)", fill: true, tension: 0.35 },
          { label: "Profit / car", data: ((r.daily || []).filter((x) => x.cars >= 3 || (r.daily || []).length <= 2)).map((x) => x.avg_profit), borderColor: teal, backgroundColor: "rgba(15,118,110,.12)", fill: true, tension: 0.35 },
        ],
      },
      options: { maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { boxWidth: 12, font: { family: "Plus Jakarta Sans", weight: "600" } } } }, scales: { y: { beginAtZero: true, grid: { color: "#e8eef2" } }, x: { grid: { display: false } } } },
    });
  }
}

async function refreshMe() {
  state.me = await api("/api/auth/me");
  return state.me;
}
async function loadLists() {
  const [bays, employees, cameras, supplies, packages, settings] = await Promise.all([
    api("/api/bays"), api("/api/employees"), api("/api/cameras"),
    api("/api/supplies"), api("/api/packages"), api("/api/settings"),
  ]);
  Object.assign(state.data, { bays, employees, cameras, supplies, packages, settings });
}
async function loadRoute() {
  try {
    if (!state.me.authenticated) return;
    if (!state.me.setup_complete) {
      await loadLists().catch(() => {});
      return;
    }
    await loadLists();
    if (state.route === "dashboard") state.data.dashboard = await api("/api/dashboard");
    if (state.route === "washes") state.data.washes = await api("/api/washes");
    if (state.route === "reports") {
      const f = state.report;
      const q = new URLSearchParams({ period: f.period });
      if (f.bay_id) q.set("bay_id", f.bay_id);
      if (f.employee_id) q.set("employee_id", f.employee_id);
      if (f.car_size) q.set("car_size", f.car_size);
      if (f.package_id) q.set("package_id", f.package_id);
      state.data.report = await api("/api/reports?" + q.toString());
    }
  } catch (err) {
    if (err.status !== 401) toast(err.message);
  }
}

function render() {
  const root = $("#app");
  if (!state.me || !state.me.authenticated) {
    root.innerHTML = renderLogin();
    bind();
    return;
  }
  if (!state.me.setup_complete) {
    root.innerHTML = renderWizard();
    bind();
    return;
  }
  let body = "";
  if (state.route === "dashboard") body = renderDashboard();
  else if (state.route === "bays") body = renderBays();
  else if (state.route === "employees") body = renderEmployees();
  else if (state.route === "cameras") body = renderCameras();
  else if (state.route === "supplies") body = renderSupplies();
  else if (state.route === "washes") body = renderWashes();
  else if (state.route === "reports") body = renderReports();
  else if (state.route === "settings") body = renderSettings();
  root.innerHTML = renderShell(body);
  bind();
  paintCharts();
  renderToast();
}

function bind() {
  const login = $("#loginForm");
  if (login) login.addEventListener("submit", onLogin);

  document.body.onclick = async (e) => {
    const a = e.target.closest("[data-act]");
    if (!a) return;
    const act = a.dataset.act;
    try {
      if (act === "logout") { e.preventDefault(); await api("/api/auth/logout", { method: "POST" }); state.me = { authenticated: false }; render(); return; }
      if (act === "close-modal") { closeModal(); return; }
      if (act === "load-demo") { e.preventDefault(); await api("/api/demo/load", { method: "POST" }); state.me = await api("/api/auth/me"); toast("Demo shop loaded. This is example data."); await loadRoute(); render(); return; }
      if (act === "start-fresh") {
        e.preventDefault();
        if (!confirm("This clears the current shop data (including the demo) and opens the setup wizard. Continue?")) return;
        await api("/api/demo/clear", { method: "POST" });
        state.me = await api("/api/auth/me");
        state.wizardStep = 0;
        await loadRoute();
        render();
        return;
      }
      if (act === "wiz-next") { e.preventDefault(); await wizardNext(); return; }
      if (act === "wiz-back") { e.preventDefault(); state.wizardStep = Math.max(0, state.wizardStep - 1); render(); return; }
      if (act === "wiz-skip") { e.preventDefault(); state.wizardStep = Math.min(WIZARD_STEPS.length - 1, state.wizardStep + 1); render(); return; }
      if (act === "wiz-finish") { e.preventDefault(); await api("/api/setup/complete", { method: "POST" }); state.me = await api("/api/auth/me"); await loadRoute(); render(); return; }
      if (act === "add-bay-row") { $("#w-bays").insertAdjacentHTML("beforeend", bayEditorRow({ name: "", type: "automatic", max_time_small: 10, max_time_medium: 12, max_time_large: 15 })); return; }
      if (act === "add-emp-row") { $("#w-emps").insertAdjacentHTML("beforeend", empEditorRow({ name: "", hourly_rate: 16, role: "Washer" })); return; }
      if (act === "add-supply-row") { $("#w-supplies").insertAdjacentHTML("beforeend", supplyEditorRow({})); return; }
      if (act === "add-pack-row") { $("#w-packages").insertAdjacentHTML("beforeend", packageEditorRow({}, state.data.supplies || [])); return; }
      if (act === "add-cam-row") { $("#w-cams").insertAdjacentHTML("beforeend", cameraEditorRow({ role: "bay" }, state.data.bays || [])); return; }
      if (act === "edit-bay") { bayForm((state.data.bays || []).find((x) => String(x.id) === String(a.dataset.id))); return; }
      if (act === "edit-emp") { empForm((state.data.employees || []).find((x) => String(x.id) === String(a.dataset.id))); return; }
      if (act === "edit-cam") { camForm((state.data.cameras || []).find((x) => String(x.id) === String(a.dataset.id))); return; }
      if (act === "edit-supply") { supplyForm((state.data.supplies || []).find((x) => String(x.id) === String(a.dataset.id))); return; }
      if (act === "edit-pack") { packForm((state.data.packages || []).find((x) => String(x.id) === String(a.dataset.id))); return; }
      if (act === "delete-bay") { if (confirm("Delete this bay?")) { await api("/api/bays/" + a.dataset.id, { method: "DELETE" }); await loadRoute(); render(); toast("Bay deleted."); } return; }
      if (act === "delete-emp") { if (confirm("Remove this employee?")) { await api("/api/employees/" + a.dataset.id, { method: "DELETE" }); await loadRoute(); render(); toast("Employee removed."); } return; }
      if (act === "delete-cam") { if (confirm("Remove this camera?")) { await api("/api/cameras/" + a.dataset.id, { method: "DELETE" }); await loadRoute(); render(); toast("Camera removed."); } return; }
      if (act === "delete-supply") { if (confirm("Remove this supply?")) { await api("/api/supplies/" + a.dataset.id, { method: "DELETE" }); await loadRoute(); render(); toast("Supply removed."); } return; }
      if (act === "delete-pack") { if (confirm("Remove this package?")) { await api("/api/packages/" + a.dataset.id, { method: "DELETE" }); await loadRoute(); render(); toast("Package removed."); } return; }
      if (act === "delete-wash") { if (confirm("Delete this wash?")) { await api("/api/washes/" + a.dataset.id, { method: "DELETE" }); await loadRoute(); render(); toast("Wash deleted."); } return; }
      if (act === "test-cam") { const r = await api("/api/cameras/" + a.dataset.id + "/test", { method: "POST" }); toast(r.last_test_message || "Test finished."); await loadRoute(); render(); return; }
      if (act === "supply-tab") { state.supplyTab = a.dataset.tab; render(); return; }
      if (act === "open-start-wash") { startWashForm(a.dataset.bay); return; }
      if (act === "open-simulate") { simulateForm(); return; }
      if (act === "finish-wash") { await api("/api/washes/" + a.dataset.id + "/finish", { method: "POST" }); toast("Wash finished."); await loadRoute(); render(); return; }
      if (act === "save-settings") {
        await api("/api/settings", { method: "PUT", json: { business_name: $("#set-name").value, payroll_overhead_pct: Number($("#set-oh").value), typical_shift_hours: Number($("#set-shift").value) } });
        state.me = await api("/api/auth/me"); toast("Settings saved."); await loadRoute(); render(); return;
      }
      if (act === "save-password") {
        try {
          await api("/api/auth/password", { method: "POST", json: { current_password: $("#set-cur").value, new_password: $("#set-new").value } });
          toast("Password changed.");
        } catch (err) { toast(err.message); }
        return;
      }
      if (act === "save-detection") {
        const key = ($("#set-rf-key") && $("#set-rf-key").value.trim()) || "";
        const model = ($("#set-rf-model") && $("#set-rf-model").value.trim()) || "coco/50";
        const body = { roboflow_model_id: model };
        if (key) body.roboflow_api_key = key;
        await api("/api/settings", { method: "PUT", json: body });
        toast(key ? "Car-detection settings saved." : "Model saved. Paste an API key to connect Roboflow.");
        await loadRoute(); render(); return;
      }
      if (act === "clear-detection") {
        if (!confirm("Remove the saved Roboflow API key from WashDesk?")) return;
        await api("/api/settings", { method: "PUT", json: { clear_roboflow_api_key: true } });
        toast("Roboflow key removed.");
        await loadRoute(); render(); return;
      }
      if (act === "export-csv") {
        e.preventDefault();
        const f = state.report;
        const q = new URLSearchParams({ period: f.period });
        if (f.bay_id) q.set("bay_id", f.bay_id);
        if (f.employee_id) q.set("employee_id", f.employee_id);
        if (f.car_size) q.set("car_size", f.car_size);
        if (f.package_id) q.set("package_id", f.package_id);
        window.location = "/api/reports/export.csv?" + q.toString();
        return;
      }
    } catch (err) {
      toast(err.message);
    }
  };

  const form = $("#entityForm");
  if (form) form.addEventListener("submit", onEntitySave);
  const df = $("#detectForm");
  if (df) df.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fileInput = df.querySelector("input[name=file]");
    if (!fileInput || !fileInput.files || !fileInput.files[0]) { toast("Choose a photo first."); return; }
    const fd = new FormData();
    fd.set("file", fileInput.files[0]);
    try {
      const r = await api("/api/detection/count", { method: "POST", body: fd });
      state.detectResult = r;
      render();
    } catch (err) {
      state.detectResult = { error: err.message };
      render();
    }
  });
  const rf = $("#reportFilters");
  if (rf) rf.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(rf);
    state.report = { period: fd.get("period"), bay_id: fd.get("bay_id"), employee_id: fd.get("employee_id"), car_size: fd.get("car_size"), package_id: fd.get("package_id") };
    await loadRoute(); render();
  });
}

async function onLogin(e) {
  e.preventDefault();
  state.loginError = "";
  const fd = new FormData(e.target);
  try {
    await api("/api/auth/login", { method: "POST", json: { username: fd.get("username"), password: fd.get("password") } });
    state.me = await api("/api/auth/me");
    const id = location.hash.replace(/^#\/?/, "") || "dashboard";
    state.route = (NAV.some((n) => n.id === id) || id === "settings") ? id : "dashboard";
    await loadRoute();
    render();
  } catch (err) {
    state.loginError = err.message;
    render();
  }
}

async function onEntitySave(e) {
  e.preventDefault();
  const form = e.target;
  const kind = form.dataset.kind;
  const id = form.dataset.id;
  const fd = new FormData(form);
  try {
    if (kind === "bay") {
      const body = { name: fd.get("name"), type: fd.get("type"), max_time_small: +fd.get("max_time_small"), max_time_medium: +fd.get("max_time_medium"), max_time_large: +fd.get("max_time_large") };
      await api(id ? "/api/bays/" + id : "/api/bays", { method: id ? "PUT" : "POST", json: body });
    } else if (kind === "emp") {
      if (id) fd.set("active", "true");
      await api(id ? "/api/employees/" + id : "/api/employees", { method: id ? "PUT" : "POST", body: fd });
    } else if (kind === "cam") {
      const body = { name: fd.get("name"), rtsp_url: fd.get("rtsp_url"), role: fd.get("role"), bay_id: fd.get("bay_id") ? +fd.get("bay_id") : null };
      await api(id ? "/api/cameras/" + id : "/api/cameras", { method: id ? "PUT" : "POST", json: body });
    } else if (kind === "supply") {
      const body = { name: fd.get("name"), unit: fd.get("unit"), cost_per_unit: +fd.get("cost_per_unit"), usage_small: +fd.get("usage_small"), usage_medium: +fd.get("usage_medium"), usage_large: +fd.get("usage_large") };
      await api(id ? "/api/supplies/" + id : "/api/supplies", { method: id ? "PUT" : "POST", json: body });
    } else if (kind === "pack") {
      const included = [...form.querySelectorAll("input[name=included]:checked")].map((i) => +i.value);
      const body = { name: fd.get("name"), price: +fd.get("price"), description: fd.get("description"), included_supply_ids: included };
      await api(id ? "/api/packages/" + id : "/api/packages", { method: id ? "PUT" : "POST", json: body });
    } else if (kind === "start-wash") {
      const employee_ids = [...form.querySelectorAll("input[name=emps]:checked")].map((i) => +i.value);
      await api("/api/washes/start", { method: "POST", json: { bay_id: +fd.get("bay_id"), package_id: fd.get("package_id") ? +fd.get("package_id") : null, car_size: fd.get("car_size"), employee_ids } });
      toast("Wash started. You’ll see it on the bay board.");
    } else if (kind === "simulate") {
      const employee_ids = [...form.querySelectorAll("input[name=emps]:checked")].map((i) => +i.value);
      const ev = await api("/api/washes/simulate", { method: "POST", json: { bay_id: +fd.get("bay_id"), package_id: fd.get("package_id") ? +fd.get("package_id") : null, car_size: fd.get("car_size"), duration_min: +fd.get("duration_min"), employee_ids } });
      toast(ev.alerted ? ev.alert_message : "Wash saved. Cost and profit are on the reports page.");
    }
    closeModal();
    await loadRoute();
    render();
  } catch (err) {
    toast(err.message);
  }
}

async function wizardNext() {
  const step = WIZARD_STEPS[state.wizardStep].id;
  try {
    if (step === "welcome") { state.wizardStep++; render(); return; }
    if (step === "account") {
      const name = $("#w-business").value.trim();
      const pw = $("#w-password").value;
      await api("/api/settings", { method: "PUT", json: { business_name: name } });
      if (pw) {
        try { await api("/api/auth/password", { method: "POST", json: { current_password: "wash-demo", new_password: pw } }); }
        catch (err) { toast(err.message); return; }
      }
      state.me = await api("/api/auth/me");
    }
    if (step === "bays") {
      const existing = new Set((state.data.bays || []).map((b) => b.id));
      const seen = [];
      for (const row of $$(".bay-edit")) {
        const name = $(".b-name", row).value.trim();
        if (!name) continue;
        const body = { name, type: $(".b-type", row).value, max_time_small: +$(".b-s", row).value, max_time_medium: +$(".b-m", row).value, max_time_large: +$(".b-l", row).value };
        const id = row.dataset.id;
        if (id) { await api("/api/bays/" + id, { method: "PUT", json: body }); seen.push(+id); }
        else { const created = await api("/api/bays", { method: "POST", json: body }); seen.push(created.id); }
      }
      for (const id of existing) if (!seen.includes(id)) await api("/api/bays/" + id, { method: "DELETE" });
      state.data.bays = await api("/api/bays");
    }
    if (step === "employees") {
      for (const row of $$(".emp-edit")) {
        const name = $(".e-name", row).value.trim();
        if (!name) continue;
        const fd = new FormData();
        fd.set("name", name); fd.set("role", $(".e-role", row).value); fd.set("hourly_rate", $(".e-rate", row).value);
        const id = row.dataset.id;
        if (id) { fd.set("active", "true"); await api("/api/employees/" + id, { method: "PUT", body: fd }); }
        else { await api("/api/employees", { method: "POST", body: fd }); }
      }
      state.data.employees = await api("/api/employees");
    }
    if (step === "payroll") {
      await api("/api/settings", { method: "PUT", json: { payroll_overhead_pct: +$("#w-overhead").value, typical_shift_hours: +$("#w-shift").value } });
    }
    if (step === "supplies") {
      for (const row of $$(".supply-edit")) {
        const name = $(".s-name", row).value.trim();
        if (!name) continue;
        const body = { name, unit: $(".s-unit", row).value, cost_per_unit: +$(".s-cost", row).value, usage_small: +$(".s-us", row).value, usage_medium: +$(".s-um", row).value, usage_large: +$(".s-ul", row).value };
        const id = row.dataset.id;
        if (id) await api("/api/supplies/" + id, { method: "PUT", json: body });
        else await api("/api/supplies", { method: "POST", json: body });
      }
      state.data.supplies = await api("/api/supplies");
    }
    if (step === "packages") {
      for (const row of $$(".pack-edit")) {
        const name = $(".p-name", row).value.trim();
        if (!name) continue;
        const included = [...row.querySelectorAll(".p-sup:checked")].map((i) => +i.value);
        const body = { name, price: +$(".p-price", row).value, description: $(".p-desc", row).value, included_supply_ids: included };
        const id = row.dataset.id;
        if (id) await api("/api/packages/" + id, { method: "PUT", json: body });
        else await api("/api/packages", { method: "POST", json: body });
      }
      state.data.packages = await api("/api/packages");
    }
    if (step === "cameras") {
      for (const row of $$(".cam-edit")) {
        const name = $(".c-name", row).value.trim();
        if (!name) continue;
        const body = { name, rtsp_url: $(".c-url", row).value, role: $(".c-role", row).value, bay_id: $(".c-bay", row).value ? +$(".c-bay", row).value : null };
        const id = row.dataset.id;
        if (id) await api("/api/cameras/" + id, { method: "PUT", json: body });
        else await api("/api/cameras", { method: "POST", json: body });
      }
      state.data.cameras = await api("/api/cameras");
    }
    state.wizardStep = Math.min(WIZARD_STEPS.length - 1, state.wizardStep + 1);
    render();
  } catch (err) {
    toast(err.message);
  }
}

async function boot() {
  const id = location.hash.replace(/^#\/?/, "");
  if (NAV.some((n) => n.id === id) || id === "settings") state.route = id;
  try { await refreshMe(); } catch { state.me = { authenticated: false }; }
  if (state.me && state.me.authenticated) await loadRoute();
  render();
}

boot();
