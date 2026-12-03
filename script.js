const LEAD_LOG_URL = 'https://script.google.com/macros/s/AKfycbwgUL1V2K5C0FM-BGTQpb_YoWSAHtX8Eeh_Kr8yJhzaCRvUTDyYOK87IL4Zjuf86X61aA/exec';
// Year
document.getElementById('year').textContent = new Date().getFullYear();

// Sticky nav shrink
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// Mobile menu
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});
mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navToggle.classList.remove('open');
    mobileMenu.classList.remove('open');
  });
});

// Scroll reveal — progressive enhancement only. Elements are visible by
// default (see CSS); only opt into the hidden/animate-in state if we can
// actually observe and reveal them, so a script failure or JS-disabled
// browser always shows full content.
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
revealEls.forEach(el => {
  el.classList.add('reveal-init');
  io.observe(el);
});

// Contact form -> real submission via FormSubmit.co, with mailto fallback
// Guarded: the form only exists on contact.html, but script.js loads on
// every page now that the site is multi-page.
const form = document.getElementById('contactForm');
if (form) {
  window.__formLoadedAt = Date.now();
  const errDefault = document.getElementById('formError').innerHTML;
  const submitBtn = document.getElementById('submitBtn');
  const formNote = document.getElementById('formNote');
  const formSuccess = document.getElementById('formSuccess');
  const formError = document.getElementById('formError');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    formError.style.display = 'none';

    // Anti-spam: honeypot, time-on-page, and link/length checks. Suspected bots
    // get a normal-looking success message and nothing is sent.
    const fake = () => { form.reset(); formNote.style.display = 'none'; formSuccess.style.display = 'block'; };
    const msg = (form.message && form.message.value || '').trim();
    const links = (msg.match(/https?:\/\/|www\./gi) || []).length;
    const tooFast = Date.now() - (window.__formLoadedAt || 0) < 4000;
    if ((form._honey && form._honey.value) || tooFast || links > 1 || /\b(seo services|backlinks?|crypto|casino|viagra|guest post)\b/i.test(msg)) { fake(); return; }
    if (msg.length < 15) { formError.textContent = 'Please tell us a little more about your goal (a sentence or two).'; formError.style.display = 'block'; return; }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    const data = new FormData(form);

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      });

      if (!res.ok) throw new Error('Bad response');

      // Also log the lead to the private Zielit lead sheet (fire-and-forget; never blocks the form).
      try {
        const body = new URLSearchParams();
        ['name', 'email', 'company', 'channel', 'message', '_honey'].forEach((k) => body.append(k, String(data.get(k) || '')));
        body.append('page', location.pathname);
        fetch(LEAD_LOG_URL, { method: 'POST', mode: 'no-cors', body });
      } catch (e) { /* ignore */ }
      if (window.zielitTrack) window.zielitTrack('generate_lead', { form: 'contact', channel: String(data.get('channel') || '') });
      form.reset();
      formNote.style.display = 'none';
      formSuccess.style.display = 'block';
      submitBtn.textContent = 'Send message';
      submitBtn.disabled = false;

      setTimeout(() => {
        formSuccess.style.display = 'none';
        formNote.style.display = 'block';
      }, 7000);

    } catch (err) {
      // Network/service failed — fall back to opening the visitor's email client
      const name = data.get('name') || '';
      const email = data.get('email') || '';
      const company = data.get('company') || '';
      const channel = data.get('channel') || '';
      const message = data.get('message') || '';
      const subject = encodeURIComponent(`Marketing inquiry — ${channel}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nCompany: ${company}\nChannel: ${channel}\n\n${message}`
      );
      window.location.href = `mailto:info@zielit.com?subject=${subject}&body=${body}`;
      submitBtn.textContent = 'Send message';
      submitBtn.disabled = false;
      formError.innerHTML = errDefault;
      formError.style.display = 'block';
    }
  });
}

// ==========================================================================
// MODERNIZATION PASS — layered on top of the existing behavior above.
// ==========================================================================

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = window.matchMedia('(hover: none)').matches;

