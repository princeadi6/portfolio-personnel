/**
 * About Page Logic
 * Lycée d'Excellence Nelson Mandela
 */

const AboutModule = {
  activeStream: 'scientifique',
  activeInfra: 'lab',

  streamsData: {
    'scientifique': {
      title: 'Filière Scientifique (S)',
      badge: 'Excellence STEM & Innovation',
      color: 'blue',
      icon: 'fa-atom',
      description: 'Formation d’élite orientée vers les mathématiques avancées, la physique-chimie, les sciences de la vie et de la terre, ainsi que l’informatique numérique.',
      subjects: [
        'Mathématiques appliquées et pures (7h/semaine)',
        'Physique - Chimie expérimentale (6h/semaine)',
        'Sciences de la Vie et de la Terre (SVT) (4h/semaine)',
        'Numérique et Sciences Informatiques (NSI)',
        'Philosophie, Français & Langues vivantes (Anglais renforcé)'
      ],
      careers: [
        'Faculté de Médecine, Pharmacie, Odontostomatologie',
        'Grandes Écoles d’Ingénieurs (Polytechnique, Mines, Télécoms)',
        'Intelligence Artificielle, Data Science et Cybersécurité',
        'Architecture, Robotique, Recherche & Aéronautique'
      ]
    },
    'litteraire': {
      title: 'Filière Littéraire & Humanités (L)',
      badge: 'Culture, Droit & Langues',
      color: 'purple',
      icon: 'fa-book-open-reader',
      description: 'Formation approfondie en littérature française et comparée, philosophie, langues vivantes étrangères, histoire-géographie et sciences politiques.',
      subjects: [
        'Littérature et Humanités classiques & modernes',
        'Philosophie et pensée critique (6h/semaine)',
        'Langues vivantes (Anglais, Espagnol, Allemand)',
        'Histoire, Géographie, Géopolitique et Sciences Politiques (HGGSP)',
        'Expression écrite, Rhétorique et Art oratoire'
      ],
      careers: [
        'Faculté de Droit, Notariat et Magistrature',
        'Sciences Po, Diplomatie et Relations Internationales',
        'Journalisme, Édition, Communication & Médias',
        'Enseignement supérieur, Traduction & Linguistique'
      ]
    },
    'ses': {
      title: 'Filière Sciences Économiques & Sociales (SES)',
      badge: 'Économie, Finance & Société',
      color: 'amber',
      icon: 'fa-chart-line',
      description: 'Programme pluridisciplinaire combinant l’analyse économique, la sociologie, la gestion d’entreprise et les mathématiques appliquées aux sciences sociales.',
      subjects: [
        'Sciences Économiques et Sociales (SES)',
        'Mathématiques appliquées à l’économie et à la finance',
        'Histoire économique et sociologie contemporaine',
        'Droit, Gestion et Management des organisations',
        'Anglais des affaires et communication professionnelle'
      ],
      careers: [
        'Écoles Supérieures de Commerce et de Management (HEC, ESSEC, etc.)',
        'Audit, Expertise Comptable, Banque et Finance de marché',
        'Marketing stratégique, Commerce International',
        'Entrepreneuriat, Gestion de projets et Ressources Humaines'
      ]
    },
    'technique': {
      title: 'Filière Sciences & Technologies de l’Industrie (STI2D / STMG)',
      badge: 'Technologies, Numérique & Gestion',
      color: 'emerald',
      icon: 'fa-microchip',
      description: 'Formation technologique moderne axée sur l’ingénierie des systèmes numériques, l’énergie renouvelable, l’architecture numérique ou les sciences du management.',
      subjects: [
        'Ingénierie, Innovation et Développement Durable (2I2D)',
        'Systèmes d’Information et Numérique (SIN)',
        'Énergies et Environnement / Architecture et Construction',
        'Sciences de gestion et numérique d’entreprise',
        'Mathématiques et Physique appliquée'
      ],
      careers: [
        'Écoles d’Ingénieurs Spécialisées & Instituts Universitaires de Technologie',
        'Génie Logiciel, Réseaux & Télécommunications',
        'Maintenance industrielle, Énergies Vertes',
        'Gestion de parcs informatiques et cybersécurité opérationnelle'
      ]
    }
  },

  infrastructuresData: {
    'lab': {
      title: 'Laboratoires Scientifiques & Salle d’Expérimentation',
      image: '/images/infra-lab.svg',
      description: '4 laboratoires ultra-modernes équipés selon les normes internationales de sécurité, dotés de microscopes trinoculaires, paillasses carrelées anti-acides, hottes aspirantes et dispositifs d’expérimentation assistée par ordinateur (ExAO).'
    },
    'cdi': {
      title: 'CDI & Centre Multimédia Connecté',
      image: '/images/infra-cdi.svg',
      description: 'Un espace de travail calme et stimulant avec plus de 15 000 ouvrages littéraires et scientifiques, revues spécialisées, bornes de recherche numériques, salle de travail en groupe insonorisée et accès aux bibliothèques en ligne mondiales.'
    },
    'sport': {
      title: 'Complexe Sportif & Piste d’Athlétisme',
      image: '/images/infra-sport.svg',
      description: 'Un terrain de football synthétique homologué, 2 terrains de basketball/handball, une piste d’athlétisme 4 couloirs, un gymnase couvert climatisé et des vestiaires modernes pour favoriser la santé et l’esprit d’équipe.'
    },
    'info': {
      title: 'Salles Informatiques & Laboratoire de Robotique',
      image: '/images/infra-info.svg',
      description: '2 salles de 40 ordinateurs i7 de dernière génération connectés par fibre optique dédiée 500 Mbps, kits Arduino/Raspberry Pi pour les ateliers de codage et de robotique, et tableau blanc interactif.'
    },
    'internat': {
      title: 'Internat Sécurisé & Restaurant Scolaire',
      image: '/images/infra-internat.svg',
      description: 'Un cadre de vie chaleureux et sécurisé 24h/24 par vidéosurveillance et gardiennage. Chambres confortables de 2 à 4 lits avec espaces d’études, cantine proposant des repas équilibrés sous contrôle diététique.'
    }
  },

  init() {
    this.setupStreamTabs();
    this.setupInfraTabs();
    this.renderActiveStream();
    this.renderActiveInfra();
  },

  setupStreamTabs() {
    const tabs = document.querySelectorAll('.stream-tab-btn');
    tabs.forEach(btn => {
      btn.addEventListener('click', () => {
        tabs.forEach(b => {
          b.classList.remove('bg-navy-800', 'text-white', 'shadow-md');
          b.classList.add('bg-white', 'text-slate-700');
        });
        btn.classList.add('bg-navy-800', 'text-white', 'shadow-md');
        btn.classList.remove('bg-white', 'text-slate-700');

        this.activeStream = btn.getAttribute('data-stream');
        this.renderActiveStream();
      });
    });
  },

  renderActiveStream() {
    const data = this.streamsData[this.activeStream];
    const container = document.getElementById('stream-detail-content');
    if (!data || !container) return;

    container.innerHTML = `
      <div class="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 transition-all duration-300">
        <div class="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-100">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-navy-800 text-amber-400 flex items-center justify-center text-2xl shadow-lg">
              <i class="fas ${data.icon}"></i>
            </div>
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-amber-600">${data.badge}</span>
              <h3 class="text-2xl font-black text-navy-900">${data.title}</h3>
            </div>
          </div>
          <button onclick="App.navigateTo('register')" class="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-sm shadow-md transition-all">
            Choisir cette filière <i class="fas fa-arrow-right ml-1"></i>
          </button>
        </div>

        <p class="text-slate-600 text-base leading-relaxed mb-8 font-medium">
          ${data.description}
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <!-- Matières clés -->
          <div class="bg-slate-50 p-6 rounded-2xl border border-slate-200/80">
            <h4 class="text-base font-bold text-navy-800 mb-4 flex items-center gap-2">
              <i class="fas fa-graduation-cap text-amber-500"></i> Programme et Matières Clés
            </h4>
            <ul class="space-y-3">
              ${data.subjects.map(s => `
                <li class="flex items-start text-sm text-slate-700">
                  <i class="fas fa-check-circle text-emerald-500 mt-1 mr-2.5 flex-shrink-0"></i>
                  <span>${s}</span>
                </li>
              `).join('')}
            </ul>
          </div>

          <!-- Débouchés -->
          <div class="bg-blue-50/60 p-6 rounded-2xl border border-blue-100">
            <h4 class="text-base font-bold text-navy-800 mb-4 flex items-center gap-2">
              <i class="fas fa-briefcase text-blue-600"></i> Débouchés & Poursuites d'Études
            </h4>
            <ul class="space-y-3">
              ${data.careers.map(c => `
                <li class="flex items-start text-sm text-slate-700">
                  <i class="fas fa-star text-amber-500 mt-1 mr-2.5 flex-shrink-0"></i>
                  <span>${c}</span>
                </li>
              `).join('')}
            </ul>
          </div>
        </div>
      </div>
    `;
  },

  setupInfraTabs() {
    const tabs = document.querySelectorAll('.infra-tab-btn');
    tabs.forEach(btn => {
      btn.addEventListener('click', () => {
        tabs.forEach(b => {
          b.classList.remove('bg-navy-800', 'text-white');
          b.classList.add('bg-slate-100', 'text-slate-700');
        });
        btn.classList.add('bg-navy-800', 'text-white');
        btn.classList.remove('bg-slate-100', 'text-slate-700');

        this.activeInfra = btn.getAttribute('data-infra');
        this.renderActiveInfra();
      });
    });
  },

  renderActiveInfra() {
    const data = this.infrastructuresData[this.activeInfra];
    const container = document.getElementById('infra-detail-content');
    if (!data || !container) return;

    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white rounded-3xl p-6 lg:p-8 shadow-xl border border-slate-100">
        <div class="lg:col-span-7 rounded-2xl overflow-hidden shadow-md">
          <img src="${data.image}" alt="${data.title}" class="w-full h-72 md:h-96 object-cover transform hover:scale-105 transition-transform duration-500" />
        </div>
        <div class="lg:col-span-5 flex flex-col justify-center">
          <span class="text-xs font-bold uppercase tracking-wider text-amber-600 mb-2">Infrastructures d'excellence</span>
          <h3 class="text-2xl font-black text-navy-900 mb-4 leading-tight">${data.title}</h3>
          <p class="text-slate-600 text-base leading-relaxed mb-6 font-medium">
            ${data.description}
          </p>
          <div class="flex items-center gap-3 text-sm text-emerald-700 bg-emerald-50 px-4 py-3 rounded-xl border border-emerald-200">
            <i class="fas fa-shield-alt text-lg"></i>
            <span>Sécurité 24/7 & Maintenance permanente assurée.</span>
          </div>
        </div>
      </div>
    `;
  }
};

window.AboutModule = AboutModule;
