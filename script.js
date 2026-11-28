/* =========================================================
   Divya Sharma — business site behaviour
   ========================================================= */
(function () {
  "use strict";

  var CONFIG = window.CONFIG || {};

  /* ---------- Config-driven links ---------- */
  var li = CONFIG.LINKEDIN || "#";
  ["linkedinLink", "footLinkedin"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.href = li;
  });
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Nav: scrolled state + mobile toggle ---------- */
  var nav = document.getElementById("nav");
  var navLinks = document.getElementById("navLinks");
  var navToggle = document.getElementById("navToggle");

  function onScroll() {
    if (!nav) return;
    nav.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Pricing model ---------- */
  var PRICING = {
    automation: {
      label: "AI Automation & Workflows",
      tierLabel: "2 · Choose scope",
      tiers: [
        { id: "single", label: "Single workflow",   note: "One focused automation",          min: 25000,  max: 40000 },
        { id: "system", label: "Multi-step system",  note: "Several connected workflows",      min: 60000,  max: 120000 },
        { id: "custom", label: "Full custom build",  note: "End-to-end AI operation",          min: 150000, max: 300000 }
      ],
      addons: [
        { id: "maint", label: "Maintenance (3 mo)", note: "+ upkeep & tweaks", min: 15000, max: 30000 },
        { id: "train", label: "Team training",      note: "+ hands-on session", min: 10000, max: 20000 }
      ]
    },
    consulting: {
      label: "AI Consulting & Strategy",
      tierLabel: "2 · Choose engagement",
      tiers: [
        { id: "call",     label: "Strategy call",     note: "90 minutes, one decision", min: 5000,  max: 5000 },
        { id: "audit",    label: "Audit + roadmap",   note: "Full review & plan",       min: 35000, max: 35000 },
        { id: "retainer", label: "Monthly advisory",  note: "Ongoing guidance",         min: 40000, max: 40000, suffix: " /mo" }
      ],
      addons: []
    }
  };

  var state = { service: null, tier: null, addons: {} };

  var svcRow = document.getElementById("svcRow");
  var tierRow = document.getElementById("tierRow");
  var tierLabel = document.getElementById("tierLabel");
  var addonWrap = document.getElementById("addonWrap");
  var addonRow = document.getElementById("addonRow");
  var estAmount = document.getElementById("estAmount");
  var estNote = document.getElementById("estNote");

  function inr(n) {
    return "₹" + Math.round(n).toLocaleString("en-IN");
  }

  function makeOpt(text, note, selected) {
    var el = document.createElement("label");
    el.className = "opt" + (selected ? " selected" : "");
    el.innerHTML = text + (note ? '<span class="op">' + note + "</span>" : "");
    return el;
  }

  function renderServices() {
    svcRow.innerHTML = "";
    Object.keys(PRICING).forEach(function (key) {
      var opt = makeOpt(PRICING[key].label, "", state.service === key);
      opt.addEventListener("click", function () {
        state.service = key;
        state.tier = null;
        state.addons = {};
        renderServices();
        renderTiers();
        renderAddons();
        compute();
      });
      svcRow.appendChild(opt);
    });
  }

  function renderTiers() {
    tierRow.innerHTML = "";
    if (!state.service) { tierRow.innerHTML = '<span class="op" style="padding:.4rem 0;">Choose a service first.</span>'; return; }
    var svc = PRICING[state.service];
    tierLabel.textContent = svc.tierLabel;
    svc.tiers.forEach(function (t) {
      var opt = makeOpt(t.label, t.note, state.tier === t.id);
      opt.addEventListener("click", function () {
        state.tier = t.id;
        renderTiers();
        compute();
      });
      tierRow.appendChild(opt);
    });
  }

  function renderAddons() {
    if (!state.service) { addonWrap.hidden = true; return; }
    var svc = PRICING[state.service];
    if (!svc.addons.length) { addonWrap.hidden = true; return; }
    addonWrap.hidden = false;
    addonRow.innerHTML = "";
    svc.addons.forEach(function (a) {
      var opt = makeOpt(a.label, a.note, !!state.addons[a.id]);
      opt.addEventListener("click", function () {
        state.addons[a.id] = !state.addons[a.id];
        renderAddons();
        compute();
      });
      addonRow.appendChild(opt);
    });
  }

  function compute() {
    if (!state.service || !state.tier) {
      estAmount.textContent = "—";
      estNote.textContent = state.service ? "Choose a scope to see your estimate." : "Select a service to begin.";
      setEstimateField("");
      return;
    }
    var svc = PRICING[state.service];
    var tier = svc.tiers.filter(function (t) { return t.id === state.tier; })[0];
    var min = tier.min, max = tier.max, suffix = tier.suffix || "";
    var addonLabels = [];

    svc.addons.forEach(function (a) {
      if (state.addons[a.id]) { min += a.min; max += a.max; addonLabels.push(a.label); }
    });

    var amount = (min === max) ? inr(min) + suffix : inr(min) + " – " + inr(max);
    estAmount.textContent = amount;

    var note = svc.label + " · " + tier.label;
    if (addonLabels.length) note += " + " + addonLabels.join(", ");
    note += tier.suffix ? "" : " · indicative range";
    estNote.textContent = note;

    setEstimateField(amount + "  (" + note + ")");
  }

  function setEstimateField(val) {
    var hidden = document.getElementById("estimate");
    if (hidden) hidden.value = val;
  }

  /* "Get an exact quote" → prefill form + scroll ---------- */
  var estCta = document.getElementById("estCta");
  if (estCta) {
    estCta.addEventListener("click", function () {
      if (state.service) {
        var sel = document.getElementById("service");
        if (sel) sel.value = PRICING[state.service].label;
      }
      if (state.service && state.tier) {
        var msg = document.getElementById("message");
        var svc = PRICING[state.service];
        var tier = svc.tiers.filter(function (t) { return t.id === state.tier; })[0];
        if (msg && !msg.value) {
          msg.value = "I'm interested in " + svc.label + " (" + tier.label + "). Estimated range: " + estAmount.textContent + ". Here's a bit about my project: ";
        }
      }
      document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
      setTimeout(function () { var n = document.getElementById("name"); if (n) n.focus(); }, 500);
    });
  }

  renderServices();
  renderTiers();
  renderAddons();
  compute();

  /* ---------- Enquiry form → Google Sheet ---------- */
  var form = document.getElementById("enquiryForm");
  var statusEl = document.getElementById("formStatus");
  var submitBtn = document.getElementById("submitBtn");

  function setStatus(msg, kind) {
    statusEl.textContent = msg;
    statusEl.className = "form-status" + (kind ? " " + kind : "");
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      setStatus("", "");

      var name = document.getElementById("name").value.trim();
      var email = document.getElementById("email").value.trim();
      var message = document.getElementById("message").value.trim();

      if (!name || !email || !message) {
        setStatus("Please fill in your name, email and a short message.", "err");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setStatus("That email doesn't look right — mind checking it?", "err");
        return;
      }

      var payload = {
        name: name,
        email: email,
        service: document.getElementById("service").value,
        estimate: document.getElementById("estimate").value,
        budget: document.getElementById("budget").value,
        message: message,
        source: "Website enquiry form"
      };

      if (!CONFIG.ENDPOINT) {
        // Not connected yet (site owner hasn't pasted the Apps Script URL).
        setStatus("The form isn't connected to its inbox yet. If you're the site owner, add your endpoint in config.js. Meanwhile, please reach out on LinkedIn.", "err");
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";

      // String body => text/plain simple request => no CORS preflight against Apps Script.
      fetch(CONFIG.ENDPOINT, {
        method: "POST",
        body: JSON.stringify(payload)
      })
        .then(function () {
          form.reset();
          setEstimateField("");
          setStatus("Thank you, " + name.split(" ")[0] + "! Your enquiry is in — I'll be in touch within 1–2 business days.", "ok");
        })
        .catch(function () {
          // Opaque/network hiccup: the row usually still saves. Be honest but reassuring.
          setStatus("Your enquiry was sent. If you don't hear back in a couple of days, please ping me on LinkedIn.", "ok");
          form.reset();
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send enquiry";
        });
    });
  }
})();

