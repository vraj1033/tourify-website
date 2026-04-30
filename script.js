/* ================================================================
   TOURIFY HOLIDAYS – SCRIPT v3
   Full micro-interaction & animation system
================================================================ */
'use strict';

/* ================================================================
   AOS — Animate on Scroll
================================================================ */
AOS.init({
  duration: 750,
  easing: 'ease-out-cubic',
  once: true,
  offset: 55,
  delay: 0,
  anchorPlacement: 'top-bottom',
});

/* ================================================================
   HERO VIDEO — play + performance optimisations
================================================================ */
(function () {
  const video = document.getElementById('heroVideo');
  const inner = document.querySelector('.hero-video-inner');
  if (!video) return;

  /* Force play (some browsers need explicit nudge even with autoplay attr) */
  const tryPlay = () => video.play().catch(() => {});
  if (video.readyState >= 3) {
    tryPlay();
  } else {
    video.addEventListener('canplay', tryPlay, { once: true });
  }

  /* If all video sources fail → hide wrapper, CSS gradient fallback shows */
  video.addEventListener('error', () => {
    const wrap = video.closest('.hero-video-wrap');
    if (wrap) wrap.style.display = 'none';
  }, { once: true });

  /* Page Visibility API:
     Pause the zoom animation when the tab is hidden so it doesn't
     run unseen and cause a jarring jump when the user returns. */
  if (inner) {
    document.addEventListener('visibilitychange', () => {
      inner.style.animationPlayState = document.hidden ? 'paused' : 'running';
      if (document.hidden) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    });
  }

  /* Low-power / battery-saving: reduce to poster on mobile data saver */
  if (navigator.connection) {
    const conn = navigator.connection;
    const slowTypes = ['slow-2g', '2g'];
    if (slowTypes.includes(conn.effectiveType) || conn.saveData) {
      video.src = ''; /* let the poster image stay */
      if (inner) inner.style.animation = 'none';
    }
  }
})();

/* ================================================================
   NAVBAR — shrink on scroll + hamburger
================================================================ */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');
  navLinks.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ================================================================
   SMOOTH SCROLL — with navbar offset
================================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const id = this.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - 72,
      behavior: 'smooth',
    });
  });
});

/* ================================================================
   ACTIVE NAV LINK — highlights as sections enter viewport
================================================================ */
const sections = document.querySelectorAll('section[id]');

const navObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      document.querySelectorAll('.nav-link').forEach(l => {
        l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id);
      });
    }
  });
}, { threshold: 0.35 });

sections.forEach(s => navObserver.observe(s));

/* ================================================================
   SCROLL CUE — fades out after 100px scroll
================================================================ */
const scrollCue = document.getElementById('scrollCue');
if (scrollCue) {
  window.addEventListener('scroll', () => {
    scrollCue.style.opacity = window.scrollY > 100 ? '0' : '1';
  }, { passive: true });
}

/* ================================================================
   COUNT-UP — trust bar numbers animate when visible
================================================================ */
function countUp(el) {
  const target = parseInt(el.dataset.target, 10);
  if (!target) return;
  const duration  = 2000;
  const increment = target / (duration / 16);
  let current = 0;
  const tick = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(tick);
    }
    el.textContent = Math.floor(current).toLocaleString();
  }, 16);
}

let counted = false;
const trustBar = document.querySelector('.trust-bar');
if (trustBar) {
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !counted) {
      counted = true;

      /* Stagger-pop the icon boxes */
      document.querySelectorAll('.trust-icon-box').forEach((box, i) => {
        box.style.opacity = '0';
        box.style.transform = 'scale(0.5)';
        setTimeout(() => {
          box.style.transition = 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1), opacity 0.4s ease';
          box.style.opacity  = '1';
          box.style.transform = 'scale(1)';
        }, i * 120);
      });

      /* Count up numbers */
      document.querySelectorAll('.trust-num[data-target]').forEach(el => {
        if (el.dataset.target && el.dataset.target !== '0') countUp(el);
      });
    }
  }, { threshold: 0.5 }).observe(trustBar);
}