// Scroll progress bar
(function scrollProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);
  const update = () => {
    const h = document.documentElement;
    const scrolled = h.scrollTop;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = max > 0 ? `${(scrolled / max) * 100}%` : '0%';
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// Cursor spotlight over dark sections (hero + any .section-dark)
(function cursorSpotlight() {
  if (prefersReducedMotion || isTouch) return;
  const spot = document.createElement('div');
  spot.className = 'cursor-spotlight';
  document.body.appendChild(spot);
  const darkZones = document.querySelectorAll('.hero, .section-dark');
  let active = false;
  darkZones.forEach((zone) => {
    zone.addEventListener('mouseenter', () => { active = true; spot.classList.add('is-active'); });
    zone.addEventListener('mouseleave', () => { active = false; spot.classList.remove('is-active'); });
  });
  window.addEventListener('mousemove', (e) => {
    if (!active) return;
    spot.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
  }, { passive: true });
})();

// Subtle 3D tilt on capability / industry / perspective cards
(function tiltCards() {
  if (prefersReducedMotion || isTouch) return;
  const cards = document.querySelectorAll('.svc-card, .ind-card, .persp-card, .play-card, .related a.card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const rotateX = (-y * 6).toFixed(2);
      const rotateY = (x * 8).toFixed(2);
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      card.style.setProperty('--mx', ((x + 0.5) * 100).toFixed(1) + '%');
      card.style.setProperty('--my', ((y + 0.5) * 100).toFixed(1) + '%');
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

// Magnetic pull on primary CTA buttons
(function magneticButtons() {
  if (prefersReducedMotion || isTouch) return;
  const buttons = document.querySelectorAll('.btn-primary');
  buttons.forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${(x * 0.18).toFixed(1)}px, ${(y * 0.35).toFixed(1)}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });
})();

// Count-up animation for stat numbers: the "who we are" trio (3 / 1 / 0),
// the home page stats band, and the hero stat strip — anything carrying
// data-count (with an optional data-suffix) or sitting in .about-stats.
(function countUpStats() {
  const legacyStats = document.querySelectorAll('.about-stats strong');
  const dataStats = document.querySelectorAll('strong[data-count]');
  if (!legacyStats.length && !dataStats.length) return;

  const animate = (el, target, suffix) => {
    if (Number.isNaN(target) || prefersReducedMotion) return;
    const duration = 900;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    };
    requestAnimationFrame(tick);
  };

  const statIo = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count ?? el.textContent, 10);
        const suffix = el.dataset.suffix ?? '';
        animate(el, target, suffix);
        statIo.unobserve(el);
      }
    });
  }, { threshold: 0.6 });

  legacyStats.forEach((el) => statIo.observe(el));
  dataStats.forEach((el) => statIo.observe(el));
})();


// Scroll parallax for floating depth layers ([data-speed]).
(function parallaxLayers() {
  if (prefersReducedMotion) return;
  const layers = [...document.querySelectorAll('[data-speed]')];
  if (!layers.length) return;
  let ticking = false;
  const update = () => {
    const vh = window.innerHeight;
    layers.forEach((el) => {
      const host = el.parentElement.getBoundingClientRect();
      if (host.bottom < -200 || host.top > vh + 200) return;
      const offset = (host.top + host.height / 2 - vh / 2) * parseFloat(el.dataset.speed);
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();


// Table of contents (articles + service pages) and reading time.
(function readingAids() {
  const wrap = document.querySelector('.prose-wrap');
  const prose = wrap && wrap.querySelector('.prose');
  if (!prose) return;
  const hs = [...prose.querySelectorAll('h2')];
  const words = (prose.textContent || '').trim().split(/\s+/).length;
  const lead = document.querySelector('.page-hero .lead');
  if (lead && words > 250 && !document.querySelector('.hero-dark')) {
    const rt = document.createElement('span');
    rt.className = 'read-time';
    rt.textContent = Math.max(1, Math.round(words / 220)) + ' min read';
    lead.insertAdjacentElement('afterend', rt);
  }
  if (hs.length < 3) return;
  const toc = document.createElement('aside');
  toc.className = 'toc';
  toc.setAttribute('aria-label', 'On this page');
  toc.innerHTML = '<h4>On this page</h4>';
  hs.forEach((h, i) => {
    if (!h.id) h.id = 'sec-' + (i + 1);
    const a = document.createElement('a');
    a.href = '#' + h.id; a.textContent = h.textContent;
    toc.appendChild(a);
  });
  prose.insertAdjacentElement('afterend', toc);
  wrap.classList.add('has-toc');
  const links = [...toc.querySelectorAll('a')];
  const spy = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) links.forEach((l) => l.classList.toggle('on', l.hash === '#' + e.target.id)); });
  }, { rootMargin: '-20% 0px -70% 0px' });
  hs.forEach((h) => spy.observe(h));
})();
