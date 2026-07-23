/* =============================================
   ANNOUNCE STUDIOS — SHARED SCRIPTS
   ============================================= */

// ——— Fade-in on scroll ———
function initFadeIn() {
  const els = document.querySelectorAll('.fade-in');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => io.observe(el));
}

// ——— Mobile menu ———
function initMobileMenu() {
  const burger = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  if (!burger || !menu) return;
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      menu.classList.remove('open');
      burger.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// ——— Active nav link ———
function initActiveNav() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link[data-page]').forEach(a => {
    if (a.dataset.page === path) a.classList.add('active');
  });
}

// ——— Tabs ———
function initTabs() {
  const navBtns = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.tab-panel');
  if (!navBtns.length) return;
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      navBtns.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const panel = document.getElementById('tab-' + target);
      if (panel) {
        panel.classList.add('active');
        animateNumbers(panel);
      }
    });
  });
  // activate first
  if (navBtns[0]) {
    navBtns[0].classList.add('active');
    const first = document.getElementById('tab-' + navBtns[0].dataset.tab);
    if (first) { first.classList.add('active'); animateNumbers(first); }
  }
}

// ——— Number count-up ———
function animateNumbers(container) {
  container.querySelectorAll('.metric-number[data-val]').forEach(el => {
    if (el.dataset.animated) return;
    el.dataset.animated = '1';
    const raw = el.dataset.val;
    const isPercent = raw.includes('%');
    const isDollar = raw.includes('$');
    const hasPlus = raw.includes('+');
    const numStr = raw.replace(/[^0-9.]/g, '');
    const target = parseFloat(numStr);
    const isFloat = numStr.includes('.');
    const decimals = isFloat ? (numStr.split('.')[1] || '').length : 0;
    const prefix = isDollar ? '$' : '';
    const suffix = isPercent ? '%' : (hasPlus ? '+' : '');
    const duration = 1200;
    const start = performance.now();
    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = target * ease;
      el.textContent = prefix + (isFloat ? current.toFixed(decimals) : Math.round(current).toLocaleString()) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

// ——— Contact form validation + Formsubmit submission ———
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    // Validate
    let valid = true;
    form.querySelectorAll('[required]').forEach(field => {
      const err = field.parentElement.querySelector('.form-error');
      if (!field.value.trim()) {
        field.classList.add('error');
        if (err) err.style.display = 'block';
        valid = false;
      } else {
        field.classList.remove('error');
        if (err) err.style.display = 'none';
      }
    });
    const email = form.querySelector('#email');
    if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      email.classList.add('error');
      const err = email.parentElement.querySelector('.form-error');
      if (err) { err.textContent = 'Please enter a valid email address.'; err.style.display = 'block'; }
      valid = false;
    }
    if (!valid) return;

    // Loading state
    const btn = form.querySelector('.btn-submit');
    const originalText = btn.textContent;
    btn.textContent = 'Sending…';
    btn.disabled = true;
    btn.style.opacity = '0.7';

    // Submit to Formsubmit
    const url = form.dataset.submitUrl;
    const data = {};
    new FormData(form).forEach((v, k) => { if (!k.startsWith('_')) data[k] = v; });

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (json.success === 'true' || json.success === true || res.ok) {
        form.style.display = 'none';
        const success = document.getElementById('formSuccess');
        if (success) success.classList.add('show');
      } else {
        throw new Error('Submission failed');
      }
    } catch {
      btn.textContent = originalText;
      btn.disabled = false;
      btn.style.opacity = '';
      alert('Something went wrong. Please try again or email us directly.');
    }
  });

  // Live clear errors
  form.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('input', () => {
      field.classList.remove('error');
      const err = field.parentElement.querySelector('.form-error');
      if (err) err.style.display = 'none';
    });
  });
}

// ——— Floating explore tab ———
function initFloatingExplore() {
  const tab = document.getElementById('floatingExplore');
  if (!tab) return;
  const hero = document.querySelector('.home-hero');
  if (!hero) return;
  const show = () => {
    const heroBottom = hero.getBoundingClientRect().bottom;
    if (heroBottom < 0) {
      tab.classList.add('visible');
    } else {
      tab.classList.remove('visible');
    }
  };
  window.addEventListener('scroll', show, { passive: true });
  show();
}

// ——— Init all ———
document.addEventListener('DOMContentLoaded', () => {
  initFadeIn();
  initMobileMenu();
  initActiveNav();
  initTabs();
  initContactForm();
  initFloatingExplore();
});
