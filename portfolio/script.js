// script.js — Portfolio starter behaviour
// Wrap in DOMContentLoaded to ensure elements exist
document.addEventListener('DOMContentLoaded', () => {
  /* ---------------------------
     Helpers
  ----------------------------*/
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  /* ---------------------------
     Mobile nav toggle
  ----------------------------*/
  const nav = $('#nav');
  const navToggle = $('#nav-toggle');

  if (nav && navToggle) {
    navToggle.addEventListener('click', () => {
      nav.classList.toggle('open');
      // set aria-expanded for accessibility
      const expanded = nav.classList.contains('open');
      navToggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    });

    // Close nav when a link is clicked (mobile)
    $$('.nav-link').forEach((link) => {
      link.addEventListener('click', (e) => {
        // Smooth scroll will handle navigation; only close nav on small screens
        if (window.innerWidth <= 800 && nav.classList.contains('open')) {
          nav.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  /* ---------------------------
     Smooth scrolling for anchor links
     (only for same-page targets)
  ----------------------------*/
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      // allow normal behaviour for just '#'
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // update URL hash without jumping
        history.replaceState(null, '', href);
      }
    });
  });

  /* ---------------------------
     Theme toggle (dark / light) persisted in localStorage
  ----------------------------*/
  const themeToggle = $('#theme-toggle');
  const rootEl = document.documentElement;
  const THEME_KEY = 'prefers-dark';

  const applyTheme = (isDark) => {
    if (isDark) rootEl.classList.add('dark');
    else rootEl.classList.remove('dark');
    if (themeToggle) themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  };

  // Initialize theme: localStorage > system preference > default light
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === '1') applyTheme(true);
  else if (stored === '0') applyTheme(false);
  else {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = rootEl.classList.toggle('dark');
      localStorage.setItem(THEME_KEY, isDark ? '1' : '0');
      themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    });
  }

  /* ---------------------------
     Footer year
  ----------------------------*/
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------
     Contact form — simple front-end validation
     (no backend; shows friendly messages)
  ----------------------------*/
  const contactForm = $('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = contactForm.querySelector('#name');
      const email = contactForm.querySelector('#email');
      const message = contactForm.querySelector('#message');

      // Basic validation
      const errs = [];
      if (!name || !name.value.trim()) {
    errs.push('Please enter your name.');
} else {
    const namePattern = /^[A-Za-z ]+$/;
    if (!namePattern.test(name.value.trim())) {
        errs.push('Name can only contain letters and spaces.');
    }
}
      if (!email || !email.value.trim()) errs.push('Please enter your email.');
      else {
        // simple email pattern
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!pattern.test(email.value.trim())) errs.push('Please enter a valid email address.');
      }
      if (!message || !message.value.trim()) errs.push('Please add a short message.');

      if (errs.length) {
        alert(errs.join('\n'));
        return;
      }

      // UX: simulate successful submit (since there's no backend)
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      // fake delay to mimic network
      setTimeout(() => {
        alert(`Thanks ${name.value.trim()} — message captured (no backend configured).`);
        contactForm.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send';
        }
      }, 700);
    });
  }

  /* ---------------------------
     Accessibility small improvements
  ----------------------------*/
  // Ensure nav-toggle has aria attributes
  if (navToggle && !navToggle.hasAttribute('aria-expanded')) {
    navToggle.setAttribute('aria-expanded', nav && nav.classList.contains('open') ? 'true' : 'false');
  }
  if (themeToggle && !themeToggle.hasAttribute('aria-pressed')) {
    themeToggle.setAttribute('aria-pressed', rootEl.classList.contains('dark') ? 'true' : 'false');
  }
});
