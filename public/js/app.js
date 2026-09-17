/**
 * Main Application Framework & Router
 * Lycée d'Excellence Nelson Mandela
 */

const App = {
  currentPage: 'home',
  settings: {},

  init() {
    this.setupNavigation();
    this.setupMobileMenu();
    this.fetchSettings();
    this.handleRoute();

    window.addEventListener('popstate', () => this.handleRoute());
  },

  async fetchSettings() {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.success) {
        this.settings = data.settings;
        this.applySettings();
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
  },

  applySettings() {
    if (this.settings.school_name) {
      document.querySelectorAll('.school-name-text').forEach(el => el.textContent = this.settings.school_name);
    }
    if (this.settings.school_phone) {
      document.querySelectorAll('.school-phone-text').forEach(el => el.textContent = this.settings.school_phone);
    }
    if (this.settings.school_email) {
      document.querySelectorAll('.school-email-text').forEach(el => el.textContent = this.settings.school_email);
    }
    if (this.settings.school_address) {
      document.querySelectorAll('.school-address-text').forEach(el => el.textContent = this.settings.school_address);
    }
    if (this.settings.registration_fee) {
      document.querySelectorAll('.registration-fee-text').forEach(el => {
        el.textContent = `${Number(this.settings.registration_fee).toLocaleString('fr-FR')} ${this.settings.registration_fee_currency || 'FCFA'}`;
      });
    }
  },

  setupNavigation() {
    document.querySelectorAll('[data-route]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const route = link.getAttribute('data-route');
        this.navigateTo(route);
      });
    });
  },

  setupMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    const closeBtn = document.getElementById('close-mobile-menu');

    if (btn && menu) {
      btn.addEventListener('click', () => {
        menu.classList.toggle('hidden');
      });
    }
    if (closeBtn && menu) {
      closeBtn.addEventListener('click', () => {
        menu.classList.add('hidden');
      });
    }

    // Close on link click
    if (menu) {
      menu.querySelectorAll('[data-route]').forEach(link => {
        link.addEventListener('click', () => {
          menu.classList.add('hidden');
        });
      });
    }
  },

  navigateTo(pageId, queryParams = null) {
    if (pageId === this.currentPage && !queryParams) return;

    window.history.pushState({ page: pageId, query: queryParams }, '', `/#${pageId}${queryParams ? '?' + queryParams : ''}`);
    this.showPage(pageId, queryParams);
  },

  handleRoute() {
    const hash = window.location.hash.replace('#', '') || 'home';
    const [page, query] = hash.split('?');
    this.showPage(page || 'home', query);
  },

  showPage(pageId, query = null) {
    const pages = ['home', 'about', 'register', 'tracking', 'contact', 'admin'];
    const targetPage = pages.includes(pageId) ? pageId : 'home';

    pages.forEach(p => {
      const el = document.getElementById(`page-${p}`);
      if (el) {
        if (p === targetPage) {
          el.classList.remove('hidden');
        } else {
          el.classList.add('hidden');
        }
      }
    });

    // Update active nav links
    document.querySelectorAll('[data-route]').forEach(link => {
      if (link.getAttribute('data-route') === targetPage) {
        link.classList.add('text-amber-400', 'font-bold');
        link.classList.remove('text-slate-200');
      } else {
        link.classList.remove('text-amber-400', 'font-bold');
        link.classList.add('text-slate-200');
      }
    });

    this.currentPage = targetPage;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Trigger page-specific hooks
    if (targetPage === 'home' && window.HomeModule) window.HomeModule.init();
    if (targetPage === 'about' && window.AboutModule) window.AboutModule.init();
    if (targetPage === 'register' && window.RegisterModule) window.RegisterModule.init();
    if (targetPage === 'tracking' && window.TrackingModule) window.TrackingModule.init(query);
    if (targetPage === 'contact' && window.ContactModule) window.ContactModule.init();
    if (targetPage === 'admin' && window.AdminModule) window.AdminModule.init();
  },

  // Toast Notification Utility
  showToast(message, type = 'success', title = '') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    const bgColors = {
      success: 'bg-emerald-600 text-white',
      error: 'bg-red-600 text-white',
      warning: 'bg-amber-600 text-white',
      info: 'bg-blue-600 text-white'
    };
    const icons = {
      success: 'fa-check-circle',
      error: 'fa-exclamation-circle',
      warning: 'fa-triangle-exclamation',
      info: 'fa-info-circle'
    };

    toast.className = `flex items-start p-4 mb-3 rounded-xl shadow-xl transition-all duration-300 transform translate-y-2 opacity-0 ${bgColors[type] || bgColors.info} max-w-md w-full border border-white/20`;
    toast.innerHTML = `
      <div class="mr-3 text-2xl"><i class="fas ${icons[type] || icons.info}"></i></div>
      <div class="flex-1">
        ${title ? `<div class="font-bold text-sm mb-0.5">${title}</div>` : ''}
        <div class="text-sm font-medium leading-snug">${message}</div>
      </div>
      <button class="ml-3 text-white/80 hover:text-white" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.remove('translate-y-2', 'opacity-0');
    }, 10);

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-x-full');
      setTimeout(() => toast.remove(), 300);
    }, 4500);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
