/**
 * Contact Page Logic
 * Lycée d'Excellence Nelson Mandela
 */

const ContactModule = {
  mapInitialized: false,

  init() {
    this.setupContactForm();
    this.setupFaqAccordion();
    this.initMap();
  },

  setupContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');

      const nom = document.getElementById('contact-nom').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const telephone = document.getElementById('contact-tel').value.trim();
      const categorie = document.getElementById('contact-cat').value;
      const sujet = document.getElementById('contact-sujet').value.trim();
      const message = document.getElementById('contact-message').value.trim();

      if (!nom || !email || !message) {
        App.showToast('Veuillez remplir votre nom, votre email et votre message.', 'warning');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Envoi en cours...';

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nom, email, telephone, categorie, sujet, message })
        });

        const data = await res.json();
        if (data.success) {
          App.showToast('Votre message a été transmis avec succès au secrétariat.', 'success', 'Message envoyé');
          form.reset();
        } else {
          App.showToast(data.message || 'Erreur lors de l’envoi.', 'error');
        }
      } catch (err) {
        App.showToast('Erreur de communication avec le serveur.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane mr-2"></i> Envoyer le message';
      }
    });
  },

  initMap() {
    const mapContainer = document.getElementById('contact-map');
    if (!mapContainer || this.mapInitialized || typeof L === 'undefined') return;

    try {
      // Abidjan Cocody coordinates as representative excellence campus
      const campusCoords = [5.3600, -3.9700];
      const map = L.map('contact-map', { scrollWheelZoom: false }).setView(campusCoords, 14);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      // Custom marker icon
      const customIcon = L.divIcon({
        className: 'custom-map-pin',
        html: `<div style="background-color: #0f2b5c; color: #fbbf24; width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.3); border: 2px solid white; font-size: 18px;"><i class="fas fa-graduation-cap"></i></div>`,
        iconSize: [38, 38],
        iconAnchor: [19, 19]
      });

      L.marker(campusCoords, { icon: customIcon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: sans-serif; font-size: 13px; line-height: 1.4;">
            <b style="color: #0f2b5c;">Lycée d'Excellence Nelson Mandela</b><br>
            Avenue de l'Excellence Académique, Cocody<br>
            <span style="color: #10b981; font-weight: bold;">Ouvert : 07h30 - 17h30</span>
          </div>
        `)
        .openPopup();

      this.mapInitialized = true;
    } catch (err) {
      console.error('Leaflet Map load error:', err);
    }
  },

  setupFaqAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
      const btn = item.querySelector('.faq-toggle');
      const content = item.querySelector('.faq-content');
      const icon = item.querySelector('.faq-icon');

      if (!btn || !content) return;

      btn.addEventListener('click', () => {
        const isHidden = content.classList.contains('hidden');

        // Close all other
        faqItems.forEach(other => {
          const oc = other.querySelector('.faq-content');
          const oi = other.querySelector('.faq-icon');
          if (oc) oc.classList.add('hidden');
          if (oi) oi.style.transform = 'rotate(0deg)';
        });

        if (isHidden) {
          content.classList.remove('hidden');
          if (icon) icon.style.transform = 'rotate(180deg)';
        } else {
          content.classList.add('hidden');
          if (icon) icon.style.transform = 'rotate(0deg)';
        }
      });
    });
  }
};

window.ContactModule = ContactModule;