/* ================================================================
   BUTTON RIPPLE — water-drop effect on click
================================================================ */
function addRipple(e) {
  const btn  = e.currentTarget;
  const old  = btn.querySelector('.btn-ripple');
  if (old) old.remove();

  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 2.2;
  const x    = e.clientX - rect.left - size / 2;
  const y    = e.clientY - rect.top  - size / 2;

  const ripple = document.createElement('span');
  ripple.className = 'btn-ripple';
  ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px;`;
  btn.appendChild(ripple);

  ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
}

document.querySelectorAll('.btn, .pkg-btn').forEach(btn => {
  btn.addEventListener('pointerdown', addRipple);
});

/* Tap feedback on mobile: scale down on touch, spring back on release */
document.querySelectorAll('.pkg-card, .biz-card, .why-card, .visa-card, .success-card').forEach(card => {
  card.addEventListener('touchstart', () => {
    card.style.transition = 'transform 0.12s ease';
    card.style.transform  = 'scale(0.97)';
  }, { passive: true });
  card.addEventListener('touchend', () => {
    card.style.transition = 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1)';
    card.style.transform  = '';
  }, { passive: true });
  card.addEventListener('touchcancel', () => {
    card.style.transform = '';
  }, { passive: true });
});

/* ================================================================
   PACKAGES CAROUSEL — centered mobile snap + dots + arrows + counter
================================================================ */
(function () {
  const track   = document.getElementById('pkgTrack');
  const outer   = document.getElementById('pkgOuter');
  const dotsWrap= document.getElementById('pkgDots');
  if (!track || !outer || !dotsWrap) return;

  const cards   = Array.from(track.querySelectorAll('.pkg-card'));
  const prevBtn = document.getElementById('pkgPrev');
  const nextBtn = document.getElementById('pkgNext');
  const counter = document.getElementById('pkgCounter');
  let   current = 0;

  const isMobile = () => window.innerWidth < 900;

  /* Gap between cards (from computed style) */
  function getGap() {
    return parseInt(getComputedStyle(track).columnGap || getComputedStyle(track).gap || '16') || 16;
  }
  /* Left padding on track */
  function getTrackPad() {
    return parseInt(getComputedStyle(track).paddingLeft) || 20;
  }

  /* Scroll outer so card[idx] is horizontally centered */
  function scrollToCard(idx, smooth) {
    if (!isMobile()) return;
    idx = Math.max(0, Math.min(idx, cards.length - 1));
    current = idx;
    const cw  = cards[0].offsetWidth;
    const gap = getGap();
    const pad = getTrackPad();
    const cardCenter = pad + idx * (cw + gap) + cw / 2;
    outer.scrollTo({ left: Math.max(0, cardCenter - outer.offsetWidth / 2), behavior: smooth === false ? 'instant' : 'smooth' });
    updateUI(idx);
  }

  /* Derive centered card index from current scroll position */
  function getActiveIdx() {
    const cw  = cards[0] ? cards[0].offsetWidth : 1;
    const gap = getGap();
    const pad = getTrackPad();
    const scrollCenter = outer.scrollLeft + outer.offsetWidth / 2;
    const idx = Math.round((scrollCenter - pad - cw / 2) / (cw + gap));
    return Math.max(0, Math.min(idx, cards.length - 1));
  }

  /* Sync dots, counter, active-card class, arrow disabled states */
  function updateUI(idx) {
    cards.forEach((c, i) => c.classList.toggle('is-active', i === idx));
    dotsWrap.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === idx));
    if (counter) counter.textContent = `${idx + 1} / ${cards.length}`;
    if (prevBtn) prevBtn.disabled = idx === 0;
    if (nextBtn) nextBtn.disabled = idx === cards.length - 1;
  }

  /* Rebuild dots on resize (mobile ↔ desktop switch) */
  function buildDots() {
    dotsWrap.innerHTML = '';
    if (!isMobile()) {
      cards.forEach(c => c.classList.remove('is-active'));
      return;
    }
    cards.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.className = 'dot' + (i === 0 ? ' active' : '');
      btn.setAttribute('aria-label', `Go to package ${i + 1}`);
      btn.addEventListener('click', () => scrollToCard(i));
      dotsWrap.appendChild(btn);
    });
    updateUI(current);
  }

  buildDots();
  window.addEventListener('resize', () => {
    buildDots();
    if (isMobile()) scrollToCard(current, false);
  }, { passive: true });

  /* Update active card while scrolling */
  outer.addEventListener('scroll', () => {
    if (!isMobile()) return;
    current = getActiveIdx();
    updateUI(current);
  }, { passive: true });

  /* Arrow buttons */
  if (prevBtn) prevBtn.addEventListener('click', () => scrollToCard(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => scrollToCard(current + 1));

  /* Desktop mouse drag */
  let drag = false, sx, sl;
  outer.addEventListener('mousedown', e => { drag = true; sx = e.pageX - outer.offsetLeft; sl = outer.scrollLeft; outer.style.cursor = 'grabbing'; });
  outer.addEventListener('mouseleave', () => { drag = false; outer.style.cursor = ''; });
  outer.addEventListener('mouseup',    () => { drag = false; outer.style.cursor = ''; });
  outer.addEventListener('mousemove',  e => {
    if (!drag) return;
    e.preventDefault();
    outer.scrollLeft = sl - (e.pageX - outer.offsetLeft - sx) * 1.4;
  });
})();

/* ================================================================
   GALLERY — staggered entrance + lightbox
================================================================ */
(function () {
  const items = document.querySelectorAll('.g-item');
  if (!items.length) return;

  /* Hide all items initially */
  items.forEach(item => {
    item.style.opacity   = '0';
    item.style.transform = 'scale(0.92) translateY(16px)';
    item.style.transition = 'opacity 0.5s ease, transform 0.55s cubic-bezier(0.34,1.56,0.64,1)';
  });

  /* Reveal with stagger as gallery enters viewport */
  const galleryObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const idx = Array.from(items).indexOf(entry.target);
      setTimeout(() => {
        entry.target.style.opacity   = '1';
        entry.target.style.transform = 'scale(1) translateY(0)';
      }, idx * 70);
      galleryObserver.unobserve(entry.target);
    });
  }, { threshold: 0.08 });

  items.forEach(item => galleryObserver.observe(item));

  /* Lightbox */
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position:fixed;inset:0;z-index:9999;
    background:rgba(6,15,30,0.96);
    display:none;align-items:center;justify-content:center;
    cursor:zoom-out;
    opacity:0;transition:opacity 0.3s ease;
  `;

  const lbImg = document.createElement('img');
  lbImg.style.cssText = `
    max-width:92vw;max-height:88vh;
    border-radius:12px;object-fit:contain;
    box-shadow:0 24px 80px rgba(0,0,0,0.7);
    width:auto;height:auto;
    transform:scale(0.9);
    transition:transform 0.35s cubic-bezier(0.34,1.56,0.64,1);
  `;

  const closeBtn = document.createElement('button');
  closeBtn.innerHTML = '&times;';
  closeBtn.style.cssText = `
    position:absolute;top:18px;right:22px;
    background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);
    color:#fff;font-size:2.2rem;cursor:pointer;
    border-radius:50%;width:48px;height:48px;
    display:flex;align-items:center;justify-content:center;
    transition:transform 0.3s ease,background 0.3s ease;
  `;
  closeBtn.addEventListener('mouseenter', () => { closeBtn.style.transform = 'rotate(90deg) scale(1.1)'; closeBtn.style.background = 'rgba(255,255,255,0.2)'; });
  closeBtn.addEventListener('mouseleave', () => { closeBtn.style.transform = ''; closeBtn.style.background = 'rgba(255,255,255,0.1)'; });

  overlay.append(lbImg, closeBtn);
  document.body.appendChild(overlay);

  const openLB = (src, alt) => {
    lbImg.src = src; lbImg.alt = alt || '';
    overlay.style.display = 'flex';
    requestAnimationFrame(() => {
      overlay.style.opacity = '1';
      lbImg.style.transform = 'scale(1)';
    });
    document.body.style.overflow = 'hidden';
  };

  const closeLB = () => {
    overlay.style.opacity = '0';
    lbImg.style.transform = 'scale(0.9)';
    setTimeout(() => {
      overlay.style.display = 'none';
      document.body.style.overflow = '';
    }, 300);
  };

  items.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      if (img) openLB(img.src, img.alt);
    });
  });

  overlay.addEventListener('click', closeLB);
  closeBtn.addEventListener('click', e => { e.stopPropagation(); closeLB(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLB(); });
})();

