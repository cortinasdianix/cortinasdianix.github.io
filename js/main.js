/**
 * CORTINAS DIANIX - INTERACTIVE JAVASCRIPT
 * Manejo de filtros de galería, visor lightbox, generador de mensajes de WhatsApp,
 * agendamiento de visitas, estado de horario en vivo y animaciones de scroll.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Constantes de negocio
  const WHATSAPP_PHONE = '51945271630'; // 945 271 630 en formato internacional

  /* ==========================================================================
     1. NAVEGACIÓN Y MENÚ MÓVIL
     ========================================================================== */
  const headerNav = document.querySelector('.header-nav');
  const navToggle = document.getElementById('navToggle');
  const navClose = document.getElementById('navClose');
  const navMenu = document.getElementById('navMenu');
  const menuOverlay = document.getElementById('menuOverlay');
  const navLinks = document.querySelectorAll('.nav-link');
  const setMenuExpanded = (expanded) => {
    if (navToggle) navToggle.setAttribute('aria-expanded', String(expanded));
  };

  // Sticky header en scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      headerNav.classList.add('scrolled');
    } else {
      headerNav.classList.remove('scrolled');
    }
    
    // Botón volver arriba
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    if (scrollTopBtn) {
      if (window.scrollY > 400) {
        scrollTopBtn.classList.add('visible');
      } else {
        scrollTopBtn.classList.remove('visible');
      }
    }
  });

  // Abrir y alternar menú móvil
  if (navToggle) {
    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = navMenu.classList.contains('open');
      if (isOpen) {
        closeMenu();
      } else {
        navMenu.classList.add('open');
        menuOverlay.classList.add('active');
        setMenuExpanded(true);
        document.body.style.overflow = 'hidden';
      }
    });
  }

  // Cerrar menú móvil
  const closeMenu = () => {
    if (navMenu) navMenu.classList.remove('open');
    if (menuOverlay) menuOverlay.classList.remove('active');
    setMenuExpanded(false);
    document.body.style.overflow = '';
  };

  if (navClose) {
    navClose.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMenu();
    });
  }
  
  if (menuOverlay) {
    menuOverlay.addEventListener('click', closeMenu);
  }

  // Cerrar al dar click en cualquier enlace o botón dentro del menú
  if (navMenu) {
    const allNavAnchors = navMenu.querySelectorAll('a');
    allNavAnchors.forEach(link => {
      link.addEventListener('click', () => {
        closeMenu();
        if (link.classList.contains('nav-link')) {
          navLinks.forEach(l => l.classList.remove('active'));
          link.classList.add('active');
        }
      });
    });
  }

  // Cerrar con tecla Escape si el menú está abierto
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu && navMenu.classList.contains('open')) {
      closeMenu();
    }
  });

  // Botón volver arriba
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ==========================================================================
     2. ESTADO DE HORARIO EN VIVO (OPEN / CLOSED STATUS)
     ========================================================================== */
  const updateStoreStatus = () => {
    const statusBadges = document.querySelectorAll('.live-status-indicator');
    if (!statusBadges.length) return;

    // El horario comercial se calcula con la hora local de Perú, aunque el
    // visitante esté navegando desde otra zona horaria.
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Lima' }));
    // Ajustar a hora local (o día de la semana)
    const day = now.getDay(); // 0 = Domingo, 1-6 = Lunes a Sábado
    const hour = now.getHours();
    const minutes = now.getMinutes();
    const currentTime = hour + minutes / 60;

    let isOpen = false;
    let statusText = '';

    if (day >= 1 && day <= 6) {
      // Lunes a Sábado: 9:00 AM - 7:00 PM (9.0 a 19.0)
      if (currentTime >= 9.0 && currentTime < 19.0) {
        isOpen = true;
        statusText = 'Abierto hoy hasta 7:00 PM';
      } else {
        statusText = 'Cerrado ahora · Abre 9:00 AM';
      }
    } else if (day === 0) {
      // Domingo: 9:00 AM - 2:00 PM (9.0 a 14.0)
      if (currentTime >= 9.0 && currentTime < 14.0) {
        isOpen = true;
        statusText = 'Abierto hoy hasta 2:00 PM';
      } else {
        statusText = 'Cerrado ahora · Abre Lunes 9:00 AM';
      }
    }

    statusBadges.forEach(badge => {
      const dot = badge.querySelector('.status-dot');
      const textSpan = badge.querySelector('.status-text');
      if (isOpen) {
        badge.style.background = 'rgba(37, 211, 102, 0.15)';
        badge.style.color = '#4ade80';
        if (dot) dot.style.backgroundColor = '#22c55e';
        if (textSpan) textSpan.textContent = statusText;
      } else {
        badge.style.background = 'rgba(239, 68, 68, 0.15)';
        badge.style.color = '#fca5a5';
        if (dot) dot.style.backgroundColor = '#ef4444';
        if (textSpan) textSpan.textContent = statusText;
      }
    });
  };

  updateStoreStatus();
  setInterval(updateStoreStatus, 60000); // Actualizar cada minuto

  /* ==========================================================================
     3. FILTRADO DE GALERÍA POR CATEGORÍAS
     ========================================================================== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const gallerySearch = document.getElementById('gallerySearch');
  const galleryResultCount = document.getElementById('galleryResultCount');
  const galleryEmptyState = document.getElementById('galleryEmptyState');
  const categoryCatalogModal = document.getElementById('categoryCatalogModal');
  const categoryCatalogDialog = categoryCatalogModal?.querySelector('.category-catalog-dialog');
  const categoryCatalogTitle = document.getElementById('categoryCatalogTitle');
  const categoryCatalogGrid = document.getElementById('categoryCatalogGrid');
  const categoryCatalogEmpty = document.getElementById('categoryCatalogEmpty');
  const categoryCatalogClose = document.getElementById('categoryCatalogClose');
  let openCatalogCategory = null;
  let catalogTrigger = null;

  const normalizeSearchText = (value) => value
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const updateGallery = () => {
    const activeFilter = document.querySelector('.filter-btn.active')?.getAttribute('data-filter') || 'all';
    const query = normalizeSearchText(gallerySearch?.value.trim() || '');
    let visibleCount = 0;

    galleryItems.forEach(item => {
      const categoryMatches = activeFilter === 'all' || item.dataset.category === activeFilter;
      const searchMatches = !query || normalizeSearchText(item.textContent).includes(query);
      const isVisible = categoryMatches && searchMatches;
      item.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (galleryResultCount) {
      galleryResultCount.textContent = `${visibleCount} ${visibleCount === 1 ? 'modelo' : 'modelos'}`;
    }
    if (galleryEmptyState) galleryEmptyState.hidden = visibleCount > 0;
    if (openCatalogCategory) renderCategoryCatalog();
  };

  const renderCategoryCatalog = () => {
    if (!categoryCatalogGrid || !openCatalogCategory) return;
    const query = normalizeSearchText(gallerySearch?.value.trim() || '');
    const matches = [...galleryItems].filter(item => {
      const categoryMatches = openCatalogCategory === 'all' || item.dataset.category === openCatalogCategory;
      return categoryMatches && (!query || normalizeSearchText(item.textContent).includes(query));
    });

    categoryCatalogGrid.replaceChildren();
    matches.forEach(item => {
      const image = item.querySelector('.gallery-thumb-wrap img');
      const title = item.querySelector('.gallery-title')?.textContent.trim() || '';
      const description = item.querySelector('.gallery-desc')?.textContent.trim() || '';
      const quoteLink = item.querySelector('.gallery-actions a[href*="wa.me"]');
      const card = document.createElement('article');
      card.className = 'category-design-card';

      if (image) {
        const preview = document.createElement('img');
        preview.src = image.getAttribute('src');
        preview.alt = image.alt;
        preview.loading = 'lazy';
        card.append(preview);
      }

      const body = document.createElement('div');
      body.className = 'category-design-body';
      const heading = document.createElement('h3');
      heading.textContent = title;
      const copy = document.createElement('p');
      copy.textContent = description;
      body.append(heading, copy);

      if (quoteLink) {
        const quote = document.createElement('a');
        quote.className = 'btn btn-soft btn-sm';
        quote.href = quoteLink.href;
        quote.target = '_blank';
        quote.rel = 'noopener noreferrer';
        quote.innerHTML = '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Cotizar este diseño';
        body.append(quote);
      }

      card.append(body);
      categoryCatalogGrid.append(card);
    });

    if (categoryCatalogEmpty) categoryCatalogEmpty.hidden = matches.length > 0;
  };

  const openCategoryCatalog = (category, label, trigger) => {
    openCatalogCategory = category;
    catalogTrigger = trigger || document.activeElement;
    if (categoryCatalogTitle) categoryCatalogTitle.textContent = label;
    renderCategoryCatalog();
    if (categoryCatalogModal) {
      categoryCatalogModal.classList.add('active');
      categoryCatalogModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      categoryCatalogClose?.focus();
    }
  };

  const closeCategoryCatalog = () => {
    if (!categoryCatalogModal) return;
    categoryCatalogModal.classList.remove('active');
    categoryCatalogModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    openCatalogCategory = null;
    catalogTrigger?.focus();
  };

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      updateGallery();
      openCategoryCatalog(btn.dataset.filter, btn.textContent.trim(), btn);
    });
  });

  if (gallerySearch) gallerySearch.addEventListener('input', updateGallery);
  updateGallery();

  /* ==========================================================================
     4. LIGHTBOX MODAL INTERACTIVO
     ========================================================================== */
  const lightbox = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCategory = document.getElementById('lightboxCategory');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxWhatsappBtn = document.getElementById('lightboxWhatsappBtn');
  const lightboxClose = document.getElementById('lightboxClose');

  const openLightbox = (item) => {
    const imgEl = item.querySelector('.gallery-thumb-wrap img');
    const badgeEl = item.querySelector('.gallery-badge');
    const titleEl = item.querySelector('.gallery-title');
    const descEl = item.querySelector('.gallery-desc');

    const imgSrc = imgEl ? imgEl.src : '';
    const category = badgeEl ? badgeEl.textContent.trim() : '';
    const title = titleEl ? titleEl.textContent.trim() : '';
    const desc = descEl ? descEl.textContent.trim() : '';

    if (lightboxImg) lightboxImg.src = imgSrc;
    if (lightboxCategory) lightboxCategory.textContent = category;
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxDesc) lightboxDesc.textContent = desc;

    // Actualizar enlace directo de WhatsApp
    if (lightboxWhatsappBtn) {
      const msg = encodeURIComponent(`Hola Cortinas DIANIX, vi en su sitio web el modelo "${title}" de la categoría "${category}" y deseo cotizar / agendar una visita.`);
      lightboxWhatsappBtn.href = `https://wa.me/${WHATSAPP_PHONE}?text=${msg}`;
    }

    if (lightbox) {
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  };

  const closeLightbox = () => {
    if (lightbox) {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

  // Click en botones de zoom de cada item
  document.querySelectorAll('.btn-zoom').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const parentItem = btn.closest('.gallery-item');
      if (parentItem) openLightbox(parentItem);
    });
  });

  // Click en la imagen misma de la tarjeta
  document.querySelectorAll('.gallery-thumb-wrap').forEach(wrap => {
    const image = wrap.querySelector('img');
    const parentItem = wrap.closest('.gallery-item');
    if (image && parentItem) {
      const categoryButton = document.querySelector(`.filter-btn[data-filter="${parentItem.dataset.category}"]`);
      image.setAttribute('role', 'button');
      image.setAttribute('tabindex', '0');
      image.setAttribute('aria-label', `Ver catálogo: ${categoryButton?.textContent.trim() || 'diseños'}`);
      image.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          wrap.click();
        }
      });
    }

    wrap.addEventListener('click', () => {
      const parentItem = wrap.closest('.gallery-item');
      if (parentItem) {
        const category = parentItem.dataset.category;
        const categoryButton = document.querySelector(`.filter-btn[data-filter="${category}"]`);
        filterBtns.forEach(button => {
          const isActive = button.dataset.filter === category;
          button.classList.toggle('active', isActive);
          button.setAttribute('aria-pressed', String(isActive));
        });
        updateGallery();
        openCategoryCatalog(category, categoryButton?.textContent.trim() || 'Catálogo de diseños', image || wrap);
      }
    });
  });

  if (categoryCatalogClose) categoryCatalogClose.addEventListener('click', closeCategoryCatalog);
  if (categoryCatalogModal) {
    categoryCatalogModal.addEventListener('click', (event) => {
      if (event.target === categoryCatalogModal) closeCategoryCatalog();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && categoryCatalogModal?.classList.contains('active')) {
      closeCategoryCatalog();
    }
    if (event.key === 'Tab' && categoryCatalogModal?.classList.contains('active')) {
      const focusable = categoryCatalogDialog?.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // Tecla Escape para cerrar Lightbox
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  /* ==========================================================================
     5. AGENDADOR INTERACTIVO DE VISITAS / COTIZADOR POR WHATSAPP
     ========================================================================== */
  const bookingForm = document.getElementById('bookingForm');
  const bookingDateInput = document.getElementById('bookDate');
  if (bookingDateInput) {
    const peruDateParts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    const peruToday = `${peruDateParts.find(part => part.type === 'year').value}-${peruDateParts.find(part => part.type === 'month').value}-${peruDateParts.find(part => part.type === 'day').value}`;
    bookingDateInput.min = peruToday;
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('bookName').value.trim();
      const phone = document.getElementById('bookPhone').value.trim();
      const product = document.getElementById('bookProduct').value;
      const windows = document.getElementById('bookWindows').value;
      const district = document.getElementById('bookDistrict').value.trim();
      const dateValue = document.getElementById('bookDate').value;
      const date = dateValue ? new Intl.DateTimeFormat('es-PE', {
        dateStyle: 'long', timeZone: 'UTC'
      }).format(new Date(`${dateValue}T12:00:00Z`)) : '';
      const time = document.getElementById('bookTime').value;
      const notes = document.getElementById('bookNotes').value.trim();

      let message = `*SOLICITUD DE VISITA A DOMICILIO - CORTINAS DIANIX*\n\n`;
      message += `👤 *Cliente:* ${name}\n`;
      if (phone) message += `📞 *Teléfono:* ${phone}\n`;
      message += `🪟 *Producto de Interés:* ${product}\n`;
      message += `🔢 *N° Aprox. de Ventanas/Espacios:* ${windows}\n`;
      message += `📍 *Distrito / Ubicación:* ${district}\n`;
      if (date) message += `📅 *Fecha Preferida:* ${date}\n`;
      if (time) message += `🕒 *Horario Preferido:* ${time}\n`;
      if (notes) message += `📝 *Detalles Adicionales:* ${notes}\n\n`;
      message += `_Deseo coordinar la visita técnica con muestrarios de telas._`;

      const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });
  }

  /* ==========================================================================
     6. FORMULARIO DE CONTACTO RÁPIDO
     ========================================================================== */
  const quickContactForm = document.getElementById('quickContactForm');
  if (quickContactForm) {
    quickContactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName').value.trim();
      const phone = document.getElementById('contactPhone').value.trim();
      const msg = document.getElementById('contactMessage').value.trim();

      let text = `*CONSULTA GENERAL - CORTINAS DIANIX*\n\n`;
      text += `👤 *Nombre:* ${name}\n`;
      text += `📞 *Teléfono:* ${phone}\n`;
      text += `💬 *Mensaje:* ${msg}`;

      window.open(`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    });
  }

  const testimonialForm = document.getElementById('testimonialForm');
  if (testimonialForm) {
    testimonialForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('testimonialName').value.trim();
      const rating = document.getElementById('testimonialRating').value;
      const comment = document.getElementById('testimonialComment').value.trim();
      const consent = document.getElementById('testimonialConsent').checked;
      const stars = '★'.repeat(Number(rating)) + '☆'.repeat(5 - Number(rating));

      const message = [
        '*COMENTARIO DE CLIENTE - CORTINAS DIANIX*',
        '',
        `👤 *Nombre:* ${name}`,
        `⭐ *Calificación:* ${stars} (${rating}/5)`,
        `💬 *Comentario:* ${comment}`,
        `📝 *Permiso para publicar nombre y comentario:* ${consent ? 'Sí' : 'No'}`
      ].join('\n');

      window.open(`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    });
  }

  /* ========================================================================== 
     7. ACORDEÓN DE PREGUNTAS FRECUENTES (FAQS)
     ========================================================================== */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (questionBtn) {
      questionBtn.addEventListener('click', () => {
        const isActive = item.classList.contains('active');

        // Cerrar los demás acordeones para mantener orden
        faqItems.forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.classList.remove('active');
            const otherButton = otherItem.querySelector('.faq-question');
            if (otherButton) otherButton.setAttribute('aria-expanded', 'false');
          }
        });

        // Alternar el actual
        if (isActive) {
          item.classList.remove('active');
          questionBtn.setAttribute('aria-expanded', 'false');
        } else {
          item.classList.add('active');
          questionBtn.setAttribute('aria-expanded', 'true');
        }
      });
    }
  });

  /* ==========================================================================
     8. ANIMACIONES AL DESPLAZARSE (REVEAL ON SCROLL)
     ========================================================================== */
  const observerOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.reveal-on-scroll').forEach(element => {
    revealObserver.observe(element);
  });
});

