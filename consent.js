/* ==========================================================================
   ZIELIT — consent banner + analytics loader
   Nothing is loaded or stored until the visitor accepts. Honors Global
   Privacy Control. Fill in the IDs below; leave a value empty to skip it.
   ========================================================================== */
(function () {
  var TAGS = {
    ga4: "G-0TXWJJ8RGD", // Google Analytics 4 Measurement ID (admin@zielit.com account)
    gtm: "",        // Google Tag Manager container ID, e.g. "GTM-XXXXXXX"
    linkedin: "",   // LinkedIn Insight partner ID, e.g. "1234567"
    meta: ""        // Meta Pixel ID, e.g. "123456789012345"
  };
  var KEY = "zielit_consent_v1";

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  var gpc = !!(navigator.globalPrivacyControl);

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  // Consent Mode v2: everything denied until the visitor says otherwise.
  gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" });

  function addScript(src, attrs) {
    var s = document.createElement("script"); s.async = true; s.src = src;
    if (attrs) for (var k in attrs) s.setAttribute(k, attrs[k]);
    document.head.appendChild(s); return s;
  }

  var loaded = false;
  function load() {
    if (loaded) return; loaded = true;
    gtag("consent", "update", { analytics_storage: "granted", ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
    if (TAGS.gtm) {
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      addScript("https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(TAGS.gtm));
    }
    if (TAGS.ga4) {
      addScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(TAGS.ga4));
      gtag("js", new Date()); gtag("config", TAGS.ga4, { anonymize_ip: true });
    }
    if (TAGS.linkedin) {
      window._linkedin_data_partner_ids = (window._linkedin_data_partner_ids || []).concat([TAGS.linkedin]);
      addScript("https://snap.licdn.com/li.lms-analytics/insight.min.js");
    }
    if (TAGS.meta) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", TAGS.meta); window.fbq("track", "PageView");
    }
  }

  // Lead + engagement events. No-ops unless the visitor consented.
  window.zielitTrack = function (name, params) {
    if (get() !== "accepted") return;
    try { window.gtag("event", name, params || {}); } catch (e) {}
    try { if (window.fbq && name === "generate_lead") window.fbq("track", "Lead"); } catch (e) {}
    try { if (window.lintrk && name === "generate_lead") window.lintrk("track", { conversion_id: 0 }); } catch (e) {}
  };

  function banner() {
    if (document.getElementById("consentBar")) return;
    var d = document.createElement("div");
    d.id = "consentBar"; d.className = "consent-bar"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Cookie preferences");
    d.innerHTML = '<p><strong>Your privacy, your call.</strong> We use analytics cookies to understand how the site is used and which pages lead to enquiries. Nothing loads unless you accept. <a href="privacy-policy.html">Privacy policy</a></p>' +
      '<div class="consent-actions"><button type="button" class="btn btn-ghost" data-c="reject">Reject</button><button type="button" class="btn btn-primary" data-c="accept">Accept analytics</button></div>';
    document.body.appendChild(d);
    requestAnimationFrame(function () { d.classList.add("show"); });
    d.addEventListener("click", function (e) {
      var c = e.target && e.target.getAttribute("data-c"); if (!c) return;
      set(c === "accept" ? "accepted" : "rejected");
      d.classList.remove("show"); setTimeout(function () { d.remove(); }, 400);
      if (c === "accept") load();
    });
  }

  function init() {
    var v = get();
    if (v === "accepted" && !gpc) load();
    else if (!v && !gpc) { var any = TAGS.ga4 || TAGS.gtm || TAGS.linkedin || TAGS.meta; if (any) banner(); }
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("[data-cookie-settings]");
      if (t) { e.preventDefault(); try { localStorage.removeItem(KEY); } catch (x) {} banner(); }
      var m = e.target.closest && e.target.closest('a[href^="mailto:"]'); if (m) window.zielitTrack("email_click");
      var c = e.target.closest && e.target.closest('a[href="contact.html"]'); if (c) window.zielitTrack("cta_click", { location: location.pathname });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