/* ================================================================
   SECTION CARDS STAGGER — add delay to AOS cards automatically
================================================================ */
(function () {
  /* For any grid of sibling elements, stagger their AOS delay */
  const grids = [
    { parent: '.why-grid',     child: '.why-card'     },
    { parent: '.visa-grid',    child: '.visa-card'    },
    { parent: '.success-grid', child: '.success-card' },
    { parent: '.biz-cards',    child: '.biz-card'     },
    { parent: '.contact-grid', child: '.contact-card' },
  ];

  grids.forEach(({ parent, child }) => {
    const container = document.querySelector(parent);
    if (!container) return;
    container.querySelectorAll(child).forEach((el, i) => {
      el.setAttribute('data-aos', 'fade-up');
      el.setAttribute('data-aos-delay', String(i * 100));
    });
  });

  /* Re-init AOS so new attributes are picked up */
  AOS.refresh();
})();

/* ================================================================
   WHATSAPP FAB — tooltip on first visit
================================================================ */
(function () {
  const fab = document.getElementById('waFab');
  if (!fab) return;

  /* Gentle attention-bounce after 5 seconds of idle */
  let bounced = false;
  setTimeout(() => {
    if (bounced) return;
    bounced = true;
    fab.style.animation = 'none';
    fab.style.transform = 'translateY(-8px) scale(1.06)';
    setTimeout(() => { fab.style.transform = ''; }, 450);
  }, 5000);
})();

