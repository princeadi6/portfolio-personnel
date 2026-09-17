/**
 * Home Page Logic
 * Lycée d'Excellence Nelson Mandela
 */

const HomeModule = {
  announcements: [],
  selectedCategory: 'all',
  countdownInterval: null,

  init() {
    this.startCountdown();
    this.fetchAnnouncements();
    this.setupCategoryFilter();
    this.setupQuickLinks();
  },

  startCountdown() {
    if (this.countdownInterval) clearInterval(this.countdownInterval);

    // Target deadline: 15 Oct 2026 23:59:59
    const targetDate = new Date('2026-10-15T23:59:59').getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      const daysEl = document.getElementById('cd-days');
      const hoursEl = document.getElementById('cd-hours');
      const minutesEl = document.getElementById('cd-minutes');
      const secondsEl = document.getElementById('cd-seconds');

      if (!daysEl) return;

      if (distance < 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minutesEl.textContent = '00';
        secondsEl.textContent = '00';
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      daysEl.textContent = String(days).padStart(2, '0');
      hoursEl.textContent = String(hours).padStart(2, '0');
      minutesEl.textContent = String(minutes).padStart(2, '0');
      secondsEl.textContent = String(seconds).padStart(2, '0');
    };

    updateTimer();
    this.countdownInterval = setInterval(updateTimer, 1000);
  },

  async fetchAnnouncements() {
    const container = document.getElementById('announcements-container');
    if (!container) return;

    try {
      const res = await fetch('/api/announcements');
      const data = await res.json();

      if (data.success) {
        this.announcements = data.announcements;
        this.renderAnnouncements();
      }
    } catch (err) {
      console.error('Error fetching announcements:', err);
      container.innerHTML = '<div class="text-center text-slate-500 py-8">Impossible de charger les actualités pour le moment.</div>';
    }
  },

  setupCategoryFilter() {
    const buttons = document.querySelectorAll('.announcement-filter-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => {
          b.classList.remove('bg-navy-800', 'text-white');
          b.classList.add('bg-slate-100', 'text-slate-700');
        });
        btn.classList.add('bg-navy-800', 'text-white');
        btn.classList.remove('bg-slate-100', 'text-slate-700');

        this.selectedCategory = btn.getAttribute('data-cat');
        this.renderAnnouncements();
      });
    });
  },

  renderAnnouncements() {
    const container = document.getElementById('announcements-container');
    if (!container) return;

    let filtered = this.announcements;
    if (this.selectedCategory !== 'all') {
      filtered = this.announcements.filter(a => a.category.toLowerCase() === this.selectedCategory.toLowerCase());
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="col-span-full text-center py-12 bg-slate-50 rounded-2xl border border-slate-200">
          <i class="fas fa-newspaper text-slate-400 text-4xl mb-3"></i>
          <p class="text-slate-600 font-medium">Aucune annonce dans cette catégorie pour l'instant.</p>
        </div>
      `;
      return;
    }

    const categoryColors = {
      'Inscriptions': 'bg-amber-100 text-amber-800 border-amber-300',
      'Pédagogie': 'bg-emerald-100 text-emerald-800 border-emerald-300',
      'Événement': 'bg-blue-100 text-blue-800 border-blue-300',
      'Bourses': 'bg-purple-100 text-purple-800 border-purple-300'
    };

    container.innerHTML = filtered.map(item => `
      <div class="bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 flex flex-col justify-between group">
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="text-xs font-bold px-3 py-1 rounded-full border ${categoryColors[item.category] || 'bg-slate-100 text-slate-800 border-slate-300'}">
              ${item.category}
            </span>
            <div class="flex items-center text-xs text-slate-400 font-medium">
              <i class="far fa-calendar-alt mr-1.5"></i>
              ${new Date(item.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
          </div>

          <h3 class="text-lg font-bold text-slate-900 group-hover:text-blue-900 transition-colors mb-2 leading-snug">
            ${item.title}
          </h3>

          <p class="text-slate-600 text-sm leading-relaxed mb-4 line-clamp-3">
            ${item.summary}
          </p>
        </div>

        <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
          <span class="text-xs font-semibold ${item.is_urgent ? 'text-red-600 flex items-center' : 'text-slate-400'}">
            ${item.is_urgent ? '<i class="fas fa-bell mr-1 animate-bounce"></i> Urgent' : item.badge || 'Annonce officielle'}
          </span>
          <button onclick="HomeModule.openAnnouncementModal(${item.id})" class="text-sm font-semibold text-blue-900 hover:text-amber-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            Lire plus <i class="fas fa-arrow-right text-xs"></i>
          </button>
        </div>
      </div>
    `).join('');
  },

  openAnnouncementModal(id) {
    const item = this.announcements.find(a => a.id === id);
    if (!item) return;

    const modal = document.getElementById('announcement-modal');
    if (!modal) return;

    document.getElementById('modal-ann-category').textContent = item.category;
    document.getElementById('modal-ann-date').textContent = new Date(item.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    document.getElementById('modal-ann-title').textContent = item.title;
    document.getElementById('modal-ann-content').innerHTML = `
      <p class="text-base text-slate-700 leading-relaxed font-medium mb-4">${item.summary}</p>
      <div class="text-slate-600 leading-relaxed whitespace-pre-line text-sm">${item.content || item.summary}</div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
  },

  closeAnnouncementModal() {
    const modal = document.getElementById('announcement-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  },

  setupQuickLinks() {
    const closeBtn = document.getElementById('close-ann-modal');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.closeAnnouncementModal());
    }
  }
};

window.HomeModule = HomeModule;
