const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

// Enable WAL mode for high performance
db.pragma('journal_mode = WAL');

function initDb() {
  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      date TEXT NOT NULL,
      is_urgent INTEGER DEFAULT 0,
      badge TEXT DEFAULT 'Nouveau',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS inscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tracking_number TEXT UNIQUE NOT NULL,
      
      -- Informations de l'élève
      nom TEXT NOT NULL,
      prenom TEXT NOT NULL,
      date_naissance TEXT NOT NULL,
      lieu_naissance TEXT NOT NULL,
      sexe TEXT NOT NULL,
      nationalite TEXT NOT NULL,
      telephone TEXT NOT NULL,
      email TEXT NOT NULL,
      photo_url TEXT,
      adresse TEXT NOT NULL,
      
      -- Informations scolaires
      etablissement_origine TEXT NOT NULL,
      classe_demandee TEXT NOT NULL,
      filiere_souhaitee TEXT NOT NULL,
      moyenne_generale REAL NOT NULL,
      redoublant TEXT NOT NULL,
      bulletin_url TEXT,
      acte_naissance_url TEXT,
      certificat_scolarite_url TEXT,
      
      -- Informations parent/tuteur
      nom_pere TEXT,
      nom_mere TEXT,
      nom_tuteur TEXT,
      profession_parent TEXT NOT NULL,
      telephone_parent TEXT NOT NULL,
      email_parent TEXT NOT NULL,
      adresse_parent TEXT NOT NULL,
      
      -- Paiement
      frais_inscription REAL NOT NULL,
      mode_paiement TEXT NOT NULL,
      reference_paiement TEXT,
      recu_paiement_url TEXT,
      
      -- Statut et suivi
      statut TEXT DEFAULT 'En attente', -- En attente, Validé, Rejeté, Incomplet
      remarques_admin TEXT,
      motif_rejet TEXT,
      piece_manquante TEXT,
      
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nom TEXT NOT NULL,
      email TEXT NOT NULL,
      telephone TEXT,
      sujet TEXT NOT NULL,
      categorie TEXT DEFAULT 'Général',
      message TEXT NOT NULL,
      statut TEXT DEFAULT 'Non lu',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notifications_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      inscription_id INTEGER,
      tracking_number TEXT,
      destinataire_email TEXT NOT NULL,
      sujet TEXT NOT NULL,
      contenu TEXT NOT NULL,
      type TEXT NOT NULL, -- Email, SMS
      statut TEXT DEFAULT 'Envoyé',
      sent_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nom TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'Admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed default settings if empty
  const getSetting = db.prepare('SELECT value FROM settings WHERE key = ?');
  if (!getSetting.get('school_name')) {
    const insertSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
    insertSetting.run('school_name', "Lycée d'Excellence Nelson Mandela");
    insertSetting.run('school_motto', 'Scientia - Virtus - Excellentia | Discipline - Travail - Réussite');
    insertSetting.run('school_address', 'Avenue de l’Excellence Académique, BP 4580, Ville');
    insertSetting.run('school_phone', '+225 27 22 45 67 89 / +225 07 08 09 10 11');
    insertSetting.run('school_email', 'contact@lycee-mandela.edu');
    insertSetting.run('school_whatsapp', '+225 07 08 09 10 11');
    insertSetting.run('registration_fee', '25000');
    insertSetting.run('registration_fee_currency', 'FCFA');
    insertSetting.run('deadline_date', '2026-10-15');
    insertSetting.run('academic_year', '2026-2027');
    insertSetting.run('registrations_open', '1');
  }

  // Seed default admin (password: admin123)
  const bcrypt = require('bcryptjs');
  const getAdmin = db.prepare('SELECT id FROM admins WHERE email = ?');
  if (!getAdmin.get('admin@lycee-mandela.edu')) {
    const hash = bcrypt.hashSync('admin123', 10);
    db.prepare('INSERT INTO admins (nom, email, password_hash, role) VALUES (?, ?, ?, ?)').run(
      'Direction Scolaire',
      'admin@lycee-mandela.edu',
      hash,
      'SuperAdmin'
    );
  }

  // Seed announcements if empty
  const countAnnouncements = db.prepare('SELECT COUNT(*) as count FROM announcements').get().count;
  if (countAnnouncements === 0) {
    const insertAnn = db.prepare(`
      INSERT INTO announcements (title, category, summary, content, date, is_urgent, badge)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertAnn.run(
      'Ouverture officielle des inscriptions 2026-2027',
      'Inscriptions',
      'Les inscriptions en ligne pour les classes de 2nde, 1ère et Terminale sont désormais ouvertes jusqu’au 15 Octobre 2026.',
      'La Direction du Lycée d’Excellence Nelson Mandela informe les parents d’élèves et les candidats que la plateforme d’inscription en ligne est officiellement accessible. Les dossiers sont examinés par la commission d’admission par ordre de réception. Veillez à fournir des pièces justificatives lisibles.',
      '2026-09-01',
      1,
      'Important'
    );

    insertAnn.run(
      'Résultats exceptionnels au Baccalauréat 2026 : 98.6% de réussite !',
      'Pédagogie',
      'Félicitations à nos bacheliers qui hissent une nouvelle fois notre lycée parmi les meilleurs établissements.',
      'Avec un taux de réussite global de 98.6% toutes séries confondues et 72% de mentions Bien et Très Bien, la promotion 2026 fait la fierté de toute notre communauté éducative.',
      '2026-08-20',
      0,
      'Succès'
    );

    insertAnn.run(
      'Journée Portes Ouvertes & Visite des Laboratoires Scientifiques',
      'Événement',
      'Venez visiter notre campus moderne, rencontrer l’équipe pédagogique et explorer nos nouveaux équipements.',
      'Rendez-vous ce samedi 27 Septembre de 09h00 à 16h00 pour découvrir notre campus : laboratoires de physique-chimie et SVT dernière génération, médiathèque connectée, complexe sportif et internat.',
      '2026-09-15',
      0,
      'Portes Ouvertes'
    );

    insertAnn.run(
      'Bourses d’excellence et aides au mérite disponibles',
      'Bourses',
      'Le conseil d’administration octroie 30 bourses complètes pour les élèves ayant obtenu plus de 16/20 de moyenne.',
      'Pour postuler à une bourse d’excellence, veuillez cocher la case dédiée lors de votre formulaire d’inscription ou contacter le service de l’intendance.',
      '2026-09-05',
      0,
      'Bourses'
    );
  }

  // Seed sample student applications across diverse statuses
  const countInscriptions = db.prepare('SELECT COUNT(*) as count FROM inscriptions').get().count;
  if (countInscriptions === 0) {
    const insertInsc = db.prepare(`
      INSERT INTO inscriptions (
        tracking_number, nom, prenom, date_naissance, lieu_naissance, sexe, nationalite, telephone, email, photo_url, adresse,
        etablissement_origine, classe_demandee, filiere_souhaitee, moyenne_generale, redoublant,
        bulletin_url, acte_naissance_url, certificat_scolarite_url,
        nom_pere, nom_mere, nom_tuteur, profession_parent, telephone_parent, email_parent, adresse_parent,
        frais_inscription, mode_paiement, reference_paiement, recu_paiement_url,
        statut, remarques_admin, motif_rejet, piece_manquante, created_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?
      )
    `);

    const students = [
      {
        tracking: 'LYC-2026-1042',
        nom: 'KOUASSI',
        prenom: 'Ahou Marie-Esther',
        dob: '2009-04-12',
        pob: 'Abidjan',
        sexe: 'F',
        nat: 'Ivoirienne',
        tel: '+225 07 48 12 34 56',
        email: 'marie.kouassi@example.com',
        photo: '/uploads/sample-avatar-f1.png',
        adresse: 'Cocody Riviera 3, Villa 124, Abidjan',
        orig: 'Collège Moderne de Cocody',
        classe: 'Seconde',
        filiere: 'Seconde Générale & Technologique',
        moyenne: 16.85,
        redoublant: 'Non',
        bulletin: '/uploads/sample-bulletin-1.pdf',
        acte: '/uploads/sample-acte-1.pdf',
        certif: '/uploads/sample-certificat-1.pdf',
        pere: 'Kouassi Jean-Baptiste',
        mere: 'Kouassi Affoué Christine',
        tuteur: '',
        prof: 'Ingénieur Télécoms / Médecin',
        telP: '+225 05 12 34 56 78',
        emailP: 'jb.kouassi@example.com',
        adrP: 'Cocody Riviera 3, Abidjan',
        frais: 25000,
        mode: 'Orange Money',
        ref: 'OM-2026-8947219',
        recu: '/uploads/sample-recu-1.pdf',
        statut: 'Validé',
        remarque: 'Excellent dossier scolaire (16.85/20). Félicitations et bienvenue au Lycée d’Excellence.',
        rejet: '',
        manquante: '',
        date: '2026-09-02 10:15:00'
      },
      {
        tracking: 'LYC-2026-1088',
        nom: 'DIALLO',
        prenom: 'Mamadou Lamine',
        dob: '2008-08-25',
        pob: 'Conakry',
        sexe: 'M',
        nat: 'Guinéenne',
        tel: '+225 01 22 33 44 55',
        email: 'mamadou.diallo@example.com',
        photo: '/uploads/sample-avatar-m1.png',
        adresse: 'Plateau Dokui, Rue des Jardins',
        orig: 'Lycée Classique',
        classe: 'Première',
        filiere: 'Première Scientifique (S) - Mathématiques & PC',
        moyenne: 15.40,
        redoublant: 'Non',
        bulletin: '/uploads/sample-bulletin-2.pdf',
        acte: '/uploads/sample-acte-2.pdf',
        certif: '/uploads/sample-certificat-2.pdf',
        pere: 'Diallo Oumar',
        mere: 'Diallo Fatoumata',
        tuteur: '',
        prof: 'Expert Comptable',
        telP: '+225 07 77 88 99 00',
        emailP: 'oumar.diallo@example.com',
        adrP: 'Plateau Dokui, Abidjan',
        frais: 25000,
        mode: 'MTN Mobile Money',
        ref: 'MTN-88392104-CI',
        recu: '/uploads/sample-recu-2.pdf',
        statut: 'En attente',
        remarque: 'Dossier en cours d’examen par la commission scientifique.',
        rejet: '',
        manquante: '',
        date: '2026-09-08 14:30:00'
      },
      {
        tracking: 'LYC-2026-1125',
        nom: 'TRAORÉ',
        prenom: 'Fatou Bintou',
        dob: '2007-11-14',
        pob: 'Bouaké',
        sexe: 'F',
        nat: 'Ivoirienne',
        tel: '+225 07 99 11 22 33',
        email: 'fatou.traore@example.com',
        photo: '/uploads/sample-avatar-f2.png',
        adresse: 'Yopougon Maroc, Résidence Belle-Vue',
        orig: 'Lycée Municipal de Yopougon',
        classe: 'Terminale',
        filiere: 'Terminale Littéraire (L) - Philosophie & Lettres',
        moyenne: 13.90,
        redoublant: 'Non',
        bulletin: '/uploads/sample-bulletin-3.pdf',
        acte: '',
        certif: '/uploads/sample-certificat-3.pdf',
        pere: 'Traoré Bakary',
        mere: 'Traoré Aminata',
        tuteur: '',
        prof: 'Enseignant Chercheur',
        telP: '+225 01 02 03 04 05',
        emailP: 'bakary.traore@example.com',
        adrP: 'Yopougon Maroc, Abidjan',
        frais: 25000,
        mode: 'Wave',
        ref: 'WV-9912048-X',
        recu: '/uploads/sample-recu-3.pdf',
        statut: 'Incomplet',
        remarque: 'Extrait d’acte de naissance illisible ou manquant.',
        rejet: '',
        manquante: 'Extrait d’acte de naissance (PDF ou photo nette obligatoire)',
        date: '2026-09-10 09:45:00'
      },
      {
        tracking: 'LYC-2026-1190',
        nom: 'MENSAH',
        prenom: 'Emmanuel Kofi',
        dob: '2008-02-18',
        pob: 'Lomé',
        sexe: 'M',
        nat: 'Togolaise',
        tel: '+225 05 55 66 77 88',
        email: 'emmanuel.mensah@example.com',
        photo: '/uploads/sample-avatar-m2.png',
        adresse: 'Marcory Zone 4, Rue Paul Langevin',
        orig: 'Collège Protestant',
        classe: 'Première',
        filiere: 'Première Sciences Éco & Sociales (SES)',
        moyenne: 09.20,
        redoublant: 'Oui',
        bulletin: '/uploads/sample-bulletin-4.pdf',
        acte: '/uploads/sample-acte-4.pdf',
        certif: '/uploads/sample-certificat-4.pdf',
        pere: 'Mensah Paul',
        mere: 'Mensah Akossiwa',
        tuteur: '',
        prof: 'Commerçant',
        telP: '+225 07 00 11 22 33',
        emailP: 'paul.mensah@example.com',
        adrP: 'Marcory Zone 4, Abidjan',
        frais: 25000,
        mode: 'Virement bancaire',
        ref: 'VIR-BNI-2026-901',
        recu: '/uploads/sample-recu-4.pdf',
        statut: 'Rejeté',
        remarque: 'Moyenne générale insuffisante pour intégrer la filière sélective (seuil minimum 12.00/20).',
        rejet: 'Moyenne générale inférieure aux critères d’admissibilité (9.20/20)',
        manquante: '',
        date: '2026-09-11 16:20:00'
      },
      {
        tracking: 'LYC-2026-1234',
        nom: 'BAMBA',
        prenom: 'Yasmine Sarah',
        dob: '2009-06-30',
        pob: 'Yamoussoukro',
        sexe: 'F',
        nat: 'Ivoirienne',
        tel: '+225 07 14 25 36 47',
        email: 'yasmine.bamba@example.com',
        photo: '/uploads/sample-avatar-f3.png',
        adresse: 'Bingerville, Cité des Lauriers',
        orig: 'Collège Catholique Saint-Jean',
        classe: 'Seconde',
        filiere: 'Seconde Générale & Technologique',
        moyenne: 17.50,
        redoublant: 'Non',
        bulletin: '/uploads/sample-bulletin-5.pdf',
        acte: '/uploads/sample-acte-5.pdf',
        certif: '/uploads/sample-certificat-5.pdf',
        pere: 'Bamba Souleymane',
        mere: 'Bamba Salimata',
        tuteur: '',
        prof: 'Magistrat / Pharmacienne',
        telP: '+225 05 44 33 22 11',
        emailP: 'sbamba@example.com',
        adrP: 'Bingerville, Abidjan',
        frais: 25000,
        mode: 'Orange Money',
        ref: 'OM-2026-339108',
        recu: '/uploads/sample-recu-5.pdf',
        statut: 'Validé',
        remarque: 'Dossier exceptionnel (17.50/20). Éligible à la bourse d’excellence Mandela.',
        rejet: '',
        manquante: '',
        date: '2026-09-12 11:00:00'
      },
      {
        tracking: 'LYC-2026-1277',
        nom: 'CISSOKO',
        prenom: 'Abdoulaye',
        dob: '2007-09-05',
        pob: 'Bamako',
        sexe: 'M',
        nat: 'Malienne',
        tel: '+225 01 98 76 54 32',
        email: 'abdoulaye.cissoko@example.com',
        photo: '/uploads/sample-avatar-m3.png',
        adresse: 'Treichville, Avenue 12 Rue 15',
        orig: 'Lycée Moderne de Treichville',
        classe: 'Terminale',
        filiere: 'Terminale Sciences & Tech. de l’Industrie (STI2D)',
        moyenne: 14.80,
        redoublant: 'Non',
        bulletin: '/uploads/sample-bulletin-6.pdf',
        acte: '/uploads/sample-acte-6.pdf',
        certif: '/uploads/sample-certificat-6.pdf',
        pere: 'Cissoko Cheick',
        mere: 'Cissoko Mariam',
        tuteur: '',
        prof: 'Architecte / Décoratrice',
        telP: '+225 07 65 43 21 00',
        emailP: 'cheick.cissoko@example.com',
        adrP: 'Treichville, Abidjan',
        frais: 25000,
        mode: 'Wave',
        ref: 'WV-2026-884102',
        recu: '/uploads/sample-recu-6.pdf',
        statut: 'Validé',
        remarque: 'Dossier validé pour la filière STI2D Génie Informatique.',
        rejet: '',
        manquante: '',
        date: '2026-09-13 15:40:00'
      },
      {
        tracking: 'LYC-2026-1305',
        nom: 'N’GUESSAN',
        prenom: 'Grace Emmanuelle',
        dob: '2008-10-20',
        pob: 'Abidjan',
        sexe: 'F',
        nat: 'Ivoirienne',
        tel: '+225 05 87 65 43 21',
        email: 'grace.nguessan@example.com',
        photo: '/uploads/sample-avatar-f4.png',
        adresse: 'Angré 8ème Tranche, Résidence Soleil',
        orig: 'Cours Secondaire Méthodiste',
        classe: 'Première',
        filiere: 'Première Sciences du Management (STMG)',
        moyenne: 14.25,
        redoublant: 'Non',
        bulletin: '/uploads/sample-bulletin-7.pdf',
        acte: '/uploads/sample-acte-7.pdf',
        certif: '/uploads/sample-certificat-7.pdf',
        pere: 'N’Guessan Kouamé',
        mere: 'N’Guessan Brigitte',
        tuteur: '',
        prof: 'Directeur Financier',
        telP: '+225 07 11 22 33 44',
        emailP: 'knguessan@example.com',
        adrP: 'Angré 8ème Tranche, Abidjan',
        frais: 25000,
        mode: 'Espèces (Secrétariat)',
        ref: 'RECU-CAISSE-0412',
        recu: '/uploads/sample-recu-7.pdf',
        statut: 'En attente',
        remarque: 'Reçu de paiement caisse validé. En attente de l’avis de la commission STMG.',
        rejet: '',
        manquante: '',
        date: '2026-09-14 08:30:00'
      }
    ];

    for (const s of students) {
      insertInsc.run(
        s.tracking, s.nom, s.prenom, s.dob, s.pob, s.sexe, s.nat, s.tel, s.email, s.photo, s.adresse,
        s.orig, s.classe, s.filiere, s.moyenne, s.redoublant,
        s.bulletin, s.acte, s.certif,
        s.pere, s.mere, s.tuteur, s.prof, s.telP, s.emailP, s.adrP,
        s.frais, s.mode, s.ref, s.recu,
        s.statut, s.remarque, s.rejet, s.manquante, s.date
      );
    }
  }

  // Seed sample contact messages
  const countMessages = db.prepare('SELECT COUNT(*) as count FROM messages').get().count;
  if (countMessages === 0) {
    const insertMsg = db.prepare(`
      INSERT INTO messages (nom, email, telephone, sujet, categorie, message, statut)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertMsg.run(
      'Mme Kouakou Danielle',
      'danielle.kouakou@example.com',
      '+225 07 12 34 56 78',
      'Renseignements sur l’internat filles',
      'Internat & Hébergement',
      'Bonjour, je souhaite inscrire ma fille en classe de 2nde et savoir si des places sont encore disponibles à l’internat pour la rentrée 2026. Quels sont les tarifs ? Merci.',
      'Non lu'
    );

    insertMsg.run(
      'M. Koffi Sylvain',
      'sylvain.koffi@example.com',
      '+225 05 98 76 54 32',
      'Modalités de paiement en plusieurs tranches',
      'Paiement & Frais',
      'Bonjour, est-il possible d’échelonner le versement des frais de scolarité annuels après la validation de l’inscription ? Cordialement.',
      'Traité'
    );
  }
}

initDb();

module.exports = db;