/* ================================================================
   PARALLAX TILT — subtle mouse-follow on hero content
================================================================ */
(function () {
  const content = document.querySelector('.hero-content');
  if (!content || window.matchMedia('(max-width: 768px)').matches) return;

  document.querySelector('.hero').addEventListener('mousemove', e => {
    const { clientX, clientY, currentTarget } = e;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const x = (clientX - left - width  / 2) / width  * 6;
    const y = (clientY - top  - height / 2) / height * 6;
    content.style.transform = `translate(${x}px, ${y}px)`;
  }, { passive: true });

  document.querySelector('.hero').addEventListener('mouseleave', () => {
    content.style.transition = 'transform 0.8s ease';
    content.style.transform  = '';
    setTimeout(() => { content.style.transition = ''; }, 800);
  });
})();

/* ================================================================
   PACKAGE CARDS STAGGER — desktop grid entry
   AOS already handles mobile (horizontal scroll).
   On desktop grid we do our own stagger so cards reveal
   one-by-one left→right instead of all at once.
================================================================ */
(function () {
  if (window.innerWidth < 900) return;

  /* Strip AOS from pkg-cards so our observer takes over */
  const cards = document.querySelectorAll('.pkg-card');
  cards.forEach(card => {
    card.removeAttribute('data-aos');
    card.removeAttribute('data-aos-delay');
    card.style.opacity   = '0';
    card.style.transform = 'translateY(32px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.65s cubic-bezier(0.34,1.56,0.64,1)';
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const idx = Array.from(cards).indexOf(entry.target);
      setTimeout(() => {
        entry.target.style.opacity   = '1';
        entry.target.style.transform = 'translateY(0)';
      }, idx * 90);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  cards.forEach(c => observer.observe(c));
})();

/* ================================================================
   CONTACT FORM — WhatsApp submit
================================================================ */
(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const name  = (document.getElementById('cfName').value  || '').trim();
    const phone = (document.getElementById('cfPhone').value || '').trim();
    const dest  = (document.getElementById('cfDest').value  || '').trim();
    const msg   = (document.getElementById('cfMsg').value   || '').trim();

    if (!name || !phone) {
      const firstEmpty = !name
        ? document.getElementById('cfName')
        : document.getElementById('cfPhone');
      firstEmpty.focus();
      firstEmpty.style.borderColor = '#ef4444';
      setTimeout(() => { firstEmpty.style.borderColor = ''; }, 2000);
      return;
    }

    const waText = encodeURIComponent(
      ['Hello Tourify Holidays! 👋', '', `Name: ${name}`, `Phone: ${phone}`,
       dest ? `Interested In: ${dest}` : '', msg ? `Message: ${msg}` : '']
      .filter(Boolean).join('\n')
    );
    window.open(`https://wa.me/917203019414?text=${waText}`, '_blank');
  });

  /* Remove red border on re-focus */
  ['cfName','cfPhone'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('focus', () => { el.style.borderColor = ''; });
  });
})();

