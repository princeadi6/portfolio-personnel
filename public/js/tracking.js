/**
 * Application Tracking (Suivi de Dossier) Logic
 * Lycée d'Excellence Nelson Mandela
 */

const TrackingModule = {
  currentDossier: null,

  init(queryString = null) {
    this.setupSearchForm();
    this.setupQuickTestButtons();
    this.setupMissingDocUpload();

    // If query string has num=LYC-2026-XXX
    if (queryString) {
      const params = new URLSearchParams(queryString);
      const num = params.get('num');
      if (num) {
        const input = document.getElementById('tracking-input');
        if (input) input.value = num;
        this.searchDossier(num);
      }
    }
  },

  setupSearchForm() {
    const form = document.getElementById('tracking-search-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('tracking-input');
      const num = input ? input.value.trim() : '';
      if (!num) {
        App.showToast('Veuillez saisir votre numéro de dossier.', 'warning', 'Numéro manquant');
        return;
      }
      this.searchDossier(num);
    });
  },

  setupQuickTestButtons() {
    document.querySelectorAll('.quick-track-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const num = btn.getAttribute('data-num');
        const input = document.getElementById('tracking-input');
        if (input) input.value = num;
        this.searchDossier(num);
      });
    });
  },

  async searchDossier(trackingNumber) {
    const container = document.getElementById('tracking-result-container');
    const loading = document.getElementById('tracking-loading');
    const notFound = document.getElementById('tracking-not-found');

    if (!container) return;

    if (loading) loading.classList.remove('hidden');
    if (notFound) notFound.classList.add('hidden');
    container.classList.add('hidden');

    try {
      const res = await fetch(`/api/inscriptions/track/${encodeURIComponent(trackingNumber)}`);
      const data = await res.json();

      if (loading) loading.classList.add('hidden');

      if (data.success && data.dossier) {
        this.currentDossier = data.dossier;
        this.renderDossier(data.dossier);
        container.classList.remove('hidden');
        window.scrollTo({ top: container.offsetTop - 100, behavior: 'smooth' });
      } else {
        this.currentDossier = null;
        if (notFound) {
          notFound.classList.remove('hidden');
          document.getElementById('not-found-code').textContent = trackingNumber;
        }
      }
    } catch (err) {
      if (loading) loading.classList.add('hidden');
      App.showToast('Erreur lors de la recherche du dossier.', 'error');
    }
  },

  renderDossier(d) {
    const statusBox = document.getElementById('track-status-box');
    const detailsContainer = document.getElementById('track-details-content');
    const missingBox = document.getElementById('track-missing-doc-box');

    // Status styling configs
    const statusConfigs = {
      'Validé': {
        color: 'emerald',
        bg: 'bg-emerald-500',
        border: 'border-emerald-300',
        lightBg: 'bg-emerald-50',
        textColor: 'text-emerald-800',
        icon: 'fa-circle-check',
        title: 'CANDIDATURE ACCEPTÉE ET VALIDÉE',
        desc: 'Félicitations ! Le dossier scolaire a été vérifié et admis par la commission d’admission du Lycée d’Excellence Nelson Mandela.',
        step: 3
      },
      'En attente': {
        color: 'amber',
        bg: 'bg-amber-500',
        border: 'border-amber-300',
        lightBg: 'bg-amber-50',
        textColor: 'text-amber-800',
        icon: 'fa-clock',
        title: 'DOSSIER EN COURS D’EXAMEN',
        desc: 'Votre candidature a bien été reçue. Les pièces justificatives sont actuellement en cours d’évaluation par l’équipe pédagogique.',
        step: 2
      },
      'Incomplet': {
        color: 'orange',
        bg: 'bg-orange-500',
        border: 'border-orange-300',
        lightBg: 'bg-orange-50',
        textColor: 'text-orange-800',
        icon: 'fa-triangle-exclamation',
        title: 'DOSSIER INCOMPLET - ACTION REQUISE',
        desc: 'Une ou plusieurs pièces requises sont manquantes ou illisibles. Veuillez téléverser le document demandé ci-dessous pour finaliser l’examen.',
        step: 2
      },
      'Rejeté': {
        color: 'red',
        bg: 'bg-red-500',
        border: 'border-red-300',
        lightBg: 'bg-red-50',
        textColor: 'text-red-800',
        icon: 'fa-circle-xmark',
        title: 'CANDIDATURE NON RETENUE',
        desc: 'Après examen du dossier par la commission d’admissibilité, nous sommes au regret de vous informer que votre candidature n’a pas été retenue.',
        step: 3
      }
    };

    const cfg = statusConfigs[d.statut] || statusConfigs['En attente'];

    // Render Status Header Box & Timeline
    statusBox.innerHTML = `
      <div class="rounded-3xl p-6 lg:p-8 ${cfg.lightBg} border ${cfg.border} shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-2xl ${cfg.bg} text-white flex items-center justify-center text-3xl shadow-lg">
              <i class="fas ${cfg.icon}"></i>
            </div>
            <div>
              <span class="text-xs font-bold uppercase tracking-widest text-slate-500">Statut du Dossier N° ${d.tracking_number}</span>
              <h2 class="text-2xl font-black ${cfg.textColor} leading-tight">${cfg.title}</h2>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <a href="/api/inscriptions/${d.tracking_number}/pdf" target="_blank" class="px-5 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-900 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2">
              <i class="fas fa-file-pdf text-amber-400"></i> Télécharger Attestation PDF
            </a>
          </div>
        </div>

        <p class="text-slate-700 font-medium text-sm lg:text-base leading-relaxed mb-6">
          ${cfg.desc}
        </p>

        ${d.remarques_admin ? `
          <div class="bg-white/80 rounded-2xl p-4 border border-slate-200 mb-6 text-sm">
            <div class="font-bold text-navy-900 mb-1 flex items-center gap-2">
              <i class="fas fa-comment-dots text-blue-600"></i> Remarque de l’Administration :
            </div>
            <p class="text-slate-700 italic font-medium">"${d.remarques_admin}"</p>
          </div>
        ` : ''}

        ${d.motif_rejet ? `
          <div class="bg-red-100 rounded-2xl p-4 border border-red-200 mb-6 text-sm text-red-900">
            <div class="font-bold mb-1 flex items-center gap-2">
              <i class="fas fa-circle-exclamation text-red-600"></i> Motif du rejet :
            </div>
            <p class="font-medium">${d.motif_rejet}</p>
          </div>
        ` : ''}

        <!-- Interactive Timeline -->
        <div class="pt-6 border-t border-slate-200/60">
          <div class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">Progression du traitement</div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <!-- Step 1 -->
            <div class="flex items-center gap-3 p-3 rounded-xl bg-white border border-emerald-300">
              <div class="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                <i class="fas fa-check"></i>
              </div>
              <div>
                <div class="font-bold text-xs text-navy-900">1. Dépôt de dossier</div>
                <div class="text-[11px] text-slate-500">Enregistré le ${new Date(d.created_at).toLocaleDateString('fr-FR')}</div>
              </div>
            </div>

            <!-- Step 2 -->
            <div class="flex items-center gap-3 p-3 rounded-xl bg-white border ${cfg.step >= 2 ? (d.statut === 'Incomplet' ? 'border-orange-400 bg-orange-50/50' : 'border-emerald-300') : 'border-slate-200'}">
              <div class="w-8 h-8 rounded-full ${cfg.step >= 2 ? (d.statut === 'Incomplet' ? 'bg-orange-500' : 'bg-emerald-500') : 'bg-slate-300'} text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                ${cfg.step > 2 ? '<i class="fas fa-check"></i>' : (d.statut === 'Incomplet' ? '!' : '2')}
              </div>
              <div>
                <div class="font-bold text-xs text-navy-900">2. Examen Pédagogique</div>
                <div class="text-[11px] text-slate-500">${d.statut === 'Incomplet' ? 'Pièce manquante' : (cfg.step > 2 ? 'Évaluation terminée' : 'En cours d’analyse')}</div>
              </div>
            </div>

            <!-- Step 3 -->
            <div class="flex items-center gap-3 p-3 rounded-xl bg-white border ${cfg.step === 3 ? (d.statut === 'Validé' ? 'border-emerald-400 bg-emerald-50/50' : 'border-red-400 bg-red-50/50') : 'border-slate-200'}">
              <div class="w-8 h-8 rounded-full ${cfg.step === 3 ? (d.statut === 'Validé' ? 'bg-emerald-500' : 'bg-red-500') : 'bg-slate-300'} text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                ${cfg.step === 3 ? (d.statut === 'Validé' ? '<i class="fas fa-check"></i>' : '<i class="fas fa-times"></i>') : '3'}
              </div>
              <div>
                <div class="font-bold text-xs text-navy-900">3. Décision Finale</div>
                <div class="text-[11px] text-slate-500">${d.statut === 'Validé' ? 'Admis(e)' : (d.statut === 'Rejeté' ? 'Refusé(e)' : 'En attente')}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Missing doc upload box
    if (d.statut === 'Incomplet') {
      missingBox.classList.remove('hidden');
      document.getElementById('missing-doc-notice').textContent = d.piece_manquante || 'Document scolaire complémentaire requis par la scolarité.';
    } else {
      missingBox.classList.add('hidden');
    }

    // Detailed Candidate Summary
    detailsContainer.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Identity -->
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div class="flex items-center gap-4 mb-4 pb-4 border-b border-slate-100">
            <img src="${d.photo_url || '/uploads/default-avatar.png'}" alt="${d.prenom}" class="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400 shadow-sm" />
            <div>
              <span class="text-[11px] font-bold text-amber-600 uppercase">Candidat</span>
              <h3 class="text-base font-bold text-navy-900 leading-tight">${d.nom} ${d.prenom}</h3>
              <p class="text-xs text-slate-500">${d.sexe === 'F' ? 'Féminin' : 'Masculin'} • ${d.nationalite}</p>
            </div>
          </div>

          <div class="space-y-2.5 text-xs">
            <div class="flex justify-between py-1 border-b border-slate-50">
              <span class="text-slate-500">Date & Lieu :</span>
              <span class="font-semibold text-slate-800">${d.date_naissance} à ${d.lieu_naissance}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-50">
              <span class="text-slate-500">Email :</span>
              <span class="font-semibold text-slate-800">${d.email}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-50">
              <span class="text-slate-500">Téléphone :</span>
              <span class="font-semibold text-slate-800">${d.telephone}</span>
            </div>
            <div class="flex justify-between py-1">
              <span class="text-slate-500">Adresse :</span>
              <span class="font-semibold text-slate-800 text-right">${d.adresse}</span>
            </div>
          </div>
        </div>

        <!-- Academic Info -->
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h4 class="text-sm font-bold text-navy-900 mb-4 pb-3 border-b border-slate-100 flex items-center gap-2">
            <i class="fas fa-graduation-cap text-amber-500"></i> Parcours Scolaire
          </h4>
          <div class="space-y-2.5 text-xs">
            <div class="flex justify-between py-1 border-b border-slate-50">
              <span class="text-slate-500">Classe demandée :</span>
              <span class="font-bold text-navy-900 bg-amber-100 text-amber-900 px-2 py-0.5 rounded">${d.classe_demandee}</span>
            </div>
            <div class="py-1 border-b border-slate-50">
              <span class="text-slate-500 block mb-0.5">Filière souhaitée :</span>
              <span class="font-semibold text-slate-800">${d.filiere_souhaitee}</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-50">
              <span class="text-slate-500">Moyenne précédente :</span>
              <span class="font-bold text-sm ${d.moyenne_generale >= 14 ? 'text-emerald-600' : 'text-blue-600'}">${d.moyenne_generale} / 20</span>
            </div>
            <div class="flex justify-between py-1 border-b border-slate-50">
              <span class="text-slate-500">Redoublant :</span>
              <span class="font-semibold text-slate-800">${d.redoublant}</span>
            </div>
            <div class="py-1">
              <span class="text-slate-500 block mb-0.5">Établissement d'origine :</span>
              <span class="font-semibold text-slate-800">${d.etablissement_origine}</span>
            </div>
          </div>
        </div>

        <!-- Parent & Documents -->
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <h4 class="text-sm font-bold text-navy-900 mb-4 pb-3 border-b border-slate-100 flex items-center gap-2">
              <i class="fas fa-users text-blue-600"></i> Parent & Paiement
            </h4>
            <div class="space-y-2.5 text-xs mb-4">
              <div class="flex justify-between py-1 border-b border-slate-50">
                <span class="text-slate-500">Responsable :</span>
                <span class="font-semibold text-slate-800">${d.nom_pere || d.nom_mere || d.nom_tuteur || 'Parent'}</span>
              </div>
              <div class="flex justify-between py-1 border-b border-slate-50">
                <span class="text-slate-500">Contact Parent :</span>
                <span class="font-semibold text-slate-800">${d.telephone_parent}</span>
              </div>
              <div class="flex justify-between py-1 border-b border-slate-50">
                <span class="text-slate-500">Paiement :</span>
                <span class="font-semibold text-emerald-600">${d.mode_paiement} (${d.frais_inscription} FCFA)</span>
              </div>
            </div>
          </div>

          <!-- Documents Checklist -->
          <div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div class="text-[11px] font-bold text-slate-600 uppercase mb-2">Pièces justificatives jointes</div>
            <div class="flex flex-wrap gap-2">
              ${d.bulletin_url ? `<a href="${d.bulletin_url}" target="_blank" class="px-2 py-1 bg-white border border-slate-200 rounded text-[11px] font-semibold text-blue-700 hover:bg-blue-50 flex items-center gap-1"><i class="fas fa-file-pdf text-red-500"></i> Bulletin</a>` : '<span class="text-[11px] text-red-500 bg-red-50 px-2 py-1 rounded">Bulletin manquant</span>'}
              ${d.acte_naissance_url ? `<a href="${d.acte_naissance_url}" target="_blank" class="px-2 py-1 bg-white border border-slate-200 rounded text-[11px] font-semibold text-blue-700 hover:bg-blue-50 flex items-center gap-1"><i class="fas fa-file-pdf text-red-500"></i> Acte</a>` : '<span class="text-[11px] text-red-500 bg-red-50 px-2 py-1 rounded">Acte manquant</span>'}
              ${d.certificat_scolarite_url ? `<a href="${d.certificat_scolarite_url}" target="_blank" class="px-2 py-1 bg-white border border-slate-200 rounded text-[11px] font-semibold text-blue-700 hover:bg-blue-50 flex items-center gap-1"><i class="fas fa-file-pdf text-red-500"></i> Certif.</a>` : '<span class="text-[11px] text-slate-400 bg-slate-100 px-2 py-1 rounded">Certif. non fourni</span>'}
              ${d.recu_paiement_url ? `<a href="${d.recu_paiement_url}" target="_blank" class="px-2 py-1 bg-white border border-slate-200 rounded text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 flex items-center gap-1"><i class="fas fa-receipt text-emerald-500"></i> Reçu</a>` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  setupMissingDocUpload() {
    const form = document.getElementById('upload-missing-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!this.currentDossier) return;

      const fileInput = document.getElementById('missing-file-input');
      const docType = document.getElementById('missing-doc-type').value;

      if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
        App.showToast('Veuillez sélectionner le document à téléverser.', 'warning');
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Téléversement...';

      try {
        const formData = new FormData();
        formData.append('missing_file', fileInput.files[0]);
        formData.append('doc_type', docType);

        const res = await fetch(`/api/inscriptions/${this.currentDossier.tracking_number}/upload-missing`, {
          method: 'POST',
          body: formData
        });

        const data = await res.json();
        if (data.success) {
          App.showToast('Document téléversé avec succès ! Le statut a été actualisé.', 'success', 'Dossier mis à jour');
          this.searchDossier(this.currentDossier.tracking_number);
          form.reset();
        } else {
          App.showToast(data.message || 'Erreur lors du téléversement', 'error');
        }
      } catch (err) {
        App.showToast('Erreur lors du téléversement du document.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-cloud-arrow-up mr-2"></i> Transmettre le document manquant';
      }
    });
  }
};

window.TrackingModule = TrackingModule;
