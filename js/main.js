(function () {
  'use strict';

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // Año dinámico
  const year = $('#currentYear');
  if (year) year.textContent = new Date().getFullYear();

  // Navegación móvil
  const body      = document.body;
  const navToggle = $('#navToggle');
  const siteNav   = $('#siteNav');
  const navLinks  = $$('.site-nav a');

  function closeNav() {
    body.classList.remove('nav-open');
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Abrir menú');
    }
  }
  function openNav() {
    body.classList.add('nav-open');
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', 'true');
      navToggle.setAttribute('aria-label', 'Cerrar menú');
    }
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      body.classList.contains('nav-open') ? closeNav() : openNav();
    });
  }

  navLinks.forEach(link => link.addEventListener('click', closeNav));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });

  // Header sombra al hacer scroll
  const header = $('#siteHeader');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Scroll-spy
  const sections = navLinks
    .map(link => {
      const href = link.getAttribute('href');
      return href && href.startsWith('#') ? document.querySelector(href) : null;
    })
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach(link => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { threshold: 0.35, rootMargin: '-15% 0px -40% 0px' }
    );
    sections.forEach(s => spy.observe(s));
  }

  // Reveal animaciones
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  // FAQ: cerrar al abrir otro
  const faqItems = $$('.faq-item');
  faqItems.forEach(item => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        faqItems.forEach(other => {
          if (other !== item && other.open) other.open = false;
        });
      }
    });
  });

  // Galería + Lightbox
  const galleryItems = $$('.gallery-item');
  const lightbox     = $('#lightbox');
  const lightboxContent = $('#lightboxContent');
  const lightboxClose   = $('#lightboxClose');
  const lightboxPrev    = $('#lightboxPrev');
  const lightboxNext    = $('#lightboxNext');
  let activeIndex = 0;

  function renderLightbox(index) {
    if (!lightboxContent || !galleryItems[index]) return;
    const source = galleryItems[index].querySelector('.gallery-placeholder');
    if (!source) return;
    lightboxContent.innerHTML = '';
    const clone = source.cloneNode(true);
    clone.style.width = '100%';
    clone.style.height = '100%';
    lightboxContent.appendChild(clone);
    activeIndex = index;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    renderLightbox(index);
    lightbox.classList.add('is-open');
    body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    body.style.overflow = '';
  }
  function nextImage() { renderLightbox((activeIndex + 1) % galleryItems.length); }
  function prevImage() { renderLightbox((activeIndex - 1 + galleryItems.length) % galleryItems.length); }

  galleryItems.forEach((item, i) => {
    item.addEventListener('click', () => openLightbox(i));
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxNext)  lightboxNext.addEventListener('click', nextImage);
  if (lightboxPrev)  lightboxPrev.addEventListener('click', prevImage);

  if (lightbox) {
    lightbox.addEventListener('click', e => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', e => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') nextImage();
    if (e.key === 'ArrowLeft')  prevImage();
  });

  // Video placeholder
  const videoPlay = $('.video-play');
  if (videoPlay) {
    videoPlay.addEventListener('click', () => {
      alert('Reproduce aquí tu vídeo de presentación.\n\nSustituye el contenido de .video-frame por tu <video> o iframe real.');
    });
  }

  // Formulario
  const form     = $('#contactForm');
  const formHint = $('#formHint');

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();

      const data = new FormData(form);
      const name    = (data.get('name')    || '').toString().trim();
      const phone   = (data.get('phone')   || '').toString().trim();
      const message = (data.get('message') || '').toString().trim();

      if (!name || !phone || !message) {
        if (formHint) {
          formHint.textContent = 'Por favor, completa los campos obligatorios.';
          formHint.className = 'form-hint error';
        }
        return;
      }

      const wa = `https://wa.me/34600000000?text=${encodeURIComponent(
        `Hola, soy ${name} (${phone}).\n\n${message}`
      )}`;

      if (formHint) {
        formHint.textContent = '¡Gracias! Te redirigimos a WhatsApp para cerrar la consulta.';
        formHint.className = 'form-hint ok';
      }

      setTimeout(() => {
        window.open(wa, '_blank', 'noopener');
        form.reset();
      }, 400);
    });
  }
})();