/* ================================================================
   SCROLL PROGRESS BAR
================================================================ */
(function () {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;
  const update = () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (total > 0 ? (window.scrollY / total) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ================================================================
   HERO CONTENT — fades out gracefully as user scrolls past
   (opacity only — avoids conflict with mouse-tilt transform)
================================================================ */
(function () {
  const content = document.querySelector('.hero-content');
  if (!content) return;
  const hero  = document.getElementById('home') || document.querySelector('.hero');
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (ticking) return;
    requestAnimationFrame(() => {
      const y     = window.scrollY;
      const limit = (hero ? hero.offsetHeight : 700) * 0.7;
      if (y < (hero ? hero.offsetHeight : 700)) {
        content.style.opacity = Math.max(0, 1 - y / limit).toFixed(3);
      }
      ticking = false;
    });
    ticking = true;
  }, { passive: true });
})();

/* ================================================================
   SECTION HEADERS — strip AOS, apply staggered clip-path reveal
   eyebrow fades up → title wipes up → subtitle fades up
================================================================ */
(function () {
  const headers = document.querySelectorAll('.section-header');
  if (!headers.length) return;

  /* Remove AOS from headers so our animation takes over */
  headers.forEach(hdr => {
    hdr.removeAttribute('data-aos');
    hdr.removeAttribute('data-aos-delay');
    hdr.classList.remove('aos-init', 'aos-animate');

    const eyebrow = hdr.querySelector('.section-eyebrow');
    const title   = hdr.querySelector('.section-title');
    const sub     = hdr.querySelector('.section-sub, .section-sub--inv');
    if (eyebrow) eyebrow.classList.add('hdr-eyebrow-init');
    if (title)   title.classList.add('hdr-title-init');
    if (sub)     sub.classList.add('hdr-sub-init');
  });

  AOS.refresh();

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const hdr     = e.target;
      const eyebrow = hdr.querySelector('.section-eyebrow');
      const title   = hdr.querySelector('.section-title');
      const sub     = hdr.querySelector('.section-sub, .section-sub--inv');

      if (eyebrow) {
        eyebrow.classList.remove('hdr-eyebrow-init');
        eyebrow.classList.add('hdr-eyebrow-show');
      }
      if (title) {
        title.classList.remove('hdr-title-init');
        title.classList.add('hdr-title-show');
      }
      if (sub) {
        sub.classList.remove('hdr-sub-init');
        sub.classList.add('hdr-sub-show');
      }
      obs.unobserve(hdr);
    });
  }, { threshold: 0.22 });

  headers.forEach(h => obs.observe(h));
})();

