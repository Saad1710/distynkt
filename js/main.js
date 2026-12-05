/* ============================================================
   DISTYNKT site settings. Edit these three lines only.
   email:        your real email, e.g. "hello@distynkt.com"
   instagram:    your handle without the @, e.g. "distynkt"
   formEndpoint: your Formspree form link. Leave empty to have
                 forms open the visitor's email app instead.
   ============================================================ */
const CONFIG = {
  email: "distynkt17@gmail.com",
  instagram: "distinkt_studio",
  formEndpoint: "https://formspree.io/f/moewaepq"
};

(function () {
  document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

  /* Contact details */
  document.querySelectorAll("[data-email]").forEach(el => {
    if (CONFIG.email) { el.href = "mailto:" + CONFIG.email; el.textContent = CONFIG.email; }
    else (el.closest("[data-hide-empty]") || el).remove();
  });
  document.querySelectorAll("[data-instagram]").forEach(el => {
    const h = CONFIG.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//, "").split(/[/?#]/)[0].replace(/^@/, "");
    if (h) { el.href = "https://www.instagram.com/" + h + "/"; el.textContent = "@" + h; el.target = "_blank"; el.rel = "noopener"; }
    else (el.closest("[data-hide-empty]") || el).remove();
  });

  /* Logo fallback until assets/logo.png exists */
  document.querySelectorAll(".logo img").forEach(img => {
    const swap = () => { const t = document.createElement("span"); t.className = "logo-temp"; t.textContent = "DISTYNKT"; img.replaceWith(t); };
    img.addEventListener("error", swap);
    if (img.complete && !img.naturalWidth) swap();
  });

  /* Mobile menu */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");
  if (toggle && nav) toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
    toggle.textContent = open ? "Close" : "Menu";
  });

  /* Optional videos */
  document.querySelectorAll("video[data-optional]").forEach(v => {
    const box = v.closest("[data-media]") || v.parentElement;
    const miss = () => box.classList.add("is-missing");
    v.addEventListener("error", miss);
    if (v.error || v.networkState === 3) miss();
  });

  /* Live audit window on the home page */
  const win = document.querySelector("[data-audit]");
  if (win) {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const data = [
      { task: "Check Glow Clinic's Instagram the way a new client would.", list: ["Bio and link", "Last nine posts", "Highlights", "Reels"],
        flag: "Instagram findings ready", big: "4 fixes found", text: "The bio says what, not where. Three styles in nine posts. Seven highlights where five would answer more.", chips: ["Bio", "Grid", "Highlights"] },
      { task: "Check the first screen and booking on a phone.", list: ["First screen", "Book button", "Speed", "Treatment pages"],
        flag: "Website findings ready", big: "2 quick fixes", text: "The book button sits below the fold on a phone. Large images slow the first load.", chips: ["Booking", "Speed"] },
      { task: "Check the mix of last month's posts.", list: ["Education", "Client stories", "Results", "Client words"],
        flag: "Content findings ready", big: "1 gap found", text: "Mostly procedure posts. Add posts that answer questions before people book.", chips: ["Education", "Stories"] }
    ];
    const $ = s => win.querySelector(s);
    const tabs = [...win.querySelectorAll("[data-i]")];
    let idx = 0, timers = [], auto = !reduce;
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const run = i => {
      clear(); idx = i; const d = data[i];
      tabs.forEach((t, n) => t.setAttribute("aria-selected", n === i ? "true" : "false"));
      $("[data-list]").innerHTML = d.list.map(x => "<li>" + x + "</li>").join("");
      $("[data-flag]").textContent = d.flag; $("[data-big]").textContent = d.big; $("[data-text]").textContent = d.text;
      $("[data-chips]").innerHTML = d.chips.map(x => '<span class="chip">' + x + "</span>").join("");
      const items = [...win.querySelectorAll("[data-list] li")], out = $("[data-result]"), type = $("[data-type]");
      if (reduce) { type.textContent = d.task; items.forEach(li => li.classList.add("done")); out.classList.remove("out"); return; }
      out.classList.add("out"); type.textContent = "";
      let c = 0;
      const step = () => { type.textContent = d.task.slice(0, ++c); if (c < d.task.length) later(step, 28); else tick(0); };
      const tick = n => { if (n < items.length) { items[n].classList.add("done"); later(() => tick(n + 1), 380); } else { out.classList.remove("out"); if (auto) later(() => run((idx + 1) % data.length), 4200); } };
      later(step, 300);
    };
    tabs.forEach((t, n) => t.addEventListener("click", () => { auto = false; run(n); }));
    run(0);
  }

  /* Two step form */
  document.querySelectorAll("form[data-steps]").forEach(form => {
    const steps = [...form.querySelectorAll(".step")];
    const marks = [...form.querySelectorAll(".stepper span")];
    const show = n => {
      steps.forEach((s, i) => s.hidden = i !== n);
      marks.forEach((m, i) => m.classList.toggle("on", i <= n));
      const f = steps[n].querySelector("input"); if (f) f.focus({ preventScroll: true });
    };
    const valid = s => [...s.querySelectorAll("input,textarea")].every(f => f.reportValidity());
    form.querySelectorAll("[data-next]").forEach(b => b.addEventListener("click", () => {
      const i = steps.indexOf(b.closest(".step")); if (valid(steps[i])) show(i + 1);
    }));
    form.querySelectorAll("[data-back]").forEach(b => b.addEventListener("click", () => show(steps.indexOf(b.closest(".step")) - 1)));
    steps.slice(0, -1).forEach(s => s.addEventListener("keydown", e => {
      if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); s.querySelector("[data-next]").click(); }
    }));
    form.addEventListener("reset", () => setTimeout(() => show(0), 0));
  });

  /* Sending */
  document.querySelectorAll("form[data-form]").forEach(form => {
    const status = form.querySelector(".form-status");
    const say = t => { if (status) status.textContent = t; };
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (form.querySelector('[name="_gotcha"]').value) return;
      if (CONFIG.formEndpoint) {
        say("Sending...");
        try {
          const res = await fetch(CONFIG.formEndpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
          if (!res.ok) throw new Error();
          form.reset(); say(form.dataset.thanks);
        } catch (err) { say("This did not send. Check your connection and try again."); }
      } else if (CONFIG.email) {
        const lines = [];
        form.querySelectorAll("input,textarea").forEach(f => {
          if (!f.name || f.name.startsWith("_") || !f.value) return;
          const l = form.querySelector('label[for="' + f.id + '"]');
          lines.push((l ? l.childNodes[0].textContent.trim() : f.name) + ": " + f.value);
        });
        location.href = "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent(form.dataset.subject) + "&body=" + encodeURIComponent(lines.join("\n"));
        say("Your email app should open now. Press send to finish.");
      } else {
        say("This form is not connected yet.");
      }
    });
  });
})();
