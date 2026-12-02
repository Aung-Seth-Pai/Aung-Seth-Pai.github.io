/* Theme toggle and contact menu, shared by every page. */
(() => {
  const EMAIL = "aungsethpai@gmail.com";
  const LINKEDIN = "https://www.linkedin.com/in/aung-seth-pai";
  const root = document.documentElement;

  /* ---------- theme ---------- */
  function setTheme(t) {
    root.dataset.theme = t;
    try { localStorage.setItem("theme", t); } catch (e) { /* storage blocked: theme still applies for this visit */ }
    document.querySelectorAll(".theme-toggle").forEach(b => {
      b.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
      b.setAttribute("aria-pressed", String(t === "dark"));
    });
    document.dispatchEvent(new CustomEvent("themechange", { detail: t }));
  }
  document.querySelectorAll(".theme-toggle").forEach(b =>
    b.addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark")));
  setTheme(root.dataset.theme === "dark" ? "dark" : "light");

  /* ---------- contact menu ---------- */
  const pop = document.createElement("div");
  pop.className = "contact-pop";
  pop.id = "contact-pop";
  pop.hidden = true;
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", "Contact");
  pop.innerHTML = `
    <p class="cp-label">Email</p>
    <p class="cp-mail">${EMAIL}</p>
    <div class="cp-row">
      <button type="button" class="cp-copy">Copy email</button>
      <a href="${LINKEDIN}">LinkedIn</a>
    </div>`;
  document.body.appendChild(pop);
  const copyBtn = pop.querySelector(".cp-copy");
  let opener = null;

  function place(btn) {
    const r = btn.getBoundingClientRect();
    const w = pop.offsetWidth;
    let left = r.left + window.scrollX;
    const maxLeft = window.scrollX + document.documentElement.clientWidth - w - 16;
    left = Math.max(window.scrollX + 16, Math.min(left, maxLeft));
    pop.style.left = left + "px";
    pop.style.top = (r.bottom + window.scrollY + 8) + "px";
  }
  function open(btn) {
    opener = btn;
    pop.hidden = false;
    place(btn);
    document.querySelectorAll("[data-contact]").forEach(b => b.setAttribute("aria-expanded", String(b === btn)));
    copyBtn.focus();
  }
  function close(returnFocus) {
    if (pop.hidden) return;
    pop.hidden = true;
    document.querySelectorAll("[data-contact]").forEach(b => b.setAttribute("aria-expanded", "false"));
    if (returnFocus && opener) opener.focus();
  }

  document.querySelectorAll("[data-contact]").forEach(b => {
    b.setAttribute("aria-haspopup", "dialog");
    b.setAttribute("aria-controls", "contact-pop");
    b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", e => {
      e.stopPropagation();
      if (!pop.hidden && opener === b) close(false); else open(b);
    });
  });
  document.addEventListener("click", e => { if (!pop.contains(e.target)) close(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(true); });
  window.addEventListener("resize", () => { if (!pop.hidden && opener) place(opener); });

  /* Copies only when the visitor presses "Copy email". */
  copyBtn.addEventListener("click", async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(EMAIL); ok = true; }
    catch (e) {
      const sel = window.getSelection(), range = document.createRange();
      range.selectNodeContents(pop.querySelector(".cp-mail"));
      sel.removeAllRanges(); sel.addRange(range);
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    }
    copyBtn.textContent = ok ? "Copied" : "Press Ctrl+C to copy";
    copyBtn.classList.toggle("done", ok);
    setTimeout(() => { copyBtn.textContent = "Copy email"; copyBtn.classList.remove("done"); }, 2000);
  });
})();

/* Links to other sites (GitHub, LinkedIn, Data Studio, Tableau) open in a new tab. */
document.querySelectorAll('a[href^="http"]').forEach(a => {
  if (new URL(a.href).host !== location.host) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
});

/* Analytics labels for Umami: it records a click on any element that has data-umami-event. */
(function () {
  const page = location.pathname;
  const tag = (el, name, data) => {
    el.setAttribute("data-umami-event", name);
    for (const [k, v] of Object.entries(data)) el.setAttribute("data-umami-event-" + k, v);
  };
  document.querySelectorAll("a[href]").forEach(a => {
    const url = new URL(a.getAttribute("href"), location.href);
    if (url.pathname.endsWith(".pdf")) tag(a, "cv-download", { page });
    else if (url.host !== location.host) tag(a, "outbound", { to: url.host + url.pathname.replace(/\/$/, ""), page });
    else if (a.closest("svg") || a.classList.contains("btn") || a.classList.contains("tile"))
      tag(a, "cta", { to: url.pathname + url.hash, via: a.closest("svg") ? "stack" : a.classList.contains("tile") ? "tile" : "button", page });
  });
  document.querySelectorAll("[data-contact]").forEach(b => tag(b, "contact-open", { page }));
  const copy = document.querySelector(".cp-copy");
  if (copy) tag(copy, "copy-email", { page });
})();