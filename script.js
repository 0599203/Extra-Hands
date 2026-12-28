const C = window.SITE;
const $ = (s, e = document) => e.querySelector(s);
const pad = n => String(n).padStart(2, "0");
const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const esc = t => String(t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const today = () => { const d = new Date(new Date().toLocaleString("en-US", { timeZone: "America/New_York" })); d.setHours(0, 0, 0, 0); return d; };

const SPRIG = (cls = "") => `<svg class="${cls}" viewBox="0 0 200 200" fill="none" stroke="#A3AD91" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
<path d="M30 190C60 130 100 80 170 20"/>
${[[52,152,-40],[70,125,-30],[92,100,-25],[116,74,-20],[140,50,-15]].map(([x,y,r]) =>
`<path d="M${x} ${y}c-22 -4 -34 -18 -36 -34c20 0 34 12 36 34z" transform="rotate(${r} ${x} ${y})"/>
<path d="M${x} ${y}c22 6 36 -2 42 -18c-20 -6 -36 2 -42 18z" transform="rotate(${r} ${x} ${y})"/>`).join("")}
</svg>`;

// ---------- header / footer ----------
const pages = [["index.html","Home"],["services.html","Services & Pricing"],["about.html","About"],["availability.html","Availability"],["request.html","Request a Service"],["contact.html","Contact"]];
const here = location.pathname.split("/").pop() || "index.html";
$("#hdr").innerHTML = `<div class="wrap bar"><a class="brand" href="index.html">${SPRIG()}${C.name}</a>
<button class="menu" aria-expanded="false" aria-controls="nav">Menu</button>
<nav id="nav" aria-label="Main"><ul>${pages.map(([h,t]) => `<li><a href="${h}" ${h===here?'aria-current="page"':""}>${t}</a></li>`).join("")}</ul></nav></div>`;
$(".menu").onclick = e => { const n = $("#nav"); n.classList.toggle("open"); e.target.setAttribute("aria-expanded", n.classList.contains("open")); };
$("#ftr").innerHTML = `<div class="wrap"><span>© ${new Date().getFullYear()} ${C.name}. <a href="privacy.html">Privacy</a></span><span><a href="tel:${C.phone.replace(/\D/g,"")}">${C.phone}</a> &nbsp;|&nbsp; <a href="mailto:${C.email}">${C.email}</a></span></div>`;
document.querySelectorAll("[data-sprig]").forEach(el => el.insertAdjacentHTML("beforeend", SPRIG("sprig")));
document.querySelectorAll("[data-phone]").forEach(el => { el.textContent = C.phone; el.href = "tel:" + C.phone.replace(/\D/g, ""); });
document.querySelectorAll("[data-email]").forEach(el => { el.textContent = C.email; el.href = "mailto:" + C.email; });

// ---------- services ----------
const svc = $("#services");
if (svc) {
  const full = svc.dataset.full !== undefined;
  svc.innerHTML = C.services.map(s => `<li><h3>${s.name}</h3><p>${full ? s.desc : s.desc.split(".")[0] + "."}</p>
  ${full ? (s.tiers ? `<div class="price tiers">${s.tiers.map(([n,p]) => `<div><span>${n}</span>${p}</div>`).join("")}<small>${s.unit}</small></div>` : `<div class="price">${s.price}<small>${s.unit}</small></div>`) : ""}${full ? `<p><a class="btn ghost" href="request.html?service=${encodeURIComponent(s.id)}">Request ${s.name.toLowerCase()}</a></p>` : ""}</li>`).join("");
}

// ---------- availability ----------
const overrides = {}, busy = {};
let availLoaded = false, availFailed = false;
function toKey(raw) {
  raw = (raw || "").trim();
  const iso = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return `${iso[1]}-${pad(iso[2])}-${pad(iso[3])}`;
  const m = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? `${m[3]}-${pad(m[1])}-${pad(m[2])}` : null;
}
function csvRow(line) { const o = []; let cur = "", q = false;
  for (const ch of line) { if (ch === '"') q = !q; else if (ch === "," && !q) { o.push(cur.trim()); cur = ""; } else cur += ch; }
  o.push(cur.trim()); return o; }
const note = d => (overrides[key(d)] || {}).n || "";
const busyText = d => (busy[key(d)] || []).join(", ");
async function loadAvail() {
  if (!C.sheetCsvUrl) { availLoaded = true; return; }
  try {
    const r = await fetch(C.sheetCsvUrl, { cache: "no-store" });
    if (!r.ok) throw 0;
    const txt = await r.text();
    for (const k in overrides) delete overrides[k];
    for (const k in busy) delete busy[k];
    availFailed = false;
    txt.split(/\r?\n/).forEach(line => {
      const [d, s, n] = csvRow(line), k = toKey(d);
      if (k && s && s.toLowerCase().startsWith("b")) (busy[k] = busy[k] || []).push(n || "part of the day");
      else if (k && s) overrides[k] = { s: s.toLowerCase().startsWith("a") ? "ok" : "no", n: n || "" };
    });
  } catch { availFailed = true; }
  availLoaded = true;
}
function status(d) {
  const t = today(), max = new Date(t); max.setDate(t.getDate() + C.bookAheadDays);
  if (d < t) return "past";
  if (d > max) return "no";
  const o = overrides[key(d)];
  if (o) return o.s;
  if (busy[key(d)]) return "ok";
  return C.availableWeekdays.includes(d.getDay()) ? "ok" : "no";
}

async function calendar(el) {
  await loadAvail();
  let sel = ""; const t = today(); let m = new Date(t.getFullYear(), t.getMonth(), 1);
  const last = new Date(t.getFullYear(), t.getMonth(), 1); last.setDate(1);
  const maxM = new Date(t); maxM.setDate(t.getDate() + C.bookAheadDays);
  const detail = () => {
    if (!sel) return '<p class="note">Tap a day to see when I’m free.</p>';
    const [y, mo, dd] = sel.split("-").map(Number), d = new Date(y, mo - 1, dd), n = esc(note(d)), b = esc(busyText(d));
    const when = d.toLocaleDateString("default", { weekday: "long", month: "long", day: "numeric" });
    return status(d) === "ok"
      ? `<p><strong>${when}</strong> is available${n ? ": " + n : ""}.</p>${b ? `<p>Busy: ${b}. Other times are open, and you can still request one.</p>` : ""}<a class="btn" href="request.html?date=${sel}">${b ? "Request another time" : "Request this day"}</a>`
      : `<p><strong>${when}</strong> is unavailable${n ? " (" + n + ")" : ""}.</p>`;
  };
  const render = () => {
    const first = m.getDay(), days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    let cells = ["S","M","T","W","T","F","S"].map(x => `<div class="dow">${x}</div>`).join("") + "<div></div>".repeat(first);
    for (let i = 1; i <= days; i++) {
      const d = new Date(m.getFullYear(), m.getMonth(), i), s = status(d);
      cells += s === "past" ? `<div class="day past">${i}</div>`
        : `<button class="day ${s}${s === "ok" && busyText(d) ? " part" : ""}${sel === key(d) ? " sel" : ""}" data-k="${key(d)}" aria-label="${d.toDateString()}, ${s === "ok" ? (busyText(d) ? "busy at some times, still open to request" : "available") : "unavailable"}">${i}</button>`;
    }
    el.innerHTML = `<div class="cal-head"><button aria-label="Previous month" id="pm">‹</button><h3>${m.toLocaleString("default",{month:"long",year:"numeric"})}</h3><button aria-label="Next month" id="nm">›</button></div><div class="grid">${cells}</div>
    <div class="legend"><span><i style="background:rgba(163,173,145,.55)"></i>Available</span><span><i class="lp"></i>Busy</span><span><i style="background:#D9D5C7"></i>Unavailable</span></div><div class="detail">${detail()}</div>
    ${availFailed ? '<p class="note" style="margin-top:1rem">Couldn’t load the latest updates. Send a request and I’ll confirm the day.</p>' : ""}`;
    $("#pm").disabled = m <= last;
    $("#nm").disabled = new Date(m.getFullYear(), m.getMonth() + 1, 1) > maxM;
    $("#pm").onclick = () => { m = new Date(m.getFullYear(), m.getMonth() - 1, 1); render(); };
    $("#nm").onclick = () => { m = new Date(m.getFullYear(), m.getMonth() + 1, 1); render(); };
    el.querySelectorAll("button.day").forEach(b => b.onclick = () => { sel = b.dataset.k; render(); el.querySelector(`[data-k="${sel}"]`).focus(); });
  };
  render();
  const refresh = async () => {
    if (document.hidden) return;
    const before = JSON.stringify([overrides, busy, availFailed]);
    await loadAvail();
    if (JSON.stringify([overrides, busy, availFailed]) !== before) render();
  };
  setInterval(refresh, 180000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
}
const calEl = $("#calendar"); if (calEl) calendar(calEl);

// ---------- request form ----------
const form = $("#req");
if (form) {
  const q = new URLSearchParams(location.search);
  form.service.innerHTML = '<option value="">Choose a service</option>' + C.services.map(s => `<option>${s.id}</option>`).join("");
  form.time.innerHTML = C.times.map(t => `<option>${t}</option>`).join("");
  if (q.get("service")) form.service.value = q.get("service");
  form.date.min = key(today());
  if (q.get("date")) form.date.value = q.get("date");
  const msg = $("#msg");
  const say = (t, err) => { msg.textContent = t; msg.className = err ? "err" : ""; };
  const dateOk = () => { if (!form.date.value) return true; const [y,mo,d] = form.date.value.split("-").map(Number); return status(new Date(y, mo-1, d)) === "ok"; };
  const showHint = () => { const h = $("#hint"); h.textContent = ""; if (!form.date.value || !dateOk()) return;
    const [y, mo, d] = form.date.value.split("-").map(Number), dt = new Date(y, mo - 1, d), n = note(dt), b = busyText(dt);
    h.textContent = [n && "Hours that day: " + n, b && "Busy: " + b + " (other times are open)"].filter(Boolean).join(". "); };
  loadAvail().then(() => { showHint(); if (availFailed) say("The calendar couldn’t load, so this day may be taken. You can still send a request and I’ll check.", true); else if (!dateOk()) say("That day isn’t available. Please pick a day marked available on the calendar.", true); });
  form.date.addEventListener("change", showHint);
  form.date.addEventListener("change", () => say(dateOk() ? "" : "That day isn’t available. Please pick another, or see the calendar.", !dateOk()));

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    await loadAvail();
    if (!dateOk()) { say("That day isn’t available. Please pick another.", true); return; }
    if (C.web3formsKey.startsWith("PASTE")) { say("The form isn’t connected yet. Add your Web3Forms key in config.js.", true); return; }
    const btn = form.querySelector("button[type=submit]"); btn.disabled = true; say("Sending…");
    const data = Object.fromEntries(new FormData(form));
    Object.assign(data, { access_key: C.web3formsKey, from_name: C.name,
      subject: `New request: ${data.service} on ${data.date}` });
    try {
      const r = await fetch("https://api.web3forms.com/submit", { method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
      const j = await r.json();
      if (!j.success) throw 0;
      form.outerHTML = `<div class="thanks"><h2>Request received</h2><p>Thank you! Your day isn’t booked yet. I’ll reply by email or text to confirm.</p><a class="btn ghost" href="index.html">Back to home</a></div>`;
    } catch { say(`Something went wrong. Please try again, or text ${C.phone}.`, true); btn.disabled = false; }
  });
}
