/* ============================================
   EMBER & OAK — Premium JavaScript
   ============================================ */

'use strict';

/* ── Loader ── */
(function initLoader() {
  const loader   = document.getElementById('loader');
  const progress = document.getElementById('loader-progress');
  let pct = 0;

  const tick = setInterval(() => {
    pct += Math.random() * 18 + 4;
    if (pct >= 100) {
      pct = 100;
      clearInterval(tick);
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.style.overflow = '';
        triggerHeroReveal();
      }, 400);
    }
    progress.style.width = pct + '%';
  }, 90);

  document.body.style.overflow = 'hidden';
})();

function triggerHeroReveal() {
  document.querySelectorAll('.hero .reveal-fade, .hero .reveal-text').forEach(el => {
    el.style.transition = 'opacity 1s ease, transform 1s ease';
    el.classList.add('in-view');
  });
}

/* ── Custom Cursor ── */
(function initCursor() {
  const cursor   = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');
  if (!cursor || !follower) return;

  let mx = -100, my = -100;
  let fx = -100, fy = -100;
  let raf;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  function animateFollower() {
    fx += (mx - fx) * 0.12;
    fy += (my - fy) * 0.12;
    follower.style.left = fx + 'px';
    follower.style.top  = fy + 'px';
    raf = requestAnimationFrame(animateFollower);
  }
  animateFollower();

  const hoverEls = 'a, button, .dish-card, .gallery-item, .event-card, .testimonials-btn, .social-link, input, select, textarea';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverEls)) follower.classList.add('is-hovering');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(hoverEls)) follower.classList.remove('is-hovering');
  });

  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
    follower.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity = '1';
    follower.style.opacity = '1';
  });
})();

/* ── Scroll Progress ── */
(function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total    = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (scrolled / total * 100) + '%';
  }, { passive: true });
})();

/* ── Navigation ── */
(function initNav() {
  const nav    = document.getElementById('nav');
  const toggle = document.getElementById('nav-toggle');
  const menu   = document.getElementById('mobile-menu');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  document.querySelectorAll('.mobile-nav-link, .mobile-reserve').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
})();

/* ── Smooth Scroll ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - offset,
      behavior: 'smooth'
    });
  });
});

/* ── Intersection Observer — Reveal Animations ── */
(function initReveal() {
  const items = document.querySelectorAll(
    '.reveal-fade, .reveal-up, .reveal-text, .reveal-img, .reveal-split, .award-item'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const delay = parseInt(el.dataset.delay || '0', 10);
      setTimeout(() => el.classList.add('in-view'), delay);
      observer.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  items.forEach(el => observer.observe(el));
})();

/* ── Parallax ── */
(function initParallax() {
  const imgs = document.querySelectorAll('.parallax-img img');
  if (!imgs.length) return;

  function onScroll() {
    imgs.forEach(img => {
      const rect   = img.closest('.parallax-img').getBoundingClientRect();
      const center = rect.top + rect.height / 2 - window.innerHeight / 2;
      const shift  = center * 0.08;
      img.style.transform = `translateY(${shift}px)`;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ── Hero Parallax ── */
(function initHeroParallax() {
  const heroBg = document.querySelector('.hero-bg-img');
  if (!heroBg) return;

  window.addEventListener('scroll', () => {
    const y = window.scrollY * 0.3;
    heroBg.style.transform = `translateY(${y}px) scale(1)`;
  }, { passive: true });
})();

/* ── Testimonials Slider — 1 per view ── */
(function initTestimonials() {
  const track    = document.getElementById('testimonials-track');
  const prev     = document.getElementById('testimonials-prev');
  const next     = document.getElementById('testimonials-next');
  const dotsWrap = document.getElementById('testimonials-dots');
  if (!track) return;

  const cards   = track.querySelectorAll('.testimonial-card');
  const total   = cards.length;
  let current   = 0;
  let startX    = 0;
  let isDragging = false;
  let autoTimer;

  function cardWidth() {
    return cards[0].offsetWidth;
  }

  function buildDots() {
    dotsWrap.innerHTML = '';
    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'testimonials-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Review ${i + 1}`);
      dot.addEventListener('click', () => { goTo(i); resetAuto(); });
      dotsWrap.appendChild(dot);
    });
  }

  function updateDots() {
    dotsWrap.querySelectorAll('.testimonials-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function goTo(index) {
    current = (index + total) % total;          /* wrap around */
    track.style.transform = `translateX(-${current * cardWidth()}px)`;
    updateDots();
  }

  prev.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
  next.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

  /* Touch swipe */
  track.addEventListener('touchstart', e => {
    startX     = e.touches[0].clientX;
    isDragging = true;
    resetAuto();
  }, { passive: true });

  track.addEventListener('touchend', e => {
    if (!isDragging) return;
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
    isDragging = false;
  });

  /* Recalculate on resize (card width is 100% of container) */
  window.addEventListener('resize', () => goTo(current), { passive: true });

  function resetAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), 6000);
  }

  buildDots();
  resetAuto();
})();

/* ── Reservation Form ── */
(function initForm() {
  const form     = document.getElementById('reservation-form');
  const modal    = document.getElementById('success-modal');
  const backdrop = document.getElementById('modal-backdrop');
  const closeBtn = document.getElementById('modal-close');

  if (!form) return;

  /* Set min date to today */
  const dateInput = document.getElementById('res-date');
  if (dateInput) {
    const today = new Date();
    const yyyy  = today.getFullYear();
    const mm    = String(today.getMonth() + 1).padStart(2, '0');
    const dd    = String(today.getDate()).padStart(2, '0');
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) {
      highlightErrors(form);
      return;
    }
    openModal();
    form.reset();
  });

  function openModal() {
    modal.classList.add('open');
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  function highlightErrors(form) {
    form.querySelectorAll(':invalid').forEach(el => {
      el.style.borderColor = 'rgba(232,97,26,0.8)';
      el.addEventListener('input', () => { el.style.borderColor = ''; }, { once: true });
    });
  }
})();

/* ── Newsletter Form ── */
(function initNewsletter() {
  const form = document.getElementById('newsletter-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button');
    btn.textContent = '✓';
    btn.style.background = '#2d5a27';
    setTimeout(() => {
      btn.textContent = '→';
      btn.style.background = '';
      form.reset();
    }, 3000);
  });
})();

