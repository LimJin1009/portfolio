// Page behavior: scroll-triggered reveals, nav state, parallax blobs, form
(function () {
  'use strict';

  // ---- Nav scrolled state ----
  const nav = document.getElementById('nav');
  function onScroll() {
    if (window.scrollY > 24) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');

    // Hero parallax — translate the blobs
    const hero = document.querySelector('.hero');
    if (hero) {
      const y = window.scrollY;
      const b1 = hero.querySelector('.blob.b1');
      const b2 = hero.querySelector('.blob.b2');
      if (b1) b1.style.transform = `translate3d(${y * 0.06}px, ${y * 0.18}px, 0)`;
      if (b2) b2.style.transform = `translate3d(${-y * 0.04}px, ${y * 0.10}px, 0)`;
    }

    // Hue drift based on scroll progress (subtle)
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const p = Math.min(1, Math.max(0, window.scrollY / Math.max(1, max)));
    doc.style.setProperty('--scroll-p', p.toFixed(3));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- Reveal on intersect ----
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in-view');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });

  document.querySelectorAll('.reveal, .reveal-children').forEach((el) => io.observe(el));

  // ---- Skill card mouse-follow glow ----
  document.querySelectorAll('.skill-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    });
  });

  // ---- Contact form → mailto: ----
  const form = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#f-name');
      const email = form.querySelector('#f-email');
      const company = form.querySelector('#f-company');
      const msg = form.querySelector('#f-msg');
      let ok = true;
      [name, email, msg].forEach((f) => {
        if (!f.value.trim()) {
          f.style.borderBottomColor = 'crimson';
          ok = false;
        } else {
          f.style.borderBottomColor = '';
        }
      });
      if (!ok) return;

      // Compose a mailto link prefilled with the form contents
      const to = 'dlawls@naver.com';
      const subject = `[Portfolio 문의] ${name.value.trim()}`
        + (company.value.trim() ? ` · ${company.value.trim()}` : '');
      const bodyLines = [
        `보낸 사람: ${name.value.trim()}`,
        `회신 이메일: ${email.value.trim()}`,
        company.value.trim() ? `소속: ${company.value.trim()}` : null,
        '',
        '─────────────────────────',
        '',
        msg.value.trim(),
      ].filter((l) => l !== null);
      const url = `mailto:${to}`
        + `?subject=${encodeURIComponent(subject)}`
        + `&body=${encodeURIComponent(bodyLines.join('\n'))}`;

      window.location.href = url;

      success.textContent = '✓ 메일 앱이 열렸습니다. 보내기를 눌러 전송을 완료해주세요.';
      success.classList.add('show');
      setTimeout(() => success.classList.remove('show'), 6000);
    });
  }

  // ---- Floating Contact FAB visibility ----
  const fab = document.getElementById('fabContact');
  const contactSection = document.getElementById('contact');

  function updateFab() {
    if (!fab) return;
    const contactTop = contactSection ? contactSection.getBoundingClientRect().top : Infinity;
    // Always visible — hide only when the Contact section comes into view
    const contactNear = contactTop < window.innerHeight * 0.6;
    if (!contactNear) {
      fab.classList.add('is-visible');
    } else {
      fab.classList.remove('is-visible');
    }
  }
  window.addEventListener('scroll', updateFab, { passive: true });
  window.addEventListener('resize', updateFab);
  // Delay the initial fade-in so hero entrance animations play first
  setTimeout(updateFab, 600);

  // ---- Smooth focus on all in-page anchor clicks ----
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (href && href.length > 1 && href.startsWith('#')) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          const navH = document.getElementById('nav')?.offsetHeight || 60;
          const top = target.getBoundingClientRect().top + window.scrollY - navH - 8;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    });
  });
})();
