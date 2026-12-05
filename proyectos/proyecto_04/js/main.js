/* =========================================================
   MAIN.JS - Funcionalidad del sitio
   - Menú móvil (hamburguesa + overlay)
   - IntersectionObserver para animaciones reveal
   - Carrusel de testimonios
   - Validación de formulario de contacto
   ========================================================= */

(function () {
  'use strict';

  /* -------------------------------------------------------
     1. MENÚ MÓVIL
     ------------------------------------------------------- */
  const hamburger = document.querySelector('.hamburger');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.overlay');
  const sidebarLinks = document.querySelectorAll('.sidebar__link');

  function openMenu() {
    if (!hamburger || !sidebar || !overlay) return;
    hamburger.classList.add('is-active');
    sidebar.classList.add('is-open');
    overlay.classList.add('is-active');
    document.body.style.overflow = 'hidden';
    hamburger.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    if (!hamburger || !sidebar || !overlay) return;
    hamburger.classList.remove('is-active');
    sidebar.classList.remove('is-open');
    overlay.classList.remove('is-active');
    document.body.style.overflow = '';
    hamburger.setAttribute('aria-expanded', 'false');
  }

  if (hamburger) {
    hamburger.addEventListener('click', function () {
      const isOpen = sidebar.classList.contains('is-open');
      isOpen ? closeMenu() : openMenu();
    });
  }

  if (overlay) {
    overlay.addEventListener('click', closeMenu);
  }

  // Cerrar menú al hacer clic en un enlace (móvil)
  sidebarLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      if (window.innerWidth < 1024) {
        closeMenu();
      }
    });
  });

  // Cerrar con tecla Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sidebar && sidebar.classList.contains('is-open')) {
      closeMenu();
      if (hamburger) hamburger.focus();
    }
  });

  // Ajustar menú al redimensionar
  window.addEventListener('resize', function () {
    if (window.innerWidth >= 1024) {
      closeMenu();
    }
  });

  /* -------------------------------------------------------
     2. ANIMACIONES DE APARICIÓN (IntersectionObserver)
     ------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback: mostrar todo si no hay soporte
    revealElements.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* -------------------------------------------------------
     3. CARRUSEL DE TESTIMONIOS
     ------------------------------------------------------- */
  const carousel = document.querySelector('.carousel');
  if (carousel) {
    const track = carousel.querySelector('.carousel__track');
    const items = carousel.querySelectorAll('.carousel__item');
    const prevBtn = carousel.querySelector('.carousel__btn--prev');
    const nextBtn = carousel.querySelector('.carousel__btn--next');
    const dots = carousel.querySelectorAll('.carousel__dot');
    let currentIndex = 0;
    const total = items.length;
    let autoplayTimer;

    function goTo(index) {
      if (index < 0) index = total - 1;
      if (index >= total) index = 0;
      currentIndex = index;
      track.style.transform = 'translateX(-' + (currentIndex * 100) + '%)';
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === currentIndex);
        dot.setAttribute('aria-current', i === currentIndex ? 'true' : 'false');
      });
    }

    function next() { goTo(currentIndex + 1); }
    function prev() { goTo(currentIndex - 1); }

    function startAutoplay() {
      stopAutoplay();
      autoplayTimer = setInterval(next, 6000);
    }

    function stopAutoplay() {
      if (autoplayTimer) clearInterval(autoplayTimer);
    }

    if (nextBtn) nextBtn.addEventListener('click', function () { next(); startAutoplay(); });
    if (prevBtn) prevBtn.addEventListener('click', function () { prev(); startAutoplay(); });

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        goTo(i);
        startAutoplay();
      });
    });

    // Pausar autoplay al interactuar
    carousel.addEventListener('mouseenter', stopAutoplay);
    carousel.addEventListener('mouseleave', startAutoplay);

    // Inicializar
    goTo(0);
    startAutoplay();
  }

  /* -------------------------------------------------------
     4. VALIDACIÓN DEL FORMULARIO DE CONTACTO
     ------------------------------------------------------- */
  const form = document.querySelector('.contact-form');
  if (form) {
    const nameInput = form.querySelector('#name');
    const emailInput = form.querySelector('#email');
    const subjectInput = form.querySelector('#subject');
    const messageInput = form.querySelector('#message');
    const successMsg = form.querySelector('.form__success');

    // Validadores
    const validators = {
      name: function (value) {
        if (!value.trim()) return 'El nombre es obligatorio.';
        if (value.trim().length < 2) return 'El nombre debe tener al menos 2 caracteres.';
        return '';
      },
      email: function (value) {
        if (!value.trim()) return 'El email es obligatorio.';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value.trim())) return 'Introduce un email válido.';
        return '';
      },
      subject: function (value) {
        if (!value.trim()) return 'El asunto es obligatorio.';
        if (value.trim().length < 3) return 'El asunto es demasiado corto.';
        return '';
      },
      message: function (value) {
        if (!value.trim()) return 'El mensaje es obligatorio.';
        if (value.trim().length < 10) return 'El mensaje debe tener al menos 10 caracteres.';
        return '';
      }
    };

    function showError(input, message) {
      const errorEl = input.parentElement.querySelector('.form__error');
      input.classList.add('is-invalid');
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add('is-visible');
      }
    }

    function clearError(input) {
      const errorEl = input.parentElement.querySelector('.form__error');
      input.classList.remove('is-invalid');
      if (errorEl) {
        errorEl.classList.remove('is-visible');
      }
    }

    function validateField(input) {
      const fieldName = input.id;
      if (!validators[fieldName]) return true;
      const error = validators[fieldName](input.value);
      if (error) {
        showError(input, error);
        return false;
      } else {
        clearError(input);
        return true;
      }
    }

    // Validación en tiempo real al salir del campo
    [nameInput, emailInput, subjectInput, messageInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener('blur', function () { validateField(input); });
      input.addEventListener('input', function () {
        if (input.classList.contains('is-invalid')) {
          validateField(input);
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const isValid =
        validateField(nameInput) &&
        validateField(emailInput) &&
        validateField(subjectInput) &&
        validateField(messageInput);

      if (isValid) {
        // Simulación de envío exitoso
        if (successMsg) {
          successMsg.classList.add('is-visible');
          successMsg.textContent = '¡Gracias! Tu mensaje ha sido enviado correctamente.';
        }
        form.reset();
        // Ocultar mensaje tras 5 segundos
        setTimeout(function () {
          if (successMsg) successMsg.classList.remove('is-visible');
        }, 5000);
      } else {
        // Enfocar el primer campo con error
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
      }
    });
  }

  /* -------------------------------------------------------
     5. AÑO DINÁMICO EN FOOTER
     ------------------------------------------------------- */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

})();