/**
 * Registration (Inscription) Form Logic
 * Lycée d'Excellence Nelson Mandela
 */

const RegisterModule = {
  currentStep: 1,
  totalSteps: 4,

  filieresByClass: {
    'Seconde': [
      'Seconde Générale & Technologique (Tronc Commun)',
      'Seconde Scientifique & Technologique (Option renforcée Math-Sciences)',
      'Seconde Littéraire & Artistique (Option Langues & Culture)'
    ],
    'Première': [
      'Première Scientifique (S) - Mathématiques & PC',
      'Première Littéraire (L) - Philosophie & Lettres',
      'Première Sciences Économiques & Sociales (SES)',
      'Première Sciences & Tech. de l’Industrie (STI2D)',
      'Première Sciences du Management (STMG)'
    ],
    'Terminale': [
      'Terminale Scientifique (S) - Spécialité Math/Physique/SVT',
      'Terminale Littéraire (L) - Philosophie, Langues & Arts',
      'Terminale Sciences Économiques & Sociales (SES)',
      'Terminale Sciences & Tech. de l’Industrie (STI2D)',
      'Terminale Sciences du Management (STMG)'
    ]
  },

  init() {
    this.currentStep = 1;
    this.setupClassChangeListener();
    this.setupDropzones();
    this.setupNavigationButtons();
    this.setupPaymentMode();
    this.updateStepDisplay();
  },

  setupClassChangeListener() {
    const classSelect = document.getElementById('reg-classe');
    const filiereSelect = document.getElementById('reg-filiere');
    if (!classSelect || !filiereSelect) return;

    classSelect.addEventListener('change', () => {
      const selected = classSelect.value;
      const options = this.filieresByClass[selected] || [];

      filiereSelect.innerHTML = '<option value="">-- Sélectionnez la filière --</option>';
      options.forEach(f => {
        const opt = document.createElement('option');
        opt.value = f;
        opt.textContent = f;
        filiereSelect.appendChild(opt);
      });
      if (options.length > 0) {
        filiereSelect.value = options[0];
      }
    });

    // Trigger initial
    if (classSelect.value) {
      classSelect.dispatchEvent(new Event('change'));
    }
  },

  setupDropzones() {
    const dropzones = document.querySelectorAll('.upload-dropzone');
    dropzones.forEach(zone => {
      const input = zone.querySelector('input[type="file"]');
      const preview = zone.querySelector('.file-preview-info');

      if (!input) return;

      zone.addEventListener('click', (e) => {
        if (e.target !== input) input.click();
      });

      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('dragover');
      });

      zone.addEventListener('dragleave', () => {
        zone.classList.remove('dragover');
      });

      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
          input.files = e.dataTransfer.files;
          this.updateFilePreview(zone, input.files[0]);
        }
      });

      input.addEventListener('change', () => {
        if (input.files.length > 0) {
          this.updateFilePreview(zone, input.files[0]);
        }
      });
    });
  },

  updateFilePreview(zone, file) {
    const previewContainer = zone.querySelector('.file-preview-info');
    const defaultText = zone.querySelector('.default-dropzone-text');

    if (!previewContainer) return;

    if (defaultText) defaultText.classList.add('hidden');
    previewContainer.classList.remove('hidden');

    const isImg = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf';

    let iconHtml = '<i class="fas fa-file text-blue-600 text-2xl"></i>';
    if (isPdf) iconHtml = '<i class="fas fa-file-pdf text-red-600 text-2xl"></i>';
    if (isImg) iconHtml = '<i class="fas fa-file-image text-emerald-600 text-2xl"></i>';

    const sizeInMb = (file.size / (1024 * 1024)).toFixed(2);

    previewContainer.innerHTML = `
      <div class="flex items-center justify-between p-3 bg-white rounded-xl shadow-sm border border-slate-200">
        <div class="flex items-center gap-3 overflow-hidden">
          ${iconHtml}
          <div class="text-left overflow-hidden">
            <p class="text-xs font-bold text-slate-800 truncate max-w-[180px]">${file.name}</p>
            <p class="text-[11px] text-slate-500">${sizeInMb} Mo</p>
          </div>
        </div>
        <span class="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
          <i class="fas fa-check"></i> Prêt
        </span>
      </div>
    `;

    // If it's the student photo, also preview it
    if (zone.id === 'dropzone-photo' && isImg) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const photoPreview = document.getElementById('student-photo-preview');
        if (photoPreview) {
          photoPreview.src = e.target.result;
          photoPreview.classList.remove('hidden');
        }
      };
      reader.readAsDataURL(file);
    }
  },

  setupPaymentMode() {
    const modes = document.querySelectorAll('input[name="mode_paiement"]');
    const paymentInstructions = document.getElementById('payment-instructions');

    const updateInstructions = (val) => {
      if (!paymentInstructions) return;

      if (val.includes('Orange') || val.includes('MTN') || val.includes('Wave') || val.includes('Moov') || val === 'Mobile Money') {
        paymentInstructions.innerHTML = `
          <div class="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-900">
            <div class="font-bold mb-1 flex items-center gap-2">
              <i class="fas fa-mobile-screen-button text-amber-600"></i> Instructions Paiement Mobile Money
            </div>
            <p class="text-xs text-amber-800 mb-2">Composez le code marchand officiel du Lycée Mandela :</p>
            <div class="font-mono bg-white px-3 py-2 rounded-lg border border-amber-300 font-black text-base text-navy-900 mb-2">
              Code Marchand : #144*4*8290# ou Wave : 07 08 09 10 11
            </div>
            <p class="text-[11px] text-amber-700">Entrez le montant de <strong>25 000 FCFA</strong>, validez et notez la référence reçue par SMS ci-dessous.</p>
          </div>
        `;
      } else if (val === 'Virement bancaire') {
        paymentInstructions.innerHTML = `
          <div class="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-900">
            <div class="font-bold mb-1 flex items-center gap-2">
              <i class="fas fa-building-columns text-blue-600"></i> Coordonnées Bancaires (RIB)
            </div>
            <p class="text-xs text-blue-800 mb-2">Banque Nationale / Compte Établissement :</p>
            <div class="font-mono bg-white px-3 py-2 rounded-lg border border-blue-300 font-bold text-xs text-navy-900 mb-2 leading-relaxed">
              IBAN : CI93 CI03 4010 0100 2345 6789 01<br>
              Titulaire : LYCÉE D'EXCELLENCE NELSON MANDELA
            </div>
            <p class="text-[11px] text-blue-700">Mentionnez le Nom de l'élève en motif du virement et téléversez l'avis d'opéré.</p>
          </div>
        `;
      } else {
        paymentInstructions.innerHTML = `
          <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-900">
            <div class="font-bold mb-1 flex items-center gap-2">
              <i class="fas fa-cash-register text-emerald-600"></i> Règlement en Espèces au Secrétariat
            </div>
            <p class="text-xs text-emerald-800 mb-1">Rendez-vous à la caisse du lycée muni de votre numéro de dossier :</p>
            <p class="text-xs text-emerald-700">Horaires du guichet : Du Lundi au Vendredi, de 08h00 à 16h00 sans interruption.</p>
          </div>
        `;
      }
    };

    modes.forEach(r => {
      r.addEventListener('change', () => updateInstructions(r.value));
    });

    const checked = document.querySelector('input[name="mode_paiement"]:checked');
    if (checked) updateInstructions(checked.value);
  },

  setupNavigationButtons() {
    const nextBtn = document.getElementById('reg-next-btn');
    const prevBtn = document.getElementById('reg-prev-btn');
    const form = document.getElementById('registration-form');

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (this.validateStep(this.currentStep)) {
          if (this.currentStep < this.totalSteps) {
            this.currentStep++;
            this.updateStepDisplay();
            window.scrollTo({ top: 300, behavior: 'smooth' });
          }
        }
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (this.currentStep > 1) {
          this.currentStep--;
          this.updateStepDisplay();
          window.scrollTo({ top: 300, behavior: 'smooth' });
        }
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.submitForm();
      });
    }

    // Auto-fill test button
    const autoFillBtn = document.getElementById('reg-autofill-btn');
    if (autoFillBtn) {
      autoFillBtn.addEventListener('click', () => this.autoFillTestData());
    }
  },

  validateStep(step) {
    if (step === 1) {
      const nom = document.getElementById('reg-nom').value.trim();
      const prenom = document.getElementById('reg-prenom').value.trim();
      const dob = document.getElementById('reg-dob').value;
      const pob = document.getElementById('reg-pob').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const tel = document.getElementById('reg-tel').value.trim();
      const adresse = document.getElementById('reg-adresse').value.trim();

      if (!nom || !prenom || !dob || !pob || !email || !tel || !adresse) {
        App.showToast('Veuillez remplir toutes les informations personnelles obligatoires.', 'error', 'Champs incomplets');
        return false;
      }
      return true;
    }

    if (step === 2) {
      const orig = document.getElementById('reg-etablissement-origine').value.trim();
      const classe = document.getElementById('reg-classe').value;
      const filiere = document.getElementById('reg-filiere').value;
      const moyenne = document.getElementById('reg-moyenne').value;

      if (!orig || !classe || !filiere || !moyenne) {
        App.showToast('Veuillez renseigner toutes les informations scolaires.', 'error', 'Champs scolaires requis');
        return false;
      }

      if (parseFloat(moyenne) < 0 || parseFloat(moyenne) > 20) {
        App.showToast('La moyenne générale doit être comprise entre 0 et 20.', 'error', 'Moyenne invalide');
        return false;
      }
      return true;
    }

    if (step === 3) {
      const prof = document.getElementById('reg-parent-prof').value.trim();
      const telParent = document.getElementById('reg-parent-tel').value.trim();
      const emailParent = document.getElementById('reg-parent-email').value.trim();
      const adrParent = document.getElementById('reg-parent-adresse').value.trim();

      if (!telParent || !emailParent || !adrParent || !prof) {
        App.showToast('Veuillez renseigner les coordonnées du parent / responsable légal.', 'error', 'Coordonnées parent requises');
        return false;
      }
      return true;
    }

    return true;
  },

  updateStepDisplay() {
    // Hide all step sections
    for (let i = 1; i <= this.totalSteps; i++) {
      const section = document.getElementById(`reg-step-${i}`);
      const stepIndicator = document.getElementById(`step-indicator-${i}`);

      if (section) {
        if (i === this.currentStep) {
          section.classList.remove('hidden');
        } else {
          section.classList.add('hidden');
        }
      }

      if (stepIndicator) {
        stepIndicator.classList.remove('active', 'completed');
        if (i < this.currentStep) {
          stepIndicator.classList.add('completed');
          const circle = stepIndicator.querySelector('.step-circle');
          if (circle) circle.innerHTML = '<i class="fas fa-check text-xs"></i>';
        } else if (i === this.currentStep) {
          stepIndicator.classList.add('active');
          const circle = stepIndicator.querySelector('.step-circle');
          if (circle) circle.textContent = i;
        } else {
          const circle = stepIndicator.querySelector('.step-circle');
          if (circle) circle.textContent = i;
        }
      }
    }

    // Button states
    const prevBtn = document.getElementById('reg-prev-btn');
    const nextBtn = document.getElementById('reg-next-btn');
    const submitBtn = document.getElementById('reg-submit-btn');

    if (prevBtn) {
      if (this.currentStep === 1) {
        prevBtn.classList.add('hidden');
      } else {
        prevBtn.classList.remove('hidden');
      }
    }

    if (nextBtn && submitBtn) {
      if (this.currentStep === this.totalSteps) {
        nextBtn.classList.add('hidden');
        submitBtn.classList.remove('hidden');
        this.renderSummaryPreview();
      } else {
        nextBtn.classList.remove('hidden');
        submitBtn.classList.add('hidden');
      }
    }
  },

  renderSummaryPreview() {
    const summaryBox = document.getElementById('reg-summary-box');
    if (!summaryBox) return;

    const nom = document.getElementById('reg-nom').value.trim();
    const prenom = document.getElementById('reg-prenom').value.trim();
    const dob = document.getElementById('reg-dob').value;
    const classe = document.getElementById('reg-classe').value;
    const filiere = document.getElementById('reg-filiere').value;
    const moyenne = document.getElementById('reg-moyenne').value;
    const email = document.getElementById('reg-email').value.trim();
    const parent = document.getElementById('reg-parent-pere').value || document.getElementById('reg-parent-mere').value || document.getElementById('reg-parent-tuteur').value || 'Parent';

    summaryBox.innerHTML = `
      <div class="bg-navy-900 text-white p-5 rounded-2xl shadow-md border border-amber-400/30">
        <div class="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
          <div>
            <span class="text-xs text-amber-400 font-bold uppercase tracking-wider">Récapitulatif Candidature</span>
            <h4 class="text-lg font-bold">${nom.toUpperCase()} ${prenom}</h4>
          </div>
          <span class="bg-amber-400 text-navy-900 font-black text-xs px-3 py-1 rounded-full uppercase">
            ${classe}
          </span>
        </div>
        <div class="grid grid-cols-2 gap-3 text-xs">
          <div><span class="text-slate-400">Filière :</span> <div class="font-bold text-slate-100">${filiere}</div></div>
          <div><span class="text-slate-400">Moyenne :</span> <div class="font-bold text-amber-400">${moyenne} / 20</div></div>
          <div><span class="text-slate-400">Né(e) le :</span> <div class="font-bold text-slate-100">${dob}</div></div>
          <div><span class="text-slate-400">Contact Email :</span> <div class="font-bold text-slate-100">${email}</div></div>
        </div>
      </div>
    `;
  },

  autoFillTestData() {
    const randomFirstNames = ['Kevin', 'Aïcha', 'David', 'Marc-Aurèle', 'Salimata', 'Christelle', 'Yannick'];
    const randomLastNames = ['KOUAMÉ', 'KOFFI', 'TRAORÉ', 'OUATTARA', 'DIOMANDÉ', 'BAKAYOKO', 'N’CHO'];
    const randomFname = randomFirstNames[Math.floor(Math.random() * randomFirstNames.length)];
    const randomLname = randomLastNames[Math.floor(Math.random() * randomLastNames.length)];

    document.getElementById('reg-nom').value = randomLname;
    document.getElementById('reg-prenom').value = randomFname;
    document.getElementById('reg-dob').value = '2008-05-18';
    document.getElementById('reg-pob').value = 'Abidjan';
    document.getElementById('reg-sexe').value = Math.random() > 0.5 ? 'M' : 'F';
    document.getElementById('reg-nationalite').value = 'Ivoirienne';
    document.getElementById('reg-tel').value = '+225 07 ' + Math.floor(10000000 + Math.random() * 90000000).toString().replace(/(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4');
    document.getElementById('reg-email').value = `${randomFname.toLowerCase()}.${randomLname.toLowerCase().replace(/[^a-z]/g, '')}@example.com`;
    document.getElementById('reg-adresse').value = 'Cocody Riviera Palmeraie, Rue Ministre, Abidjan';

    document.getElementById('reg-etablissement-origine').value = 'Collège Moderne Jean Delafosse';
    document.getElementById('reg-classe').value = 'Première';
    document.getElementById('reg-classe').dispatchEvent(new Event('change'));
    document.getElementById('reg-filiere').value = 'Première Scientifique (S) - Mathématiques & PC';
    document.getElementById('reg-moyenne').value = (14 + Math.random() * 4).toFixed(2);
    document.getElementById('reg-redoublant').value = 'Non';

    document.getElementById('reg-parent-pere').value = `${randomLname} Jean-Luc`;
    document.getElementById('reg-parent-mere').value = `${randomLname} Jeanne`;
    document.getElementById('reg-parent-prof').value = 'Directeur Commercial / Enseignante';
    document.getElementById('reg-parent-tel').value = '+225 05 44 55 66 77';
    document.getElementById('reg-parent-email').value = `parent.${randomLname.toLowerCase().replace(/[^a-z]/g, '')}@example.com`;
    document.getElementById('reg-parent-adresse').value = 'Cocody Riviera Palmeraie, Abidjan';

    document.getElementById('reg-ref-paiement').value = 'OM-2026-' + Math.floor(100000 + Math.random() * 900000);

    App.showToast('Le formulaire a été pré-rempli avec des données de test réalistes.', 'info', 'Auto-remplissage');
  },

  async submitForm() {
    const submitBtn = document.getElementById('reg-submit-btn');
    const form = document.getElementById('registration-form');
    if (!form || !submitBtn) return;

    // Check agreement
    const agreement = document.getElementById('reg-agreement');
    if (agreement && !agreement.checked) {
      App.showToast('Veuillez certifier sur l’honneur l’exactitude des renseignements.', 'warning', 'Déclaration obligatoire');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Traitement de votre dossier...';

    try {
      const formData = new FormData(form);

      const res = await fetch('/api/inscriptions', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();

      if (data.success) {
        this.showSuccessModal(data.data);
        form.reset();
        this.currentStep = 1;
        this.updateStepDisplay();
      } else {
        App.showToast(data.message || 'Une erreur est survenue lors du dépôt du dossier.', 'error', 'Erreur d’inscription');
      }
    } catch (err) {
      console.error('Submission error:', err);
      App.showToast('Impossible de contacter le serveur d’admission. Vérifiez votre connexion.', 'error', 'Erreur Réseau');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-paper-plane mr-2"></i> Soumettre ma candidature définitive';
    }
  },

  showSuccessModal(data) {
    const modal = document.getElementById('registration-success-modal');
    if (!modal) return;

    document.getElementById('success-tracking-number').textContent = data.tracking_number;
    document.getElementById('success-student-name').textContent = `${data.nom} ${data.prenom}`;
    document.getElementById('success-student-class').textContent = `${data.classe_demandee} (${data.filiere_souhaitee})`;
    document.getElementById('success-student-email').textContent = data.email;

    // Setup actions
    const copyBtn = document.getElementById('success-copy-btn');
    if (copyBtn) {
      copyBtn.onclick = () => {
        navigator.clipboard.writeText(data.tracking_number);
        App.showToast('Numéro de dossier copié dans le presse-papier !', 'success');
      };
    }

    const pdfBtn = document.getElementById('success-pdf-btn');
    if (pdfBtn) {
      pdfBtn.onclick = () => {
        window.open(`/api/inscriptions/${data.tracking_number}/pdf`, '_blank');
      };
    }

    const trackBtn = document.getElementById('success-track-btn');
    if (trackBtn) {
      trackBtn.onclick = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        App.navigateTo('tracking', `num=${data.tracking_number}`);
      };
    }

    const closeBtn = document.getElementById('close-success-modal');
    if (closeBtn) {
      closeBtn.onclick = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      };
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
};

window.RegisterModule = RegisterModule;
