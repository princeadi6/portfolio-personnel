/**
 * Admin Dashboard & Management Portal Logic
 * Lycée d'Excellence Nelson Mandela
 */

const AdminModule = {
  token: localStorage.getItem('mandela_admin_token') || null,
  adminUser: null,
  inscriptions: [],
  currentTab: 'inscriptions', // 'inscriptions', 'stats', 'announcements', 'emails', 'settings'
  charts: {},

  init() {
    this.checkAuth();
    this.setupLoginForm();
    this.setupTabNavigation();
    this.setupFilters();
    this.setupAnnouncementForm();
    this.setupSettingsForm();
  },

  async checkAuth() {
    const loginView = document.getElementById('admin-login-view');
    const dashboardView = document.getElementById('admin-dashboard-view');

    if (!this.token) {
      if (loginView) loginView.classList.remove('hidden');
      if (dashboardView) dashboardView.classList.add('hidden');
      return;
    }

    try {
      const res = await fetch('/api/admin/me', {
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      const data = await res.json();

      if (data.success && data.admin) {
        this.adminUser = data.admin;
        if (loginView) loginView.classList.add('hidden');
        if (dashboardView) dashboardView.classList.remove('hidden');

        document.getElementById('admin-user-name').textContent = data.admin.nom;
        this.loadDashboardData();
      } else {
        this.logout();
      }
    } catch (err) {
      this.logout();
    }
  },

  setupLoginForm() {
    const form = document.getElementById('admin-login-form');
    const demoBtn = document.getElementById('admin-demo-login-btn');

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('admin-login-email').value;
        const password = document.getElementById('admin-login-pass').value;
        await this.login(email, password);
      });
    }

    if (demoBtn) {
      demoBtn.addEventListener('click', async () => {
        document.getElementById('admin-login-email').value = 'admin@lycee-mandela.edu';
        document.getElementById('admin-login-pass').value = 'admin123';
        await this.login('admin@lycee-mandela.edu', 'admin123');
      });
    }

    const logoutBtn = document.getElementById('admin-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => this.logout());
    }
  },

  async login(email, password) {
    const btn = document.getElementById('admin-login-submit-btn');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Connexion...';
    }

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (data.success && data.token) {
        this.token = data.token;
        localStorage.setItem('mandela_admin_token', data.token);
        this.adminUser = data.admin;
        App.showToast(`Bienvenue dans l'espace administration, ${data.admin.nom} !`, 'success', 'Connexion réussie');
        this.checkAuth();
      } else {
        App.showToast(data.message || 'Identifiants invalides.', 'error', 'Erreur de connexion');
      }
    } catch (err) {
      App.showToast('Erreur lors de la connexion au serveur.', 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-arrow-right-to-bracket mr-2"></i> Se Connecter';
      }
    }
  },

  logout() {
    this.token = null;
    this.adminUser = null;
    localStorage.removeItem('mandela_admin_token');
    fetch('/api/admin/logout', { method: 'POST' });

    const loginView = document.getElementById('admin-login-view');
    const dashboardView = document.getElementById('admin-dashboard-view');
    if (loginView) loginView.classList.remove('hidden');
    if (dashboardView) dashboardView.classList.add('hidden');
    App.showToast('Vous avez été déconnecté.', 'info');
  },

  setupTabNavigation() {
    const navButtons = document.querySelectorAll('.admin-nav-tab');
    navButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        this.switchTab(tab);
      });
    });
  },

  switchTab(tab) {
    this.currentTab = tab;

    document.querySelectorAll('.admin-nav-tab').forEach(b => {
      if (b.getAttribute('data-tab') === tab) {
        b.classList.add('bg-navy-800', 'text-amber-400', 'font-bold');
        b.classList.remove('text-slate-600', 'hover:bg-slate-100');
      } else {
        b.classList.remove('bg-navy-800', 'text-amber-400', 'font-bold');
        b.classList.add('text-slate-600', 'hover:bg-slate-100');
      }
    });

    ['inscriptions', 'stats', 'announcements', 'emails', 'settings'].forEach(t => {
      const el = document.getElementById(`admin-view-${t}`);
      if (el) {
        if (t === tab) el.classList.remove('hidden');
        else el.classList.add('hidden');
      }
    });

    if (tab === 'inscriptions') this.fetchInscriptions();
    if (tab === 'stats') this.loadStats();
    if (tab === 'announcements') this.loadAnnouncements();
    if (tab === 'emails') this.loadEmails();
    if (tab === 'settings') this.loadSettingsForm();
  },

  async loadDashboardData() {
    await this.fetchInscriptions();
    await this.loadStats();
  },

  setupFilters() {
    const searchInput = document.getElementById('admin-search-input');
    const classFilter = document.getElementById('admin-filter-classe');
    const statusFilter = document.getElementById('admin-filter-statut');
    const sortSelect = document.getElementById('admin-sort-select');

    const triggerFetch = () => this.fetchInscriptions();

    if (searchInput) searchInput.addEventListener('input', () => this.debounce(triggerFetch, 300)());
    if (classFilter) classFilter.addEventListener('change', triggerFetch);
    if (statusFilter) statusFilter.addEventListener('change', triggerFetch);
    if (sortSelect) sortSelect.addEventListener('change', triggerFetch);

    // Export Excel button
    const exportExcelBtn = document.getElementById('admin-export-excel-btn');
    if (exportExcelBtn) {
      exportExcelBtn.addEventListener('click', () => {
        const classe = classFilter ? classFilter.value : 'all';
        const statut = statusFilter ? statusFilter.value : 'all';
        window.open(`/api/admin/export/excel?classe=${encodeURIComponent(classe)}&statut=${encodeURIComponent(statut)}`, '_blank');
      });
    }
  },

  debounce(func, wait) {
    let timeout;
    return (...args) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  },

  async fetchInscriptions() {
    const tableBody = document.getElementById('admin-inscriptions-tbody');
    const countBadge = document.getElementById('admin-total-inscriptions-badge');
    if (!tableBody) return;

    const search = document.getElementById('admin-search-input')?.value || '';
    const classe = document.getElementById('admin-filter-classe')?.value || 'all';
    const statut = document.getElementById('admin-filter-statut')?.value || 'all';
    const sort = document.getElementById('admin-sort-select')?.value || 'date_desc';

    tableBody.innerHTML = `<tr><td colspan="8" class="text-center py-8 text-slate-500"><i class="fas fa-spinner fa-spin mr-2"></i> Chargement des dossiers...</td></tr>`;

    try {
      const url = `/api/admin/inscriptions?search=${encodeURIComponent(search)}&classe=${encodeURIComponent(classe)}&statut=${encodeURIComponent(statut)}&sort=${encodeURIComponent(sort)}`;
      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      const data = await res.json();

      if (data.success) {
        this.inscriptions = data.inscriptions;
        if (countBadge) countBadge.textContent = `${data.total} dossier(s)`;
        this.renderInscriptionsTable(data.inscriptions);
      }
    } catch (err) {
      tableBody.innerHTML = `<tr><td colspan="8" class="text-center py-8 text-red-500">Erreur lors de la récupération des dossiers.</td></tr>`;
    }
  },

  renderInscriptionsTable(list) {
    const tableBody = document.getElementById('admin-inscriptions-tbody');
    if (!tableBody) return;

    if (list.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="8" class="text-center py-12 text-slate-500">
            <i class="fas fa-folder-open text-3xl mb-2 text-slate-300"></i>
            <p class="font-medium">Aucun dossier trouvé pour ces critères de recherche.</p>
          </td>
        </tr>
      `;
      return;
    }

    const statusBadges = {
      'Validé': 'bg-emerald-100 text-emerald-800 border-emerald-300',
      'En attente': 'bg-amber-100 text-amber-800 border-amber-300',
      'Incomplet': 'bg-orange-100 text-orange-800 border-orange-300',
      'Rejeté': 'bg-red-100 text-red-800 border-red-300'
    };

    tableBody.innerHTML = list.map(item => `
      <tr class="hover:bg-slate-50 border-b border-slate-100 transition-colors">
        <td class="px-4 py-3.5">
          <span class="font-mono font-bold text-xs text-navy-900 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
            ${item.tracking_number}
          </span>
        </td>
        <td class="px-4 py-3.5">
          <div class="flex items-center gap-3">
            <img src="${item.photo_url || '/uploads/default-avatar.png'}" class="w-9 h-9 rounded-full object-cover border border-slate-200 shadow-xs" />
            <div>
              <div class="font-bold text-xs text-navy-900">${item.nom} ${item.prenom}</div>
              <div class="text-[11px] text-slate-500">${item.email}</div>
            </div>
          </div>
        </td>
        <td class="px-4 py-3.5">
          <span class="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded mr-1">${item.classe_demandee}</span>
          <div class="text-[11px] text-slate-500 truncate max-w-[160px]">${item.filiere_souhaitee}</div>
        </td>
        <td class="px-4 py-3.5">
          <span class="font-bold text-xs ${item.moyenne_generale >= 14 ? 'text-emerald-600 font-black' : (item.moyenne_generale >= 10 ? 'text-blue-600' : 'text-red-600')}">
            ${item.moyenne_generale} / 20
          </span>
        </td>
        <td class="px-4 py-3.5">
          <div class="text-xs font-semibold text-slate-700">${item.mode_paiement}</div>
          <div class="text-[11px] text-slate-400">${item.reference_paiement || 'Paiement direct'}</div>
        </td>
        <td class="px-4 py-3.5">
          <span class="inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full border ${statusBadges[item.statut] || 'bg-slate-100 text-slate-800'}">
            <span class="w-1.5 h-1.5 rounded-full mr-1.5 ${item.statut === 'Validé' ? 'bg-emerald-500' : (item.statut === 'Rejeté' ? 'bg-red-500' : (item.statut === 'Incomplet' ? 'bg-orange-500' : 'bg-amber-500'))}"></span>
            ${item.statut}
          </span>
        </td>
        <td class="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
          ${new Date(item.created_at).toLocaleDateString('fr-FR')}
        </td>
        <td class="px-4 py-3.5 text-right whitespace-nowrap">
          <div class="flex items-center justify-end gap-1.5">
            <button onclick="AdminModule.openDossierModal(${item.id})" class="p-2 bg-navy-800 text-amber-400 rounded-lg hover:bg-navy-900 transition-colors shadow-xs" title="Examiner le dossier">
              <i class="fas fa-eye text-xs"></i>
            </button>
            <a href="/api/inscriptions/${item.tracking_number}/pdf" target="_blank" class="p-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors" title="Imprimer attestation">
              <i class="fas fa-print text-xs"></i>
            </a>
            <button onclick="AdminModule.deleteDossier(${item.id})" class="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors" title="Supprimer">
              <i class="fas fa-trash text-xs"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  async openDossierModal(id) {
    try {
      const res = await fetch(`/api/admin/inscriptions/${id}`, {
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      const data = await res.json();
      if (!data.success || !data.inscription) return;

      const d = data.inscription;
      const modal = document.getElementById('admin-dossier-modal');
      const content = document.getElementById('admin-dossier-modal-content');

      content.innerHTML = `
        <div class="space-y-6">
          <!-- Header info -->
          <div class="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-navy-900 text-white">
            <div class="flex items-center gap-4">
              <img src="${d.photo_url || '/uploads/default-avatar.png'}" class="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400" />
              <div>
                <span class="text-xs text-amber-400 font-bold uppercase tracking-wider">Dossier N° ${d.tracking_number}</span>
                <h3 class="text-xl font-bold">${d.nom} ${d.prenom}</h3>
                <p class="text-xs text-slate-300">${d.sexe === 'F' ? 'Féminin' : 'Masculin'} • Né(e) le ${d.date_naissance} à ${d.lieu_naissance} (${d.nationalite})</p>
              </div>
            </div>
            <div class="text-right">
              <span class="px-3 py-1 rounded-full text-xs font-bold ${d.statut === 'Validé' ? 'bg-emerald-500' : (d.statut === 'Rejeté' ? 'bg-red-500' : (d.statut === 'Incomplet' ? 'bg-orange-500' : 'bg-amber-500'))} text-white">
                ${d.statut}
              </span>
              <div class="text-xs text-slate-400 mt-1">Déposé le ${new Date(d.created_at).toLocaleString('fr-FR')}</div>
            </div>
          </div>

          <!-- 3 Columns details -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <!-- Col 1: Scolarité -->
            <div class="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <h4 class="font-bold text-navy-900 text-sm mb-3 flex items-center gap-2"><i class="fas fa-graduation-cap text-amber-500"></i> Scolarité</h4>
              <div class="space-y-2">
                <div><span class="text-slate-500">Classe demandée :</span> <span class="font-bold text-navy-900">${d.classe_demandee}</span></div>
                <div><span class="text-slate-500">Filière souhaitée :</span> <span class="font-semibold text-slate-800">${d.filiere_souhaitee}</span></div>
                <div><span class="text-slate-500">Moyenne précédente :</span> <span class="font-bold text-emerald-600">${d.moyenne_generale} / 20</span></div>
                <div><span class="text-slate-500">Redoublant :</span> <span class="font-semibold text-slate-800">${d.redoublant}</span></div>
                <div><span class="text-slate-500">Origine :</span> <span class="font-semibold text-slate-800">${d.etablissement_origine}</span></div>
              </div>
            </div>

            <!-- Col 2: Parent / Tuteur -->
            <div class="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <h4 class="font-bold text-navy-900 text-sm mb-3 flex items-center gap-2"><i class="fas fa-user-group text-blue-600"></i> Parent / Tuteur</h4>
              <div class="space-y-2">
                <div><span class="text-slate-500">Père :</span> <span class="font-semibold text-slate-800">${d.nom_pere || 'Non renseigné'}</span></div>
                <div><span class="text-slate-500">Mère :</span> <span class="font-semibold text-slate-800">${d.nom_mere || 'Non renseignée'}</span></div>
                <div><span class="text-slate-500">Profession :</span> <span class="font-semibold text-slate-800">${d.profession_parent}</span></div>
                <div><span class="text-slate-500">Tél Parent :</span> <span class="font-semibold text-slate-800">${d.telephone_parent}</span></div>
                <div><span class="text-slate-500">Email Parent :</span> <span class="font-semibold text-slate-800">${d.email_parent}</span></div>
              </div>
            </div>

            <!-- Col 3: Paiement & Contacts -->
            <div class="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <h4 class="font-bold text-navy-900 text-sm mb-3 flex items-center gap-2"><i class="fas fa-credit-card text-emerald-600"></i> Paiement & Contact</h4>
              <div class="space-y-2">
                <div><span class="text-slate-500">Mode :</span> <span class="font-bold text-emerald-700">${d.mode_paiement}</span></div>
                <div><span class="text-slate-500">Montant :</span> <span class="font-bold text-slate-800">${d.frais_inscription} FCFA</span></div>
                <div><span class="text-slate-500">Référence :</span> <span class="font-mono text-slate-800">${d.reference_paiement}</span></div>
                <div><span class="text-slate-500">Tél Élève :</span> <span class="font-semibold text-slate-800">${d.telephone}</span></div>
                <div><span class="text-slate-500">Email Élève :</span> <span class="font-semibold text-slate-800">${d.email}</span></div>
              </div>
            </div>
          </div>

          <!-- Documents Viewer Section -->
          <div class="bg-white p-4 rounded-xl border border-slate-200">
            <h4 class="font-bold text-navy-900 text-sm mb-3 flex items-center gap-2">
              <i class="fas fa-file-invoice text-blue-600"></i> Documents justificatifs téléversés
            </h4>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <a href="${d.bulletin_url || '#'}" target="_blank" class="p-3 rounded-xl border text-center transition-all ${d.bulletin_url ? 'bg-blue-50/50 border-blue-200 hover:bg-blue-100 text-blue-800' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60 pointer-events-none'}">
                <i class="fas fa-file-pdf text-2xl mb-1 text-red-500 block"></i>
                <span class="text-xs font-bold block truncate">Bulletin Scolaire</span>
                <span class="text-[10px] text-slate-500">${d.bulletin_url ? 'Cliquer pour voir' : 'Non fourni'}</span>
              </a>

              <a href="${d.acte_naissance_url || '#'}" target="_blank" class="p-3 rounded-xl border text-center transition-all ${d.acte_naissance_url ? 'bg-emerald-50/50 border-emerald-200 hover:bg-emerald-100 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60 pointer-events-none'}">
                <i class="fas fa-file-pdf text-2xl mb-1 text-emerald-600 block"></i>
                <span class="text-xs font-bold block truncate">Acte de Naissance</span>
                <span class="text-[10px] text-slate-500">${d.acte_naissance_url ? 'Cliquer pour voir' : 'Non fourni'}</span>
              </a>

              <a href="${d.certificat_scolarite_url || '#'}" target="_blank" class="p-3 rounded-xl border text-center transition-all ${d.certificat_scolarite_url ? 'bg-purple-50/50 border-purple-200 hover:bg-purple-100 text-purple-800' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60 pointer-events-none'}">
                <i class="fas fa-file-lines text-2xl mb-1 text-purple-600 block"></i>
                <span class="text-xs font-bold block truncate">Certificat Scolarité</span>
                <span class="text-[10px] text-slate-500">${d.certificat_scolarite_url ? 'Cliquer pour voir' : 'Non fourni'}</span>
              </a>

              <a href="${d.recu_paiement_url || '#'}" target="_blank" class="p-3 rounded-xl border text-center transition-all ${d.recu_paiement_url ? 'bg-amber-50/50 border-amber-200 hover:bg-amber-100 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60 pointer-events-none'}">
                <i class="fas fa-receipt text-2xl mb-1 text-amber-600 block"></i>
                <span class="text-xs font-bold block truncate">Reçu Paiement</span>
                <span class="text-[10px] text-slate-500">${d.recu_paiement_url ? 'Cliquer pour voir' : 'Non fourni'}</span>
              </a>
            </div>
          </div>

          <!-- Change Status & Decision Form -->
          <form id="admin-status-update-form" onsubmit="AdminModule.handleStatusUpdate(event, ${d.id})" class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <h4 class="font-bold text-navy-900 text-sm flex items-center gap-2">
              <i class="fas fa-gavel text-amber-600"></i> Décision de la Commission & Mise à Jour du Statut
            </h4>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label class="font-bold text-slate-700 block mb-1">Nouveau Statut du Dossier :</label>
                <select id="modal-update-statut" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-xs focus:ring-2 focus:ring-navy-800" onchange="AdminModule.toggleStatusFields(this.value)">
                  <option value="Validé" ${d.statut === 'Validé' ? 'selected' : ''}>🟢 Valider le dossier (Admission confirmée)</option>
                  <option value="En attente" ${d.statut === 'En attente' ? 'selected' : ''}>🟡 En attente d'examen</option>
                  <option value="Incomplet" ${d.statut === 'Incomplet' ? 'selected' : ''}>🟠 Incomplet (Pièce manquante)</option>
                  <option value="Rejeté" ${d.statut === 'Rejeté' ? 'selected' : ''}>🔴 Rejeter la candidature</option>
                </select>
              </div>

              <div>
                <label class="font-bold text-slate-700 block mb-1">Remarques / Avis de la Direction :</label>
                <input type="text" id="modal-update-remarque" value="${d.remarques_admin || ''}" placeholder="Ex: Excellent dossier, bienvenu(e) au lycée..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-navy-800" />
              </div>
            </div>

            <!-- Incomplet field -->
            <div id="modal-missing-field" class="${d.statut === 'Incomplet' ? '' : 'hidden'} text-xs">
              <label class="font-bold text-orange-700 block mb-1">Intitulé de la pièce manquante à réclamer :</label>
              <input type="text" id="modal-update-piece" value="${d.piece_manquante || ''}" placeholder="Ex: Extrait d'acte de naissance lisible" class="w-full px-3 py-2 rounded-xl border border-orange-300 text-xs bg-orange-50/50" />
            </div>

            <!-- Rejet field -->
            <div id="modal-rejet-field" class="${d.statut === 'Rejeté' ? '' : 'hidden'} text-xs">
              <label class="font-bold text-red-700 block mb-1">Motif explicite du rejet :</label>
              <input type="text" id="modal-update-rejet" value="${d.motif_rejet || ''}" placeholder="Ex: Moyenne générale inférieure au seuil de la filière" class="w-full px-3 py-2 rounded-xl border border-red-300 text-xs bg-red-50/50" />
            </div>

            <div class="flex items-center justify-between pt-2">
              <label class="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" id="modal-notify-checkbox" checked class="rounded text-navy-800 focus:ring-navy-800" />
                <span>Notifier immédiatement l'élève et le parent par email automatique</span>
              </label>

              <button type="submit" class="px-5 py-2.5 bg-navy-800 hover:bg-navy-900 text-amber-400 font-bold rounded-xl text-xs shadow-md transition-all flex items-center gap-2">
                <i class="fas fa-save"></i> Enregistrer la décision
              </button>
            </div>
          </form>
        </div>
      `;

      modal.classList.remove('hidden');
      modal.classList.add('flex');
    } catch (err) {
      App.showToast('Impossible d’ouvrir le dossier.', 'error');
    }
  },

  toggleStatusFields(val) {
    const missingField = document.getElementById('modal-missing-field');
    const rejetField = document.getElementById('modal-rejet-field');

    if (missingField) {
      if (val === 'Incomplet') missingField.classList.remove('hidden');
      else missingField.classList.add('hidden');
    }

    if (rejetField) {
      if (val === 'Rejeté') rejetField.classList.remove('hidden');
      else rejetField.classList.add('hidden');
    }
  },

  async handleStatusUpdate(e, id) {
    e.preventDefault();
    const statut = document.getElementById('modal-update-statut').value;
    const remarques_admin = document.getElementById('modal-update-remarque').value;
    const piece_manquante = document.getElementById('modal-update-piece')?.value || '';
    const motif_rejet = document.getElementById('modal-update-rejet')?.value || '';
    const notify_student = document.getElementById('modal-notify-checkbox')?.checked;

    try {
      const res = await fetch(`/api/admin/inscriptions/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        },
        body: JSON.stringify({
          statut,
          remarques_admin,
          piece_manquante,
          motif_rejet,
          notify_student
        })
      });

      const data = await res.json();
      if (data.success) {
        App.showToast(`Statut mis à jour en "${statut}" avec succès ! Notification envoyée.`, 'success', 'Dossier actualisé');
        this.closeDossierModal();
        this.fetchInscriptions();
        this.loadStats();
      } else {
        App.showToast(data.message || 'Erreur lors de la mise à jour', 'error');
      }
    } catch (err) {
      App.showToast('Erreur serveur lors de la mise à jour.', 'error');
    }
  },

  closeDossierModal() {
    const modal = document.getElementById('admin-dossier-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  },

  async deleteDossier(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer définitivement ce dossier d’inscription ?')) return;

    try {
      const res = await fetch(`/api/admin/inscriptions/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      const data = await res.json();
      if (data.success) {
        App.showToast('Dossier supprimé.', 'info');
        this.fetchInscriptions();
        this.loadStats();
      }
    } catch (err) {
      App.showToast('Erreur lors de la suppression.', 'error');
    }
  },

  // Analytics & Stats
  async loadStats() {
    try {
      const res = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      const data = await res.json();
      if (!data.success) return;

      const s = data.stats;

      // Update counters
      document.getElementById('stat-total-inscrits').textContent = s.total;
      document.getElementById('stat-valides').textContent = s.valides;
      document.getElementById('stat-en-attente').textContent = s.enAttente;
      document.getElementById('stat-incomplets').textContent = s.incomplets;
      document.getElementById('stat-rejetes').textContent = s.rejetes;
      document.getElementById('stat-total-frais').textContent = `${Number(s.totalFrais).toLocaleString('fr-FR')} FCFA`;

      // Render Charts if Chart.js is loaded
      if (typeof Chart !== 'undefined') {
        this.renderCharts(s);
      }
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  },

  renderCharts(s) {
    // 1. Filières Doughnut
    const ctxFiliere = document.getElementById('chart-filieres');
    if (ctxFiliere) {
      if (this.charts.filiere) this.charts.filiere.destroy();

      const labels = s.byFiliere.map(f => f.filiere_souhaitee.split(' - ')[0]);
      const data = s.byFiliere.map(f => f.count);

      this.charts.filiere = new Chart(ctxFiliere, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{
            data,
            backgroundColor: ['#1e3a8a', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4'],
            borderWidth: 2,
            borderColor: '#ffffff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 10 } } } }
        }
      });
    }

    // 2. Classes Bar Chart
    const ctxClasses = document.getElementById('chart-classes');
    if (ctxClasses) {
      if (this.charts.classes) this.charts.classes.destroy();

      const labels = s.byClass.map(c => c.classe_demandee);
      const data = s.byClass.map(c => c.count);

      this.charts.classes = new Chart(ctxClasses, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Candidatures par classe',
            data,
            backgroundColor: '#0f2b5c',
            borderRadius: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
      });
    }
  },

  // Announcements CRUD
  async loadAnnouncements() {
    const listContainer = document.getElementById('admin-announcements-list');
    if (!listContainer) return;

    try {
      const res = await fetch('/api/announcements');
      const data = await res.json();
      if (data.success) {
        listContainer.innerHTML = data.announcements.map(a => `
          <div class="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-start justify-between gap-4">
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">${a.category}</span>
                <span class="text-xs text-slate-400">${new Date(a.date).toLocaleDateString('fr-FR')}</span>
              </div>
              <h4 class="font-bold text-navy-900 text-sm mb-1">${a.title}</h4>
              <p class="text-xs text-slate-600">${a.summary}</p>
            </div>
            <button onclick="AdminModule.deleteAnnouncement(${a.id})" class="text-red-500 hover:text-red-700 p-2" title="Supprimer">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        `).join('');
      }
    } catch (err) {
      listContainer.innerHTML = '<p class="text-red-500 text-xs">Erreur de chargement des actualités.</p>';
    }
  },

  setupAnnouncementForm() {
    const form = document.getElementById('admin-new-announcement-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = document.getElementById('ann-input-title').value;
      const category = document.getElementById('ann-input-cat').value;
      const summary = document.getElementById('ann-input-summary').value;
      const content = document.getElementById('ann-input-content').value;
      const is_urgent = document.getElementById('ann-input-urgent').checked;

      try {
        const res = await fetch('/api/admin/announcements', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token}`
          },
          body: JSON.stringify({ title, category, summary, content, is_urgent })
        });
        const data = await res.json();
        if (data.success) {
          App.showToast('Nouvelle actualité publiée avec succès !', 'success');
          form.reset();
          this.loadAnnouncements();
        }
      } catch (err) {
        App.showToast('Erreur lors de la publication.', 'error');
      }
    });
  },

  async deleteAnnouncement(id) {
    if (!confirm('Supprimer cette annonce du site ?')) return;
    try {
      const res = await fetch(`/api/admin/announcements/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      const data = await res.json();
      if (data.success) {
        App.showToast('Annonce supprimée.', 'info');
        this.loadAnnouncements();
      }
    } catch (err) {
      App.showToast('Erreur lors de la suppression.', 'error');
    }
  },

  // Emails & Notifications Log
  async loadEmails() {
    const container = document.getElementById('admin-emails-list');
    if (!container) return;

    try {
      const res = await fetch('/api/admin/notifications', {
        headers: { 'Authorization': `Bearer ${this.token}` }
      });
      const data = await res.json();

      if (data.success) {
        if (data.notifications.length === 0) {
          container.innerHTML = '<p class="text-slate-500 text-center py-6">Aucune notification enregistrée.</p>';
          return;
        }

        container.innerHTML = data.notifications.map(n => `
          <div class="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-bold text-navy-800 bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                ${n.type} • ${n.tracking_number || 'Global'}
              </span>
              <span class="text-xs text-slate-400">${new Date(n.sent_at).toLocaleString('fr-FR')}</span>
            </div>
            <div class="font-bold text-sm text-navy-900 mb-1">${n.sujet}</div>
            <div class="text-xs text-blue-600 mb-2">Destinataire : ${n.destinataire_email}</div>
            <div class="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 font-mono whitespace-pre-line">${n.contenu}</div>
          </div>
        `).join('');
      }
    } catch (err) {
      container.innerHTML = '<p class="text-red-500 text-xs">Erreur de chargement des notifications.</p>';
    }
  },

  // Settings
  async loadSettingsForm() {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.success) {
        const s = data.settings;
        if (document.getElementById('set-school-name')) document.getElementById('set-school-name').value = s.school_name || '';
        if (document.getElementById('set-school-phone')) document.getElementById('set-school-phone').value = s.school_phone || '';
        if (document.getElementById('set-school-email')) document.getElementById('set-school-email').value = s.school_email || '';
        if (document.getElementById('set-school-address')) document.getElementById('set-school-address').value = s.school_address || '';
        if (document.getElementById('set-registration-fee')) document.getElementById('set-registration-fee').value = s.registration_fee || '';
        if (document.getElementById('set-deadline-date')) document.getElementById('set-deadline-date').value = s.deadline_date || '';
      }
    } catch (err) {}
  },

  setupSettingsForm() {
    const form = document.getElementById('admin-settings-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const settings = {
        school_name: document.getElementById('set-school-name').value,
        school_phone: document.getElementById('set-school-phone').value,
        school_email: document.getElementById('set-school-email').value,
        school_address: document.getElementById('set-school-address').value,
        registration_fee: document.getElementById('set-registration-fee').value,
        deadline_date: document.getElementById('set-deadline-date').value
      };

      try {
        const res = await fetch('/api/admin/settings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token}`
          },
          body: JSON.stringify(settings)
        });
        const data = await res.json();
        if (data.success) {
          App.showToast('Paramètres mis à jour avec succès !', 'success');
          App.fetchSettings();
        }
      } catch (err) {
        App.showToast('Erreur de mise à jour des paramètres.', 'error');
      }
    });
  }
};

window.AdminModule = AdminModule;