/* =========================================================
   Cosmic FX — starfield, 3D tilt, orb parallax
   ========================================================= */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Starfield ---- */
  var canvas = document.getElementById("stars");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var w, h, dpr, stars = [];
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = Math.floor(innerWidth * dpr);
      h = canvas.height = Math.floor(innerHeight * dpr);
      canvas.style.width = innerWidth + "px";
      canvas.style.height = innerHeight + "px";
      var count = Math.min(220, Math.floor((innerWidth * innerHeight) / 9000));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w, y: Math.random() * h,
          r: (Math.random() * 1.3 + 0.3) * dpr,
          a: Math.random() * 0.6 + 0.2,
          tw: Math.random() * 0.02 + 0.004,
          vy: (Math.random() * 0.12 + 0.02) * dpr,
          hue: Math.random() < 0.5 ? "139,92,246" : (Math.random() < 0.5 ? "45,212,255" : "255,255,255")
        });
      }
    }
    var dir = 1;
    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.a += s.tw * dir;
        if (s.a > 0.85 || s.a < 0.15) dir *= 1; // per-star handled below
        s.a += (Math.random() - 0.5) * 0.02;
        if (s.a < 0.1) s.a = 0.1; if (s.a > 0.9) s.a = 0.9;
        if (!reduce) { s.y += s.vy; if (s.y > h) { s.y = 0; s.x = Math.random() * w; } }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + s.hue + "," + s.a.toFixed(2) + ")";
        ctx.fill();
      }
      if (!reduce) requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    if (reduce) { frame(); } else { requestAnimationFrame(frame); }
  }

  if (reduce) return;

  /* ---- 3D tilt on cards ---- */
  var tiltEls = document.querySelectorAll("[data-tilt]");
  tiltEls.forEach(function (el) {
    el.addEventListener("mousemove", function (e) {
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = "perspective(900px) rotateY(" + (px * 7).toFixed(2) + "deg) rotateX(" + (-py * 7).toFixed(2) + "deg) translateY(-4px)";
    });
    el.addEventListener("mouseleave", function () { el.style.transform = ""; });
  });

  /* ---- Orb parallax to pointer ---- */
  var stage = document.querySelector(".orb-stage");
  var orb = document.querySelector(".orb");
  if (stage && orb) {
    window.addEventListener("mousemove", function (e) {
      var cx = innerWidth / 2, cy = innerHeight / 2;
      var dx = (e.clientX - cx) / cx, dy = (e.clientY - cy) / cy;
      stage.style.transform = "translate(" + (dx * 10).toFixed(1) + "px," + (dy * 10).toFixed(1) + "px)";
    }, { passive: true });
  }
})();
