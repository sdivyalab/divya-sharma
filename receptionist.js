/* =========================================================
   Divya Sharma — AI Receptionist (scripted FAQ assistant)
   ---------------------------------------------------------
   A lightweight, dependency-free chat widget that answers the
   most common questions about Divya's services. It runs 100%
   in the browser — no API key, no backend, no cost. Answers
   come from the approved knowledge base below; anything it
   can't match is routed to the enquiry form / LinkedIn.

   To edit answers: change the FAQS array. Each entry has:
     id       — unique key
     label    — short text for the suggestion chip (optional)
     keywords — words/phrases that should trigger this answer
     answer   — HTML shown in the reply bubble
   ========================================================= */
(function () {
  "use strict";

  var CONFIG = window.CONFIG || {};
  var LINKEDIN = CONFIG.LINKEDIN || "#";

  /* ---------- Knowledge base (drafted from the website) ---------- */
  var FAQS = [
    {
      id: "services",
      label: "What do you offer?",
      keywords: ["service", "services", "offer", "do you do", "what do you", "help with", "work", "what can"],
      answer:
        "Divya works with you in two ways:<br>" +
        "<strong>1. AI Automation &amp; Workflows</strong> — custom AI systems that remove repetitive work, from a single smart workflow to a full multi-step operation.<br>" +
        "<strong>2. AI Consulting &amp; Strategy</strong> — a clear, practical roadmap for where AI actually helps your business.<br><br>" +
        "Want a ballpark cost? Try the <a href=\"#estimator\" data-close>instant estimator</a>."
    },
    {
      id: "pricing",
      label: "How much does it cost?",
      keywords: ["price", "pricing", "cost", "how much", "charge", "rate", "fees", "fee", "expensive", "budget", "pay"],
      answer:
        "Here are the indicative ranges:<br>" +
        "<strong>AI Automation</strong> — Single workflow from <strong>₹25,000</strong>; multi-step system ₹60,000–₹1,20,000; full custom build ₹1,50,000–₹3,00,000.<br>" +
        "<strong>AI Consulting</strong> — Strategy call <strong>₹5,000</strong>; audit + roadmap ₹35,000; monthly advisory ₹40,000/mo.<br><br>" +
        "Get a tailored number in seconds with the <a href=\"#estimator\" data-close>project estimator</a>, or <a href=\"#contact\" data-close>send an enquiry</a> for an exact quote."
    },
    {
      id: "automation",
      label: "Tell me about automation",
      keywords: ["automation", "automate", "workflow", "workflows", "agent", "agentic", "integration", "repetitive", "done for you"],
      answer:
        "AI Automation is the <em>done-for-you</em> track: Divya builds AI systems that run quietly in the background — content, research and ops workflows, agentic systems built with modern tools like Claude Code, and integrations across the apps you already use. You also get handover, documentation and optional maintenance.<br><br>" +
        "Starts from <strong>₹25,000</strong> for a single workflow. <a href=\"#contact\" data-close>Start an enquiry →</a>"
    },
    {
      id: "consulting",
      label: "Tell me about consulting",
      keywords: ["consult", "consulting", "strategy", "advice", "advisory", "roadmap", "audit", "not sure", "where to start"],
      answer:
        "AI Consulting &amp; Strategy gives you clarity without the hype: focused strategy calls for a specific decision, a full AI audit of your workflows and tools, a prioritised plain-language adoption roadmap, and optional ongoing monthly advisory.<br><br>" +
        "A strategy call starts at <strong>₹5,000</strong>. <a href=\"#contact\" data-close>Book via the enquiry form →</a>"
    },
    {
      id: "process",
      label: "How does it work?",
      keywords: ["process", "how does it work", "how do we", "steps", "step", "what happens", "stages", "onboard", "start working"],
      answer:
        "Four simple stages:<br>" +
        "<strong>01 Discovery</strong> — we talk through your bottlenecks and what a win looks like.<br>" +
        "<strong>02 Proposal</strong> — a clear scope, timeline and fixed estimate, no surprises.<br>" +
        "<strong>03 Build</strong> — built and refined with you, shipped in practical stages.<br>" +
        "<strong>04 Handover</strong> — a working system, documentation and support to run it confidently."
    },
    {
      id: "timeline",
      label: "How long will it take?",
      keywords: ["how long", "timeline", "time", "turnaround", "duration", "deadline", "fast", "when done", "delivery"],
      answer:
        "Timelines depend on scope — a single workflow is quick to ship, while a full multi-step system is built in practical stages. Divya works in shippable milestones rather than one big reveal, so you see progress early. Share your project in an <a href=\"#contact\" data-close>enquiry</a> and you'll get a concrete timeline in the proposal."
    },
    {
      id: "reply",
      label: "When will I hear back?",
      keywords: ["reply", "respond", "response", "hear back", "get back", "contact me", "how soon", "when will you"],
      answer:
        "Divya reads every enquiry personally and replies within <strong>1–2 business days</strong>. As soon as you submit the form, you'll also get an instant confirmation email so you know it arrived."
    },
    {
      id: "who",
      label: "Who do you work with?",
      keywords: ["who do you work", "clients", "who is this for", "right for me", "small business", "startup", "entrepreneur", "suitable", "fit for"],
      answer:
        "Entrepreneurs, startups and small businesses trying to figure out where AI actually fits. Whether you want a system built for you or a clear plan to follow, both start with understanding your business first."
    },
    {
      id: "about",
      label: "Who is Divya?",
      keywords: ["who is divya", "about", "experience", "background", "qualified", "credentials", "trust", "expert", "yourself"],
      answer:
        "Divya Sharma is an AI Engineer at LAB, founder of Inner Vision Studio and an AI course instructor at SkillPay (incubated at SIIC, IIT-Kanpur). She's trained <strong>5,000+</strong> people across 22+ AI tools and has 500+ hours building and shipping real AI systems — engineering meets teaching."
    },
    {
      id: "getstarted",
      label: "How do I get started?",
      keywords: ["get started", "start", "begin", "book", "hire", "work with you", "next step", "sign up", "contact", "reach", "email you", "talk"],
      answer:
        "Easiest way: fill in the short <a href=\"#contact\" data-close>enquiry form</a> with a bit about your business and what you want to solve — Divya replies within 1–2 business days. Prefer to connect first? Reach out on <a href=\"" + escAttr(LINKEDIN) + "\" target=\"_blank\" rel=\"noopener\">LinkedIn</a>."
    },
    {
      id: "estimate",
      label: "Can I get a quote?",
      keywords: ["quote", "estimate", "estimator", "calculator", "ballpark", "how much roughly", "rough cost"],
      answer:
        "Yes — the <a href=\"#estimator\" data-close>instant estimator</a> gives you a ballpark range in seconds: pick a service and scope, and it shows the investment. For an exact, confirmed quote, <a href=\"#contact\" data-close>send an enquiry</a> and Divya will follow up."
    },
    {
      id: "remote",
      label: "Do you work remotely?",
      keywords: ["remote", "location", "where are you", "based", "online", "in person", "country", "anywhere"],
      answer:
        "Divya works with clients online, so location isn't a barrier. Share your project through the <a href=\"#contact\" data-close>enquiry form</a> and you'll get next steps and a convenient time to talk."
    }
  ];

  var GREETING_KEYS = ["hi", "hello", "hey", "namaste", "hola", "good morning", "good evening", "good afternoon", "yo"];
  var THANKS_KEYS = ["thank", "thanks", "thx", "appreciate", "great", "awesome", "cool", "ok", "okay"];

  var WELCOME =
    "Hi! I'm Divya's assistant 🌿 Ask me about her <strong>services, pricing, process</strong> or " +
    "<strong>how to get started</strong> — or pick a question below.";

  var FALLBACK =
    "I'm not sure I have a ready answer for that one — but Divya will. The quickest way is to " +
    "<a href=\"#contact\" data-close>send a short enquiry</a> (she replies within 1–2 business days), " +
    "or connect on <a href=\"" + escAttr(LINKEDIN) + "\" target=\"_blank\" rel=\"noopener\">LinkedIn</a>. " +
    "You can also ask me about services, pricing or process.";

  /* ---------- Matching ---------- */
  function normalize(s) {
    return " " + String(s || "").toLowerCase().replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim() + " ";
  }

  function scoreFaq(faq, text) {
    var score = 0;
    for (var i = 0; i < faq.keywords.length; i++) {
      var kw = faq.keywords[i].toLowerCase();
      if (kw.indexOf(" ") >= 0) {
        if (text.indexOf(kw) >= 0) score += 3;             // phrase match = strong
      } else if (text.indexOf(" " + kw + " ") >= 0) {
        score += (kw.length > 4 ? 2 : 1);                   // longer words weigh more
      }
    }
    return score;
  }

  function answerFor(raw) {
    var text = normalize(raw);
    var words = text.trim().split(" ");

    // Short pure greeting / thanks get a friendly, non-FAQ reply.
    if (words.length <= 3) {
      if (containsAny(text, GREETING_KEYS)) {
        return "Hello! 👋 Happy to help. Ask me about Divya's services, pricing or process — or tap a suggestion below.";
      }
      if (containsAny(text, THANKS_KEYS)) {
        return "You're welcome! If you'd like to take the next step, just <a href=\"#contact\" data-close>send an enquiry</a> and Divya will be in touch.";
      }
    }

    var best = null, bestScore = 0;
    for (var i = 0; i < FAQS.length; i++) {
      var s = scoreFaq(FAQS[i], text);
      if (s > bestScore) { bestScore = s; best = FAQS[i]; }
    }
    // Terse queries ("cost", "fees", "rate") are often a single short keyword
    // that only scores 1, so accept a single hit for short inputs; keep longer
    // sentences strict to avoid matching on an incidental keyword.
    var threshold = (words.length <= 3) ? 1 : 2;
    return (best && bestScore >= threshold) ? best.answer : FALLBACK;
  }

  function containsAny(text, list) {
    for (var i = 0; i < list.length; i++) {
      if (text.indexOf(" " + list[i] + " ") >= 0) return true;
    }
    return false;
  }

  /* ---------- UI ---------- */
  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root, panel, log, input, launcher, opened = false;

  function build() {
    root = document.createElement("div");
    root.className = "dsbot";
    root.innerHTML =
      '<button class="dsbot-launch" id="dsbotLaunch" aria-label="Open the assistant" aria-expanded="false">' +
        '<span class="dsbot-launch-ic" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7A8.38 8.38 0 0 1 4 11.5 8.5 8.5 0 0 1 12.5 3 8.5 8.5 0 0 1 21 11.5z"/></svg>' +
        '</span>' +
        '<span class="dsbot-launch-label">Ask me</span>' +
      '</button>' +
      '<section class="dsbot-panel" id="dsbotPanel" role="dialog" aria-label="Divya\'s assistant" aria-modal="false" hidden>' +
        '<header class="dsbot-head">' +
          '<div class="dsbot-head-id">' +
            '<span class="dsbot-avatar" aria-hidden="true">DS</span>' +
            '<div><strong>Divya\'s assistant</strong><span class="dsbot-status">Usually answers instantly</span></div>' +
          '</div>' +
          '<button class="dsbot-close" id="dsbotClose" aria-label="Close the assistant">&times;</button>' +
        '</header>' +
        '<div class="dsbot-log" id="dsbotLog" role="log" aria-live="polite" aria-atomic="false"></div>' +
        '<div class="dsbot-chips" id="dsbotChips"></div>' +
        '<form class="dsbot-input" id="dsbotForm">' +
          '<input id="dsbotInput" type="text" autocomplete="off" placeholder="Type your question…" aria-label="Type your question">' +
          '<button type="submit" aria-label="Send">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/></svg>' +
          '</button>' +
        '</form>' +
        '<p class="dsbot-foot">Quick answers · for anything else, <a href="#contact" data-close>send an enquiry</a></p>' +
      '</section>';
    document.body.appendChild(root);

    panel = root.querySelector("#dsbotPanel");
    log = root.querySelector("#dsbotLog");
    input = root.querySelector("#dsbotInput");
    launcher = root.querySelector("#dsbotLaunch");

    launcher.addEventListener("click", toggle);
    root.querySelector("#dsbotClose").addEventListener("click", close);
    root.querySelector("#dsbotForm").addEventListener("submit", onSubmit);
    log.addEventListener("click", onLogClick);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && opened) close();
    });

    renderChips();
  }

  function renderChips() {
    var wrap = root.querySelector("#dsbotChips");
    wrap.innerHTML = "";
    FAQS.filter(function (f) { return f.label; }).slice(0, 5).forEach(function (f) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dsbot-chip";
      b.textContent = f.label;
      b.addEventListener("click", function () { ask(f.label, f.answer); });
      wrap.appendChild(b);
    });
  }

  function toggle() { opened ? close() : open(); }

  function open() {
    if (opened) return;
    opened = true;
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    root.classList.add("open");
    if (!log.childNodes.length) botSay(WELCOME);
    setTimeout(function () { input.focus(); }, prefersReduced ? 0 : 160);
  }

  function close() {
    if (!opened) return;
    opened = false;
    root.classList.remove("open");
    launcher.setAttribute("aria-expanded", "false");
    setTimeout(function () { panel.hidden = true; }, prefersReduced ? 0 : 180);
    launcher.focus();
  }

  function onSubmit(e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q) return;
    input.value = "";
    ask(q, answerFor(q));
  }

  function onLogClick(e) {
    var a = e.target.closest("a[data-close]");
    if (a) close();  // Let the in-page anchor navigate, then tuck the panel away.
  }

  // Ask with a pre-known answer (chips) or computed answer (free text).
  function ask(userText, answerHtml) {
    userSay(userText);
    typing(function () { botSay(answerHtml); });
  }

  function userSay(text) {
    var el = document.createElement("div");
    el.className = "dsbot-msg user";
    el.textContent = text;           // user text is never treated as HTML
    log.appendChild(el);
    scroll();
  }

  function botSay(html) {
    var el = document.createElement("div");
    el.className = "dsbot-msg bot";
    el.innerHTML = html;             // our own trusted strings only
    log.appendChild(el);
    scroll();
  }

  function typing(done) {
    var el = document.createElement("div");
    el.className = "dsbot-msg bot dsbot-typing";
    el.innerHTML = '<span></span><span></span><span></span>';
    log.appendChild(el);
    scroll();
    setTimeout(function () {
      el.remove();
      done();
    }, prefersReduced ? 120 : 480);
  }

  function scroll() { log.scrollTop = log.scrollHeight; }

  function escAttr(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
