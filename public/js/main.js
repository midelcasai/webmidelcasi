/* ===========================
   MAIN.JS - Miguel Delgado Castell
=========================== */

// ========================
// CURSOR PERSONALIZADO
// ========================
(function initCursor() {
  const cursor = document.querySelector('.cursor');
  const follower = document.querySelector('.cursor-follower');
  if (!cursor || !follower) return;

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top = mouseY + 'px';
  });

  function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    follower.style.left = followerX + 'px';
    follower.style.top = followerY + 'px';
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  const hoverEls = document.querySelectorAll('a, button, .service-card, .topic-item, .media-card');
  hoverEls.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('active');
      follower.classList.add('active');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('active');
      follower.classList.remove('active');
    });
  });
})();

// ========================
// NAVBAR SCROLL
// ========================
(function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  // Active link
  const currentPath = window.location.pathname.replace(/\/$/, '') || '/';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath ||
        (href !== '/' && currentPath.startsWith(href)) ||
        (href === '/' && (currentPath === '/' || currentPath === '/index.html'))) {
      link.classList.add('active');
    }
  });

  // Hamburger
  const hamburger = document.querySelector('.nav-hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }
})();

// ========================
// SCROLL REVEAL
// ========================
(function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  elements.forEach(el => observer.observe(el));
})();

// ========================
// COUNTER ANIMATION
// ========================
function animateCounter(el, target, duration = 1500) {
  const start = 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(start + (target - start) * eased);
    el.textContent = current + (el.dataset.suffix || '');
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

(function initCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.counter);
        animateCounter(entry.target, target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

// ========================
// TESTIMONIALS SLIDER
// ========================
(function initTestimonials() {
  const track = document.querySelector('.testimonials-track');
  if (!track) return;

  const cards = track.querySelectorAll('.testimonial-card');
  const prevBtn = document.querySelector('.testimonials-btn.prev');
  const nextBtn = document.querySelector('.testimonials-btn.next');
  const total = cards.length;
  let current = 0;
  let itemsVisible = window.innerWidth <= 768 ? 1 : 2;

  function slide() {
    const maxIndex = total - itemsVisible;
    if (current > maxIndex) current = 0;
    if (current < 0) current = maxIndex;

    const offset = current * (100 / itemsVisible + (window.innerWidth <= 768 ? 0 : 1));
    track.style.transform = `translateX(-${current * (100 / itemsVisible)}%)`;
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { current--; slide(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { current++; slide(); });

  // Auto-slide
  let autoSlide = setInterval(() => { current++; slide(); }, 5000);
  track.addEventListener('mouseenter', () => clearInterval(autoSlide));
  track.addEventListener('mouseleave', () => {
    autoSlide = setInterval(() => { current++; slide(); }, 5000);
  });
})();

// ========================
// EMAIL FORM SUBMISSION
// ========================
(function initEmailForms() {
  const forms = document.querySelectorAll('.js-email-form');

  forms.forEach(form => {
    const submitBtn = form.querySelector('.form-submit');
    const messageEl = form.querySelector('.form-message');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      submitBtn.classList.add('loading');
      submitBtn.textContent = 'Enviando...';
      if (messageEl) messageEl.className = 'form-message';

      try {
        const response = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });

        const result = await response.json();

        if (messageEl) {
          messageEl.textContent = result.message;
          messageEl.className = 'form-message ' + (result.success ? 'success' : 'error');
        }

        if (result.success) {
          form.reset();
        }
      } catch (err) {
        if (messageEl) {
          messageEl.textContent = 'Error de conexión. Intenta de nuevo.';
          messageEl.className = 'form-message error';
        }
      } finally {
        submitBtn.classList.remove('loading');
        submitBtn.textContent = submitBtn.dataset.defaultText || 'Enviar';
      }
    });
  });
})();

// ========================
// SMOOTH PAGE TRANSITIONS
// ========================
(function initPageTransitions() {
  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (href.startsWith('/') && !href.startsWith('//') && !href.includes('#')) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        document.body.style.opacity = '0';
        document.body.style.transition = 'opacity 0.3s ease';
        setTimeout(() => { window.location.href = href; }, 300);
      });
    }
  });
})();

// ========================
// PARALLAX HERO IMAGE
// ========================
(function initParallax() {
  const heroImage = document.querySelector('.hero-image-frame img');
  if (!heroImage) return;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    heroImage.style.transform = `translateY(${scrollY * 0.1}px)`;
  }, { passive: true });
})();
