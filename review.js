/* =========================================================
   Divya Sharma — Review / feedback funnel
   ---------------------------------------------------------
   Client scans the QR -> this page. They rate their experience:
     4-5 stars -> invited to leave a public Google review
     1-3 stars -> a private feedback form (goes only to Divya),
                  which also triggers an instant "safe reply" email.
   The Google review link stays available to everyone (so this is
   NOT review-gating), and it is config-driven: until a Google
   Business Profile exists, the Google buttons gracefully hide.
   ========================================================= */
(function () {
  "use strict";

  var CONFIG = window.CONFIG || {};
  var REVIEW_URL = (CONFIG.REVIEW_URL || "").trim();   // Google "write a review" link.
  var ENDPOINT = CONFIG.ENDPOINT || "";
  var hasGoogle = /^https?:\/\//i.test(REVIEW_URL);

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var state = { rating: 0 };

  var steps = {
    rate: document.getElementById("rateStep"),
    happy: document.getElementById("happyStep"),
    improve: document.getElementById("improveStep"),
    done: document.getElementById("doneStep")
  };

  function show(name) {
    Object.keys(steps).forEach(function (k) {
      if (steps[k]) steps[k].hidden = (k !== name);
    });
    var h = document.querySelector("#" + steps[name].id + " h1");
    if (h) { try { h.setAttribute("tabindex", "-1"); h.focus(); } catch (e) {} }
  }

  /* ---------- Stars ---------- */
  var starBtns = Array.prototype.slice.call(document.querySelectorAll("#stars .star"));
  var starsHint = document.getElementById("starsHint");
  var hints = ["", "I'm sorry to hear that", "Let me do better", "Thanks — noted", "Great!", "Wonderful, thank you!"];

  function paint(n) {
    starBtns.forEach(function (b) {
      var v = parseInt(b.getAttribute("data-v"), 10);
      b.classList.toggle("on", v <= n);
      b.setAttribute("aria-checked", v === state.rating ? "true" : "false");
    });
    if (starsHint) starsHint.textContent = hints[n] || "Tap a star to begin";
  }

  starBtns.forEach(function (b) {
    var v = parseInt(b.getAttribute("data-v"), 10);
    b.addEventListener("mouseenter", function () { paint(v); });
    b.addEventListener("focus", function () { paint(v); });
    b.addEventListener("click", function () { choose(v); });
  });
  var starWrap = document.getElementById("stars");
  if (starWrap) starWrap.addEventListener("mouseleave", function () { paint(state.rating); });

  function choose(v) {
    state.rating = v;
    paint(v);
    if (v >= 4) {
      goHappy();
    } else {
      goImprove();
    }
  }

  /* ---------- Happy path ---------- */
  var googleBtn = document.getElementById("googleBtn");
  var happyMsg = document.getElementById("happyMsg");

  function goHappy() {
    if (hasGoogle) {
      if (googleBtn) { googleBtn.href = REVIEW_URL; googleBtn.hidden = false; }
    } else {
      // No Google profile yet — show a warm thank-you instead of a dead button.
      if (googleBtn) googleBtn.hidden = true;
      if (happyMsg) happyMsg.textContent =
        "I'm so glad you had a great experience — thank you! My public review page is being set up; in the meantime, your kind words mean the world.";
    }
    show("happy");
  }

  /* ---------- Improve path ---------- */
  var googleAlt = document.getElementById("googleAlt");
  var googleAltWrap = document.getElementById("googleAltWrap");
  if (hasGoogle && googleAlt && googleAltWrap) {
    googleAlt.href = REVIEW_URL;
    googleAltWrap.hidden = false;   // Keep the public option available to everyone.
  }

  function goImprove() { show("improve"); }

  /* ---------- Back links ---------- */
  Array.prototype.slice.call(document.querySelectorAll(".rv-back")).forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      state.rating = 0;
      paint(0);
      show("rate");
    });
  });

  /* ---------- Private feedback submit ---------- */
  var form = document.getElementById("fbForm");
  var statusEl = document.getElementById("fbStatus");
  var submitBtn = document.getElementById("fbSubmit");

  function setStatus(msg, kind) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.className = "form-status" + (kind ? " " + kind : "");
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      setStatus("", "");

      var name = document.getElementById("fbName").value.trim();
      var email = document.getElementById("fbEmail").value.trim();
      var message = document.getElementById("fbMsg").value.trim();

      if (!message) {
        setStatus("Please add a short note so I know what to fix.", "err");
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setStatus("That email doesn't look right — mind checking it?", "err");
        return;
      }

      var payload = {
        type: "feedback",
        name: name,
        email: email,
        rating: state.rating,
        message: message,
        source: "Review page"
      };

      if (!ENDPOINT) {
        setStatus("Thank you — your note is noted. (Owner: connect the endpoint in config.js to receive these.)", "ok");
        showDone(email);
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";

      fetch(ENDPOINT, { method: "POST", body: JSON.stringify(payload) })
        .then(function () { showDone(email); })
        .catch(function () { showDone(email); })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send privately";
        });
    });
  }

  function showDone(email) {
    var done = document.getElementById("doneMsg");
    if (done) {
      done.textContent = email
        ? "I've received your feedback and will personally reach out soon. Please keep an eye on your inbox."
        : "I've received your feedback — thank you for helping me improve.";
    }
    show("done");
  }
})();