/* ── Active Nav Link on Scroll ── */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.style.color = '';
          if (link.getAttribute('href') === '#' + entry.target.id) {
            link.style.color = 'var(--gold)';
          }
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();

/* ── Gallery Infinite Marquee ── */
(function initGalleryMarquee() {
  const track = document.getElementById('gallery-track');
  if (!track) return;

  /* Duplicate children for seamless infinite loop */
  const originals = Array.from(track.children);
  originals.forEach(el => {
    const clone = el.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  });

  /* Pause on hover */
  track.addEventListener('mouseenter', () => {
    track.style.animationPlayState = 'paused';
  });
  track.addEventListener('mouseleave', () => {
    track.style.animationPlayState = 'running';
  });
})();

/* ── Dish card stagger ── */
(function initDishStagger() {
  const cards = document.querySelectorAll('.dish-card');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const delay = parseInt(el.dataset.delay || '0', 10);
      setTimeout(() => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, delay);
      observer.unobserve(el);
    });
  }, { threshold: 0.08 });

  cards.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(40px)';
    el.style.transition = 'opacity 0.85s cubic-bezier(0.16,1,0.3,1), transform 0.85s cubic-bezier(0.16,1,0.3,1)';
    observer.observe(el);
  });
})();

/* ── Event cards stagger ── */
(function initEventStagger() {
  const cards = document.querySelectorAll('.event-card');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const delay = parseInt(el.dataset.delay || '0', 10);
      setTimeout(() => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, delay);
      observer.unobserve(el);
    });
  }, { threshold: 0.08 });

  cards.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(40px)';
    el.style.transition = 'opacity 0.85s cubic-bezier(0.16,1,0.3,1), transform 0.85s cubic-bezier(0.16,1,0.3,1)';
    observer.observe(el);
  });
})();

/* ── Award item stagger ── */
(function initAwardStagger() {
  const items = document.querySelectorAll('.award-item');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const idx = Array.from(items).indexOf(el);
      setTimeout(() => {
        el.style.opacity = '1';
        el.style.transform = 'translateX(0)';
      }, idx * 150);
      observer.unobserve(el);
    });
  }, { threshold: 0.1 });

  items.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(-20px)';
    el.style.transition = 'opacity 0.7s cubic-bezier(0.16,1,0.3,1), transform 0.7s cubic-bezier(0.16,1,0.3,1)';
    observer.observe(el);
  });
})();

/* ── Number counter for hero stats ── */
(function initCounters() {
  const stats = document.querySelectorAll('.stat-number');
  let hasRun = false;

  const targets = { '2019': 2019, '2×': null, '#4': null };

  const observer = new IntersectionObserver(entries => {
    if (hasRun) return;
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      hasRun = true;
      stats.forEach((el, i) => {
        if (i !== 0) return;
        let start = 2000;
        const end = 2019;
        const duration = 1000;
        const startTime = performance.now();

        function update(time) {
          const elapsed = time - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(start + (end - start) * eased);
          if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
      });
    });
  }, { threshold: 0.5 });

  const bar = document.querySelector('.hero-bottom-bar');
  if (bar) observer.observe(bar);
})();

/* ── Section entrance fire line ── */
(function initFireLines() {
  const dividers = document.querySelectorAll('.story::before, .chef::before');
  // handled via CSS animations on pseudo-elements
})();

/* ── Smooth page transition polish ── */
window.addEventListener('load', () => {
  document.documentElement.classList.add('loaded');
});
