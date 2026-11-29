import { catalogos } from './index.js';

const gallery = document.getElementById('galleryGrid');

if (gallery) {
  catalogos.forEach(category => {
    category.designs.forEach(design => {
      const alreadyInPage = [...gallery.querySelectorAll('.gallery-title')]
        .some(title => title.textContent.trim() === design.title);
      if (alreadyInPage) return;

      const item = document.createElement('article');
      item.className = 'gallery-item';
      item.dataset.category = category.id;

      const thumb = document.createElement('div');
      thumb.className = 'gallery-thumb-wrap';
      const image = document.createElement('img');
      image.src = design.image;
      image.alt = design.alt;
      image.loading = 'lazy';
      const badge = document.createElement('span');
      badge.className = 'gallery-badge';
      badge.textContent = design.badge || category.label;
      const actionsOverlay = document.createElement('div');
      actionsOverlay.className = 'gallery-overlay-actions';
      const zoom = document.createElement('button');
      zoom.type = 'button';
      zoom.className = 'btn-zoom';
      zoom.title = 'Ver foto completa';
      zoom.setAttribute('aria-label', `Ver foto de ${design.title}`);
      zoom.innerHTML = '<i class="fa-solid fa-magnifying-glass-plus" aria-hidden="true"></i>';
      actionsOverlay.append(zoom);
      thumb.append(image, badge, actionsOverlay);

      const body = document.createElement('div');
      body.className = 'gallery-body';
      const title = document.createElement('h3');
      title.className = 'gallery-title';
      title.textContent = design.title;
      const description = document.createElement('p');
      description.className = 'gallery-desc';
      description.textContent = design.description;
      const footer = document.createElement('div');
      footer.className = 'gallery-actions';
      const detail = document.createElement('div');
      detail.className = 'gallery-specs';
      detail.textContent = design.detail || category.label;
      const quote = document.createElement('a');
      quote.className = 'btn btn-soft btn-sm';
      quote.href = `https://wa.me/51945271630?text=${encodeURIComponent(design.quote || `Hola Cortinas DIANIX, deseo cotizar ${design.title}`)}`;
      quote.target = '_blank';
      quote.rel = 'noopener noreferrer';
      quote.innerHTML = '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Cotizar';
      footer.append(detail, quote);
      body.append(title, description, footer);
      item.append(thumb, body);
      gallery.append(item);
    });
  });
}
