document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');

  // 1. Scroll suave con duración personalizada para enlaces internos (#...)
  const smoothScrollTo = (targetEl, duration = 800) => {
    if (!targetEl) return;

    const headerOffset = 84;
    const elementPosition = targetEl.getBoundingClientRect().top + window.scrollY;
    const startPosition = window.scrollY;
    const targetPosition = elementPosition - headerOffset;
    const distance = targetPosition - startPosition;
    let startTime = null;

    const easeInOutCubic = t =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const animation = currentTime => {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      const easedProgress = easeInOutCubic(progress);

      window.scrollTo(0, startPosition + distance * easedProgress);

      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      }
    };

    requestAnimationFrame(animation);
  };

  // 2. Menú móvil y navegación suave
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', event => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (!targetElement) return;

      event.preventDefault();
      smoothScrollTo(targetElement, 800);

      if (navMenu) {
        navMenu.classList.remove('active');
      }
    });
  });

  // 3. Botones del carrusel de portafolio
  const track = document.getElementById('carouselTrack');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  if (track && prevBtn && nextBtn) {
    const getScrollAmount = () => {
      const card = track.querySelector('.project-card');
      return card ? card.offsetWidth + 24 : 380;
    };

    nextBtn.addEventListener('click', () => {
      track.scrollBy({ left: getScrollAmount(), behavior: 'smooth' });
    });

    prevBtn.addEventListener('click', () => {
      track.scrollBy({ left: -getScrollAmount(), behavior: 'smooth' });
    });
  }

  // 4. Animación de aparición al hacer scroll (Scroll Reveal)
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -60px 0px',
        threshold: 0.12
      }
    );

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('is-visible'));
  }

  // 5. Pausar videos del portafolio si salen de pantalla
  const portfolioVideos = document.querySelectorAll('.stack-media-preview video');

  if ('IntersectionObserver' in window && portfolioVideos.length > 0) {
    const videoObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting && !entry.target.paused) {
            entry.target.pause();
          }
        });
      },
      { threshold: 0.25 }
    );

    portfolioVideos.forEach(video => videoObserver.observe(video));
  }

  // 6. Vincular botones de cotización con el selector del formulario
  const interestSelect = document.getElementById('interes');
  const messageInput = document.getElementById('mensaje');

  const mapButtonToOption = (cardTitle, linkText) => {
    if (!interestSelect) return;

    const normalizedTitle = (cardTitle || '').toLowerCase();
    const normalizedLink = (linkText || '').toLowerCase();

    if (normalizedTitle.includes('sitios web') || normalizedTitle.includes('landing')) {
      interestSelect.value = 'Sitio Web / Landing Page';
    } else if (normalizedTitle.includes('tiendas en línea') || normalizedTitle.includes('e-commerce')) {
      interestSelect.value = 'Tienda en Línea (E-commerce)';
    } else if (normalizedTitle.includes('sistemas web')) {
      interestSelect.value = 'Sistema Web a la Medida';
    } else if (normalizedTitle.includes('soporte')) {
      interestSelect.value = 'Soporte, Correo y Optimización';
    } else if (normalizedTitle.includes('refaccionaria') || normalizedTitle.includes('pos')) {
      interestSelect.value = 'Proyecto similar a Refaccionaria Moto POS';
    } else if (normalizedTitle.includes('gimnasios') || normalizedTitle.includes('multi-tenant')) {
      interestSelect.value = 'Proyecto similar a Plataforma Multi-Tenant';
    } else if (normalizedTitle.includes('boutique')) {
      interestSelect.value = 'Proyecto similar a Boutique Online';
    } else if (normalizedLink.includes('empezar proyecto')) {
      interestSelect.selectedIndex = 0;
    }

    if (messageInput && !messageInput.value.trim() && cardTitle) {
      messageInput.placeholder = `Hola, me interesa información sobre "${cardTitle.trim()}"...`;
    }
  };

  document.querySelectorAll('a[href="#contacto"]').forEach(anchor => {
    anchor.addEventListener('click', () => {
      const serviceCard = anchor.closest('.service-card');
      const projectCard = anchor.closest('.stack-card');

      let contextTitle = '';
      if (serviceCard) {
        contextTitle = serviceCard.querySelector('h3')?.textContent || '';
      } else if (projectCard) {
        contextTitle = projectCard.querySelector('.stack-title')?.textContent || '';
      }

      mapButtonToOption(contextTitle, anchor.textContent);

      setTimeout(() => {
        const nameField = document.getElementById('nombre');
        if (nameField) nameField.focus({ preventScroll: true });
      }, 850);
    });
  });

  // 7. Envío asíncrono compatible con Netlify Forms
  const quoteForm = document.getElementById('quoteForm');
  const formStatus = document.getElementById('formStatus');

  if (quoteForm && formStatus) {
    quoteForm.addEventListener('submit', async event => {
      event.preventDefault();
      formStatus.textContent = 'Enviando solicitud...';

      const formData = new FormData(quoteForm);
      const encodedData = new URLSearchParams(formData).toString();

      try {
        const response = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: encodedData
        });

        if (response.ok) {
          formStatus.textContent = '¡Listo! Tu solicitud se envió correctamente. Te responderé pronto.';
          quoteForm.reset();
        } else {
          formStatus.textContent = 'En entorno local aún no se procesa Netlify Forms; al subirlo a Netlify funcionará directo.';
        }
      } catch (err) {
        formStatus.textContent = 'En entorno local aún no se procesa Netlify Forms; al subirlo a Netlify funcionará directo.';
      }
    });
  }
});