/* ================================================================
   PROCESS STEPS — staggered entrance + connector line draw
================================================================ */
(function () {
  /* Stagger steps */
  const steps = document.querySelectorAll('.process-steps .process-step');
  if (steps.length) {
    steps.forEach(el => {
      el.classList.add('stg-item');
    });

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const idx = Array.from(steps).indexOf(entry.target);
        setTimeout(() => entry.target.classList.add('stg-in'), idx * 180);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    steps.forEach(s => obs.observe(s));
  }

  /* Connector line draw */
  const lines = document.querySelectorAll('.process-line');
  if (lines.length) {
    const lineObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('line-drawn');
          lineObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.55 });
    lines.forEach(l => lineObs.observe(l));
  }
})();

/* ================================================================
   TESTIMONIAL CARDS — staggered slide-in
================================================================ */
(function () {
  const cards = document.querySelectorAll('.testi-card');
  if (!cards.length) return;

  /* Remove parent data-aos so children animate independently */
  const grid = document.querySelector('.testi-grid');
  if (grid) {
    grid.removeAttribute('data-aos');
    grid.removeAttribute('data-aos-delay');
    grid.classList.remove('aos-init', 'aos-animate');
  }

  cards.forEach(el => el.classList.add('stg-item'));

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const idx = Array.from(cards).indexOf(entry.target);
      setTimeout(() => entry.target.classList.add('stg-in'), idx * 130);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  cards.forEach(c => obs.observe(c));
})();

/* ================================================================
   VISA STATS — count-up with glow pulse
================================================================ */
(function () {
  const statsWrap = document.querySelector('.visa-stats');
  if (!statsWrap) return;
  let done = false;

  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || done) return;
    done = true;

    statsWrap.querySelectorAll('.visa-stat-num').forEach(el => {
      const text  = el.textContent.trim();
      const match = text.match(/^(\d+)(.*)/);
      if (!match) return;
      const target = parseInt(match[1], 10);
      const suffix = match[2];
      let curr = 0;
      const inc = target / (1800 / 16);
      el.classList.add('counting');

      const tick = setInterval(() => {
        curr = Math.min(curr + inc, target);
        el.textContent = Math.floor(curr) + suffix;
        if (curr >= target) {
          clearInterval(tick);
          el.classList.remove('counting');
        }
      }, 16);
    });
  }, { threshold: 0.5 }).observe(statsWrap);
})();

/* ================================================================
   SUCCESS CARDS — zoom-in stagger
================================================================ */
(function () {
  const cards = document.querySelectorAll('.success-card');
  if (!cards.length) return;
  cards.forEach(c => {
    c.removeAttribute('data-aos');
    c.removeAttribute('data-aos-delay');
    c.classList.remove('aos-init', 'aos-animate');
    c.classList.add('stg-item');
  });

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const idx = Array.from(cards).indexOf(entry.target);
      setTimeout(() => entry.target.classList.add('stg-in'), idx * 160);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  cards.forEach(c => obs.observe(c));
})();

/* ================================================================
   PARALLAX DEPTH — subtle background shift as user scrolls into sections
================================================================ */
(function () {
  const sections = [
    { el: document.querySelector('.biz-section'),  factor: 0.06 },
    { el: document.querySelector('.why-section'),  factor: 0.05 },
    { el: document.querySelector('.visa-section'), factor: 0.04 },
  ].filter(s => s.el);

  if (!sections.length) return;
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (ticking) return;
    requestAnimationFrame(() => {
      const vh = window.innerHeight;
      sections.forEach(({ el, factor }) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        const progress = (vh - rect.top) / (vh + rect.height);
        const offset   = (progress - 0.5) * rect.height * factor;
        el.style.backgroundPositionY = `calc(50% + ${offset.toFixed(1)}px)`;
      });
      ticking = false;
    });
    ticking = true;
  }, { passive: true });
})();
