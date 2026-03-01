/* ============================================
   JARINRAKSA OY – main.js
   ============================================ */

'use strict';

/* ---- NAVBAR: scroll-efekti ---- */
(function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  function onScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---- HAMBURGER / MOBIILIVALIKKO ---- */
(function initHamburger() {
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const navbar    = document.querySelector('.navbar');
  if (!hamburger || !mobileMenu) return;

  function openMenu() {
    mobileMenu.classList.add('is-open');
    hamburger.classList.add('is-active');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
  }

  function closeMenu() {
    mobileMenu.classList.remove('is-open');
    hamburger.classList.remove('is-active');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
  }

  hamburger.addEventListener('click', function () {
    const isOpen = mobileMenu.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  });

  // Sulje valikko kun linkkiä klikataan
  mobileMenu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // Sulje valikko klikatessa ulkopuolelle
  document.addEventListener('click', function (e) {
    if (navbar && !navbar.contains(e.target)) {
      closeMenu();
    }
  });

  // Sulje Escape-näppäimellä
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
      closeMenu();
      hamburger.focus();
    }
  });
})();

/* ---- SCROLL ANIMATIONS (Intersection Observer) ---- */
(function initScrollAnimations() {
  const targets = document.querySelectorAll(
    '.service-card, .gallery-item, .about-list li, .about-accent-box, .fact-item, .section-header'
  );

  if (!targets.length) return;

  // Lisää fade-up-luokka kaikkiin kohteisiin
  targets.forEach(function (el) {
    el.classList.add('fade-up');
  });

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        // Staggered delay: elementin indeksi suhteessa muihin näkyviin
        const siblings = Array.from(
          entry.target.parentElement ? entry.target.parentElement.children : []
        );
        const index = siblings.indexOf(entry.target);
        const delay = Math.min(index * 80, 400);

        setTimeout(function () {
          entry.target.classList.add('visible');
        }, delay);

        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  targets.forEach(function (el) {
    observer.observe(el);
  });
})();

/* ---- YHTEYDENOTTOLOMAKE ---- */
(function initForm() {
  const form     = document.getElementById('tarjouspyynto-form');
  const feedback = form ? form.querySelector('.form-feedback') : null;
  if (!form || !feedback) return;

  const btnText    = form.querySelector('.btn-text');
  const btnLoading = form.querySelector('.btn-loading');
  const submitBtn  = form.querySelector('button[type="submit"]');

  function setLoading(isLoading) {
    if (!submitBtn) return;
    submitBtn.disabled = isLoading;
    if (btnText)    btnText.style.display    = isLoading ? 'none'         : '';
    if (btnLoading) btnLoading.style.display = isLoading ? 'inline-block' : 'none';
  }

  function showFeedback(message, type) {
    feedback.textContent = message;
    feedback.className   = 'form-feedback ' + type;
    // Vieritä palaute näkyviin
    feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function clearFeedback() {
    feedback.textContent = '';
    feedback.className   = 'form-feedback';
  }

  // Kenttäkohtainen validointi heti poistuttaessa
  const requiredFields = form.querySelectorAll('[required]');
  requiredFields.forEach(function (field) {
    field.addEventListener('blur', function () {
      validateField(field);
    });
    field.addEventListener('input', function () {
      if (field.classList.contains('field-error')) {
        validateField(field);
      }
    });
  });

  function validateField(field) {
    const value = field.value.trim();
    if (!value) {
      field.classList.add('field-error');
      field.setAttribute('aria-invalid', 'true');
      return false;
    }
    field.classList.remove('field-error');
    field.setAttribute('aria-invalid', 'false');
    return true;
  }

  function validateForm() {
    let valid = true;
    requiredFields.forEach(function (field) {
      if (!validateField(field)) valid = false;
    });
    return valid;
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearFeedback();

    if (!validateForm()) {
      showFeedback('Täytä pakolliset kentät ennen lähettämistä.', 'error');
      // Fokusoi ensimmäiseen virheelliseen kenttään
      const firstError = form.querySelector('.field-error');
      if (firstError) firstError.focus();
      return;
    }

    setLoading(true);

    const formData = new FormData(form);

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' }
      });

      if (response.ok) {
        showFeedback(
          'Tarjouspyyntö lähetetty. Otamme yhteyttä pian.',
          'success'
        );
        form.reset();
        // Poista kenttävirheet resetin jälkeen
        form.querySelectorAll('.field-error').forEach(function (el) {
          el.classList.remove('field-error');
        });
      } else {
        const data = await response.json().catch(function () { return {}; });
        if (data && data.errors) {
          showFeedback(
            data.errors.map(function (err) { return err.message; }).join(', '),
            'error'
          );
        } else {
          showFeedback(
            'Lähetys epäonnistui. Yritä uudelleen tai soita suoraan.',
            'error'
          );
        }
      }
    } catch (err) {
      showFeedback(
        'Verkkovirhe. Tarkista yhteys ja yritä uudelleen.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  });
})();

/* ---- SMOOTH SCROLL ankkurilinkeille ---- */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const navbarHeight = document.querySelector('.navbar')
        ? document.querySelector('.navbar').offsetHeight
        : 0;

      const targetTop =
        target.getBoundingClientRect().top + window.scrollY - navbarHeight - 16;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  });
})();

/* ---- KENTTÄVIRHEIDEN CSS (injektoidaan dynaamisesti) ---- */
(function injectFieldErrorStyles() {
  const style = document.createElement('style');
  style.textContent = [
    '.field-error {',
    '  border-color: #c0392b !important;',
    '  box-shadow: 0 0 0 3px rgba(192, 57, 43, 0.12) !important;',
    '}'
  ].join('\n');
  document.head.appendChild(style);
})();