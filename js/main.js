/* main.js - Kuhlez Touch */
/* ✅ WhatsApp number for the business */
const WHATSAPP_NUMBER = '+27794018756';

document.addEventListener('DOMContentLoaded', function () {
  // Initialize AOS
  if (typeof AOS !== 'undefined') {
    AOS.init({ duration: 800, once: true });
  }

  // WhatsApp button logic
  const waBtn = document.getElementById('whatsapp-float-btn');
  const waPopup = document.getElementById('whatsapp-popup');

  if (waBtn) {
    waBtn.addEventListener('click', function () {
      const cleanNumber = WHATSAPP_NUMBER.replace(/\D/g, ''); // Strips out +, spaces, dashes → 27794018756
      const url = `https://wa.me/${cleanNumber}`;
      window.open(url, '_blank');
    });
  }

  // Close popup when clicking elsewhere
  document.addEventListener('click', function (e) {
    if (!waPopup || !waPopup.classList.contains('visible')) return;
    if (!waPopup.contains(e.target) && e.target !== waBtn) {
      waPopup.classList.remove('visible');
    }
  });

  // ✅ Lightbox — now uses event delegation so dynamically loaded
  //    Sharon products (injected by loadProducts) also work
  document.addEventListener('click', function (e) {
    const el = e.target.closest('[data-lightbox]');
    if (!el) return;
    e.preventDefault();
    const src = el.tagName === 'IMG' ? el.src : el.querySelector('img').src;
    openLightbox(src);
  });

  // Carousel swipe (Bootstrap 5 compatible)
  document.querySelectorAll('.carousel').forEach(car => {
    let startX = 0;
    car.addEventListener('touchstart', e => startX = e.touches[0].clientX, { passive: true });
    car.addEventListener('touchend', e => {
      const endX = e.changedTouches[0].clientX;
      const diff = startX - endX;
      if (Math.abs(diff) > 50) {
        const bsCarousel = bootstrap.Carousel.getInstance(car) || new bootstrap.Carousel(car);
        bsCarousel[diff > 0 ? 'next' : 'prev']();
      }
    }, { passive: true });
  });

  // ✅ Load products from JSON on shop.html (wigs, braids & Sharon's hair care)
  if (
    document.getElementById('wigs-container') ||
    document.getElementById('braids-container') ||
    document.getElementById('sharon-container')
  ) {
    loadProducts();
  }
});

// Simple lightbox
function openLightbox(src) {
  const overlay = document.createElement('div');
  overlay.id = 'simple-lightbox';
  overlay.style.cssText = `
    position: fixed; inset: 0; background: rgba(0,0,0,0.9);
    display: flex; align-items: center; justify-content: center;
    z-index: 2000; cursor: pointer; padding: 20px;
  `;
  const img = document.createElement('img');
  img.src = src;
  img.style.cssText = `
    max-width: 90%; max-height: 90%; border-radius: 12px;
    box-shadow: 0 10px 40px rgba(0,0,0,0.7);
  `;
  overlay.appendChild(img);
  document.body.appendChild(overlay);
  overlay.addEventListener('click', () => overlay.remove());
}

// Fallback scroll animation
(function () {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('in-view');
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('[data-fade]').forEach(el => observer.observe(el));
})();

// ✅ Product loader function — renders wigs, braids & Sharon's products
async function loadProducts() {
  try {
    const response = await fetch('data/products.json');
    if (!response.ok) throw new Error('Failed to load products');
    const data = await response.json();

    const cleanNumber = WHATSAPP_NUMBER.replace(/\D/g, '');

    // Helper: build a product card
    function productCard(product, cols, btnLabel, btnClass, btnHref) {
      return `
        <div class="${cols}">
          <div class="card p-3 h-100 sharon-card">
            <img src="${product.image}" loading="lazy" class="img-fluid rounded mb-2"
                 alt="${product.alt}" data-lightbox="products">
            <h5 class="card-title">${product.name}</h5>
            <p class="text-light opacity-75 small">${product.description}</p>
            <p><strong class="text-gold">${product.price}</strong></p>
            <a class="btn btn-sm ${btnClass} w-100" href="${btnHref}" ${btnHref.startsWith('http') ? 'target="_blank"' : ''}>${btnLabel}</a>
          </div>
        </div>`;
    }

    // Render wigs
    const wigsContainer = document.getElementById('wigs-container');
    if (wigsContainer && data.wigs) {
      wigsContainer.innerHTML = data.wigs.map(product =>
        productCard(product, 'col-md-6 col-lg-4', 'Order / Enquire', 'btn-primary', 'contact.html?service=wigs')
      ).join('');
    }

    // Render braids
    const braidsContainer = document.getElementById('braids-container');
    if (braidsContainer && data.braids) {
      braidsContainer.innerHTML = data.braids.map(product =>
        productCard(product, 'col-md-6 col-lg-3', 'Buy Now', 'btn-primary', 'contact.html?service=braids')
      ).join('');
    }

    // ✅ NEW: Render Sharon's hair care products (direct WhatsApp order)
    const sharonContainer = document.getElementById('sharon-container');
    if (sharonContainer && data.sharon) {
      sharonContainer.innerHTML = data.sharon.map(product => {
        const msg = encodeURIComponent(`Hi Kuhlez Touch! I would like to order: ${product.name} (${product.price})`);
        const waLink = `https://wa.me/${cleanNumber}?text=${msg}`;
        return productCard(product, 'col-md-6 col-lg-4', 'Order on WhatsApp', 'btn-gold', waLink);
      }).join('');
    }

  } catch (error) {
    console.error('Error loading products:', error);
  }
}