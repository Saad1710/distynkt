/* ============================================================
   DISTYNKT site settings. Edit these three lines only.
   email:        your real email, e.g. "hello@distynkt.com"
   instagram:    your handle without the @, e.g. "distynkt"
   formEndpoint: a Formspree (or similar) form URL. Leave empty to
                 have forms open the visitor's email app instead.
   ============================================================ */
const CONFIG = {
  email: "distynkt17@gmail.com",
  instagram: "https://www.instagram.com/distinkt_studio?xtok=MXNxdHdmeDU4bmxzdg==",
  formEndpoint: "https://formspree.io/f/moewaepq"
};

(function () {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Year */
  document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

  /* Contact details from CONFIG */
  document.querySelectorAll("[data-email]").forEach(el => {
    if (CONFIG.email) { el.href = "mailto:" + CONFIG.email; el.textContent = CONFIG.email; }
    else { (el.closest("[data-hide-empty]") || el).remove(); }
  });
  document.querySelectorAll("[data-instagram]").forEach(el => {
    const h = CONFIG.instagram.replace(/^@/, "");
    if (h) { el.href = "https://www.instagram.com/" + h + "/"; el.textContent = "@" + h; el.target = "_blank"; el.rel = "noopener"; }
    else { (el.closest("[data-hide-empty]") || el).remove(); }
  });

  /* Mobile nav */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
      toggle.textContent = open ? "Close" : "Menu";
    });
  }

  /* Header line on scroll */
  const header = document.querySelector(".site-header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Soft fades */
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add("in"));
  }

  /* Gentle parallax */
  const para = document.querySelectorAll("[data-parallax]");
  if (para.length && !reduced) {
    let ticking = false;
    const move = () => {
      para.forEach(el => {
        const r = el.getBoundingClientRect();
        const shift = (r.top + r.height / 2 - window.innerHeight / 2) * -0.06;
        el.style.transform = "translate3d(0," + shift.toFixed(1) + "px,0)";
      });
      ticking = false;
    };
    window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(move); ticking = true; } }, { passive: true });
    move();
  }

  /* Videos: hide the player if the file is not uploaded yet */
  document.querySelectorAll("video[data-optional]").forEach(v => {
    const box = v.closest("[data-media]") || v.parentElement;
    const miss = () => box.classList.add("is-missing");
    v.addEventListener("error", miss);
    if (v.error || v.networkState === 3) miss();
  });

  /* Logo: until /assets/logo.png is uploaded, show a temporary text mark */
  document.querySelectorAll(".logo img").forEach(img => {
    const swap = () => { const t = document.createElement("span"); t.className = "logo-temp"; t.textContent = "DISTYNKT"; img.replaceWith(t); };
    img.addEventListener("error", swap);
    if (img.complete && !img.naturalWidth) swap();
  });

  /* Nine post check */
  const check = document.querySelector("[data-check]");
  if (check) {
    const qs = [...check.querySelectorAll(".check-q")];
    const tiles = [...check.querySelectorAll(".tile")];
    const order = [4, 0, 8, 2, 6, 1, 3, 5, 7];
    const out = check.querySelector("[data-check-result]");
    const answers = new Array(qs.length).fill(null);
    const msgs = [
      "This is very common, and very fixable. Start with your bio, then look at your last nine posts.",
      "This is very common, and very fixable. Start with your bio, then look at your last nine posts.",
      "A good base. A few small fixes would make your page feel like one clinic.",
      "A good base. A few small fixes would make your page feel like one clinic.",
      "Your page is close. An audit can find the small things that are hard to see from the inside.",
      "Your page is in good shape. An audit can still show you what new visitors notice first."
    ];
    qs.forEach((q, i) => {
      q.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
        q.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", "true");
        answers[i] = b.dataset.answer === "yes";
        const yes = answers.filter(Boolean).length;
        const calm = Math.round(yes / qs.length * tiles.length);
        tiles.forEach(t => t.classList.remove("calm"));
        order.slice(0, calm).forEach(n => tiles[n] && tiles[n].classList.add("calm"));
        if (answers.every(a => a !== null)) {
          out.innerHTML = "<p><strong>You said yes to " + yes + " of " + qs.length + ".</strong> " + msgs[yes] + "</p>" +
            '<div class="btn-row"><a class="btn" href="free-audit.html">Get your free audit</a><a class="text-link" href="learn.html">Read the lessons</a></div>';
        } else {
          out.innerHTML = "<p>Answer all five to see where your page stands.</p>";
        }
      }));
    });
  }

  /* Tabs in the sample report */
  document.querySelectorAll("[data-tabs]").forEach(box => {
    const tabs = box.querySelectorAll("[data-tab]");
    tabs.forEach(t => t.addEventListener("click", () => {
      tabs.forEach(x => x.setAttribute("aria-selected", x === t ? "true" : "false"));
      box.querySelectorAll("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== t.dataset.tab);
    }));
  });

  /* Two step forms */
  document.querySelectorAll("form[data-steps]").forEach(form => {
    const steps = [...form.querySelectorAll(".step")];
    const dots = [...form.querySelectorAll(".stepper span")];
    const show = n => {
      steps.forEach((s, i) => s.hidden = i !== n);
      dots.forEach((d, i) => d.classList.toggle("is-on", i <= n));
      const first = steps[n].querySelector("input");
      if (first) first.focus({ preventScroll: true });
    };
    const valid = s => [...s.querySelectorAll("input,textarea")].every(f => f.reportValidity());
    form.querySelectorAll("[data-next]").forEach(b => b.addEventListener("click", () => {
      const i = steps.indexOf(b.closest(".step"));
      if (valid(steps[i])) show(i + 1);
    }));
    form.querySelectorAll("[data-back]").forEach(b => b.addEventListener("click", () => show(steps.indexOf(b.closest(".step")) - 1)));
    steps.slice(0, -1).forEach(s => s.addEventListener("keydown", e => {
      if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); s.querySelector("[data-next]").click(); }
    }));
    form.addEventListener("reset", () => setTimeout(() => show(0), 0));
  });

  /* Forms */
  document.querySelectorAll("form[data-form]").forEach(form => {
    const status = form.querySelector(".form-status");
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (form.querySelector('[name="_gotcha"]').value) return;
      const data = new FormData(form);
      const say = t => { if (status) status.textContent = t; };
      if (CONFIG.formEndpoint) {
        say("Sending...");
        try {
          const res = await fetch(CONFIG.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
          if (!res.ok) throw new Error();
          form.reset();
          say(form.dataset.thanks || "Thank you. We will be in touch soon.");
        } catch (err) {
          say("Something went wrong. Please try again, or message us on Instagram.");
        }
      } else if (CONFIG.email) {
        const lines = [];
        form.querySelectorAll("input,textarea").forEach(f => {
          if (!f.name || f.name.startsWith("_") || !f.value) return;
          const l = form.querySelector('label[for="' + f.id + '"]');
          lines.push((l ? l.textContent : f.name) + ": " + f.value);
        });
        const subject = encodeURIComponent(form.dataset.subject || "Website enquiry");
        location.href = "mailto:" + CONFIG.email + "?subject=" + subject + "&body=" + encodeURIComponent(lines.join("\n"));
        say("Your email app should open now. Press send and we will take it from there.");
      } else {
        say("This form is not connected yet. Please check back soon.");
      }
    });
  });
})();
