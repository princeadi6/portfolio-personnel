const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cookieParser = require('cookie-parser');
const xlsx = require('xlsx');
const PDFDocument = require('pdfkit');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'mandela-secret-token-key-2026';

// Middleware
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve static assets from public/ and uploads/
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = ['.jpg', '.jpeg', '.png', '.pdf', '.webp', '.svg'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Format de fichier non supporté. Formats acceptés : JPG, PNG, PDF'));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 15 * 1024 * 1024 } // 15MB limit
});

const uploadFields = upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'bulletin', maxCount: 1 },
  { name: 'acte_naissance', maxCount: 1 },
  { name: 'certificat_scolarite', maxCount: 1 },
  { name: 'recu_paiement', maxCount: 1 }
]);

// Auth Middleware for Admin Routes
const requireAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = (authHeader && authHeader.split(' ')[1]) || req.cookies.admin_token;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentification requise.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Session expirée ou jeton invalide.' });
  }
};

// ==========================================
// 1. PUBLIC SETTINGS & ANNOUNCEMENTS API
// ==========================================

app.get('/api/settings', (req, res) => {
  try {
    const rows = db.prepare('SELECT key, value FROM settings').all();
    const settings = {};
    rows.forEach(r => { settings[r.key] = r.value; });
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/announcements', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM announcements ORDER BY is_urgent DESC, date DESC').all();
    res.json({ success: true, announcements: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// 2. REGISTRATION (INSCRIPTION) SUBMISSION
// ==========================================

function generateTrackingNumber() {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `LYC-${year}-${randomNum}`;
}

app.post('/api/inscriptions', uploadFields, (req, res) => {
  try {
    const body = req.body;
    const files = req.files || {};

    // Validate main required fields
    if (!body.nom || !body.prenom || !body.email || !body.classe_demandee || !body.filiere_souhaitee) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez remplir tous les champs obligatoires (Nom, Prénom, Email, Classe, Filière).'
      });
    }

    // Generate unique tracking number
    let trackingNumber = generateTrackingNumber();
    const checkTracking = db.prepare('SELECT id FROM inscriptions WHERE tracking_number = ?');
    while (checkTracking.get(trackingNumber)) {
      trackingNumber = generateTrackingNumber();
    }

    const photoUrl = files.photo ? `/uploads/${files.photo[0].filename}` : (body.photo_url || '/uploads/default-avatar.png');
    const bulletinUrl = files.bulletin ? `/uploads/${files.bulletin[0].filename}` : (body.bulletin_url || null);
    const acteUrl = files.acte_naissance ? `/uploads/${files.acte_naissance[0].filename}` : (body.acte_naissance_url || null);
    const certifUrl = files.certificat_scolarite ? `/uploads/${files.certificat_scolarite[0].filename}` : (body.certificat_scolarite_url || null);
    const recuUrl = files.recu_paiement ? `/uploads/${files.recu_paiement[0].filename}` : (body.recu_paiement_url || null);

    const fraisInscription = parseFloat(body.frais_inscription || 25000);
    const moyenne = parseFloat(body.moyenne_generale || 0);

    const insertStmt = db.prepare(`
      INSERT INTO inscriptions (
        tracking_number, nom, prenom, date_naissance, lieu_naissance, sexe, nationalite, telephone, email, photo_url, adresse,
        etablissement_origine, classe_demandee, filiere_souhaitee, moyenne_generale, redoublant,
        bulletin_url, acte_naissance_url, certificat_scolarite_url,
        nom_pere, nom_mere, nom_tuteur, profession_parent, telephone_parent, email_parent, adresse_parent,
        frais_inscription, mode_paiement, reference_paiement, recu_paiement_url,
        statut, remarques_admin, piece_manquante
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?
      )
    `);

    const result = insertStmt.run(
      trackingNumber,
      body.nom.toUpperCase().trim(),
      body.prenom.trim(),
      body.date_naissance || '',
      body.lieu_naissance || '',
      body.sexe || 'M',
      body.nationalite || 'Ivoirienne',
      body.telephone || '',
      body.email.toLowerCase().trim(),
      photoUrl,
      body.adresse || '',
      body.etablissement_origine || '',
      body.classe_demandee,
      body.filiere_souhaitee,
      moyenne,
      body.redoublant || 'Non',
      bulletinUrl,
      acteUrl,
      certifUrl,
      body.nom_pere || '',
      body.nom_mere || '',
      body.nom_tuteur || '',
      body.profession_parent || '',
      body.telephone_parent || '',
      body.email_parent || '',
      body.adresse_parent || '',
      fraisInscription,
      body.mode_paiement || 'Mobile Money',
      body.reference_paiement || ('PAY-' + Date.now().toString().slice(-6)),
      recuUrl,
      'En attente',
      'Dossier réceptionné en attente de vérification des pièces justificatives.',
      ''
    );

    // Create automatic confirmation email log
    const emailSubject = `Confirmation de votre demande d'inscription - N° ${trackingNumber}`;
    const emailContent = `Bonjour ${body.prenom} ${body.nom},\n\nNous vous confirmons la bonne réception de votre dossier d'inscription au Lycée d'Excellence Nelson Mandela pour la classe de ${body.classe_demandee} (${body.filiere_souhaitee}).\n\nVotre numéro de dossier unique est : ${trackingNumber}.\n\nVous pouvez suivre l'état de validation de votre candidature en temps réel sur notre site via la page 'Suivi de dossier'.\n\nCordialement,\nLe Service des Admissions.`;

    db.prepare(`
      INSERT INTO notifications_log (inscription_id, tracking_number, destinataire_email, sujet, contenu, type, statut)
      VALUES (?, ?, ?, ?, ?, 'Email', 'Envoyé')
    `).run(result.lastInsertRowid, trackingNumber, body.email, emailSubject, emailContent);

    res.status(201).json({
      success: true,
      message: 'Inscription enregistrée avec succès !',
      data: {
        id: result.lastInsertRowid,
        tracking_number: trackingNumber,
        nom: body.nom.toUpperCase(),
        prenom: body.prenom,
        classe_demandee: body.classe_demandee,
        filiere_souhaitee: body.filiere_souhaitee,
        statut: 'En attente',
        email: body.email
      }
    });
  } catch (err) {
    console.error('Error submitting inscription:', err);
    res.status(500).json({ success: false, message: 'Erreur lors de l’inscription: ' + err.message });
  }
});

// ==========================================
// 3. TRACKING (SUIVI DE DOSSIER)
// ==========================================

app.get('/api/inscriptions/track/:trackingNumber', (req, res) => {
  try {
    const trackingNumber = req.params.trackingNumber.trim().toUpperCase();
    const inscription = db.prepare('SELECT * FROM inscriptions WHERE tracking_number = ?').get(trackingNumber);

    if (!inscription) {
      return res.status(404).json({
        success: false,
        message: `Aucun dossier trouvé pour le numéro "${trackingNumber}". Vérifiez la saisie.`
      });
    }

    res.json({
      success: true,
      dossier: inscription
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Upload missing document when status is 'Incomplet'
app.post('/api/inscriptions/:trackingNumber/upload-missing', upload.single('missing_file'), (req, res) => {
  try {
    const trackingNumber = req.params.trackingNumber.trim().toUpperCase();
    const docType = req.body.doc_type; // 'bulletin', 'acte_naissance', 'certificat_scolarite', 'recu_paiement'

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Aucun fichier sélectionné.' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    let updateQuery = '';

    if (docType === 'acte_naissance') {
      updateQuery = "UPDATE inscriptions SET acte_naissance_url = ?, piece_manquante = '', statut = 'En attente', remarques_admin = 'Extrait de naissance transmis. En cours de relecture.', updated_at = CURRENT_TIMESTAMP WHERE tracking_number = ?";
    } else if (docType === 'bulletin') {
      updateQuery = "UPDATE inscriptions SET bulletin_url = ?, piece_manquante = '', statut = 'En attente', remarques_admin = 'Bulletin transmis. En cours de relecture.', updated_at = CURRENT_TIMESTAMP WHERE tracking_number = ?";
    } else if (docType === 'certificat_scolarite') {
      updateQuery = "UPDATE inscriptions SET certificat_scolarite_url = ?, piece_manquante = '', statut = 'En attente', remarques_admin = 'Certificat de scolarité transmis. En cours de relecture.', updated_at = CURRENT_TIMESTAMP WHERE tracking_number = ?";
    } else {
      updateQuery = "UPDATE inscriptions SET recu_paiement_url = ?, piece_manquante = '', statut = 'En attente', remarques_admin = 'Document complémentaire transmis. En cours de relecture.', updated_at = CURRENT_TIMESTAMP WHERE tracking_number = ?";
    }

    const stmt = db.prepare(updateQuery);
    const result = stmt.run(fileUrl, trackingNumber);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: 'Dossier introuvable.' });
    }

    res.json({
      success: true,
      message: 'Pièce justificative téléversée avec succès. Le dossier a été réactualisé.',
      file_url: fileUrl
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// 4. CONTACT & MESSAGES API
// ==========================================

app.post('/api/contact', (req, res) => {
  try {
    const { nom, email, telephone, sujet, categorie, message } = req.body;
    if (!nom || !email || !message) {
      return res.status(400).json({ success: false, message: 'Nom, email et message sont requis.' });
    }

    const stmt = db.prepare(`
      INSERT INTO messages (nom, email, telephone, sujet, categorie, message, statut)
      VALUES (?, ?, ?, ?, ?, ?, 'Non lu')
    `);
    stmt.run(nom, email, telephone || '', sujet || 'Demande d’information', categorie || 'Général', message);

    res.json({
      success: true,
      message: 'Votre message a bien été envoyé au secrétariat. Nous vous répondrons dans les plus brefs délais.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// 5. ADMIN AUTHENTICATION
// ==========================================

app.post('/api/admin/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Identifiant et mot de passe requis.' });
    }

    const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email.trim().toLowerCase());
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Identifiants incorrects.' });
    }

    const match = bcrypt.compareSync(password, admin.password_hash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Identifiants incorrects.' });
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, nom: admin.nom, role: admin.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.cookie('admin_token', token, { httpOnly: true, maxAge: 24 * 3600 * 1000 });
    res.json({
      success: true,
      message: 'Connexion réussie',
      token,
      admin: { id: admin.id, nom: admin.nom, email: admin.email, role: admin.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/admin/me', requireAdmin, (req, res) => {
  res.json({ success: true, admin: req.admin });
});

app.post('/api/admin/logout', (req, res) => {
  res.clearCookie('admin_token');
  res.json({ success: true, message: 'Déconnexion effectuée.' });
});

// ==========================================
// 6. ADMIN INSCRIPTIONS & MANAGEMENT
// ==========================================

app.get('/api/admin/inscriptions', requireAdmin, (req, res) => {
  try {
    const { search, classe, filiere, statut, sort } = req.query;
    let query = 'SELECT * FROM inscriptions WHERE 1=1';
    const params = [];

    if (search) {
      query += ` AND (nom LIKE ? OR prenom LIKE ? OR tracking_number LIKE ? OR email LIKE ? OR telephone LIKE ?)`;
      const s = `%${search.trim()}%`;
      params.push(s, s, s, s, s);
    }

    if (classe && classe !== 'all') {
      query += ` AND classe_demandee = ?`;
      params.push(classe);
    }

    if (filiere && filiere !== 'all') {
      query += ` AND filiere_souhaitee LIKE ?`;
      params.push(`%${filiere}%`);
    }

    if (statut && statut !== 'all') {
      query += ` AND statut = ?`;
      params.push(statut);
    }

    if (sort === 'date_asc') {
      query += ` ORDER BY created_at ASC`;
    } else if (sort === 'moyenne_desc') {
      query += ` ORDER BY moyenne_generale DESC`;
    } else if (sort === 'nom_asc') {
      query += ` ORDER BY nom ASC`;
    } else {
      query += ` ORDER BY created_at DESC`;
    }

    const rows = db.prepare(query).all(...params);
    res.json({ success: true, total: rows.length, inscriptions: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/admin/inscriptions/:id', requireAdmin, (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM inscriptions WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ success: false, message: 'Dossier non trouvé' });
    res.json({ success: true, inscription: row });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update Inscription Status (Validé, Rejeté, Incomplet, En attente)
app.patch('/api/admin/inscriptions/:id/status', requireAdmin, (req, res) => {
  try {
    const { statut, remarques_admin, motif_rejet, piece_manquante, notify_student } = req.body;
    const inscription = db.prepare('SELECT * FROM inscriptions WHERE id = ?').get(req.params.id);

    if (!inscription) {
      return res.status(404).json({ success: false, message: 'Dossier introuvable.' });
    }

    const updateStmt = db.prepare(`
      UPDATE inscriptions
      SET statut = ?, remarques_admin = ?, motif_rejet = ?, piece_manquante = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    updateStmt.run(
      statut,
      remarques_admin || '',
      motif_rejet || '',
      piece_manquante || '',
      req.params.id
    );

    // Optional Notification sending
    if (notify_student !== false) {
      let subject = `Mise à jour de votre dossier d'inscription [${inscription.tracking_number}] - ${statut}`;
      let bodyText = `Bonjour ${inscription.prenom} ${inscription.nom},\n\nLe statut de votre dossier d'inscription (${inscription.tracking_number}) a été actualisé : ${statut.toUpperCase()}.\n\n`;

      if (statut === 'Validé') {
        bodyText += `Félicitations ! Votre admission en classe de ${inscription.classe_demandee} a été acceptée avec succès.\nVous pouvez dès à présent télécharger votre attestation d'admission sur le portail de suivi.\n`;
      } else if (statut === 'Incomplet') {
        bodyText += `Votre dossier est incomplet. Pièce(s) manquante(s) : ${piece_manquante || 'Document scolaire à préciser'}.\nVeuillez vous connecter sur le suivi de dossier pour déposer le document.\n`;
      } else if (statut === 'Rejeté') {
        bodyText += `Nous sommes au regret de vous informer que votre candidature n'a pas été retenue.\nMotif : ${motif_rejet || 'Critères non atteints'}.\n`;
      }

      if (remarques_admin) {
        bodyText += `\nNote de l'administration : ${remarques_admin}\n`;
      }

      bodyText += `\nCordialement,\nLa Direction du Lycée d'Excellence Nelson Mandela`;

      db.prepare(`
        INSERT INTO notifications_log (inscription_id, tracking_number, destinataire_email, sujet, contenu, type, statut)
        VALUES (?, ?, ?, ?, ?, 'Email', 'Envoyé')
      `).run(inscription.id, inscription.tracking_number, inscription.email, subject, bodyText);
    }

    res.json({
      success: true,
      message: `Statut du dossier mis à jour en "${statut}".`,
      data: { id: req.params.id, statut, remarques_admin }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin send manual notification
app.post('/api/admin/inscriptions/:id/notify', requireAdmin, (req, res) => {
  try {
    const { type, sujet, message } = req.body;
    const inscription = db.prepare('SELECT * FROM inscriptions WHERE id = ?').get(req.params.id);

    if (!inscription) {
      return res.status(404).json({ success: false, message: 'Dossier non trouvé' });
    }

    db.prepare(`
      INSERT INTO notifications_log (inscription_id, tracking_number, destinataire_email, sujet, contenu, type, statut)
      VALUES (?, ?, ?, ?, ?, ?, 'Envoyé')
    `).run(
      inscription.id,
      inscription.tracking_number,
      type === 'SMS' ? inscription.telephone : inscription.email,
      sujet || 'Message de la Direction Scolaire',
      message,
      type || 'Email'
    );

    res.json({ success: true, message: `Notification (${type || 'Email'}) envoyée avec succès.` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Delete Inscription
app.delete('/api/admin/inscriptions/:id', requireAdmin, (req, res) => {
  try {
    const del = db.prepare('DELETE FROM inscriptions WHERE id = ?').run(req.params.id);
    if (del.changes === 0) return res.status(404).json({ success: false, message: 'Dossier non trouvé' });
    res.json({ success: true, message: 'Dossier supprimé.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// 7. ADMIN STATS & ANALYTICS
// ==========================================

app.get('/api/admin/stats', requireAdmin, (req, res) => {
  try {
    const total = db.prepare('SELECT COUNT(*) as count FROM inscriptions').get().count;
    const valides = db.prepare("SELECT COUNT(*) as count FROM inscriptions WHERE statut = 'Validé'").get().count;
    const enAttente = db.prepare("SELECT COUNT(*) as count FROM inscriptions WHERE statut = 'En attente'").get().count;
    const incomplets = db.prepare("SELECT COUNT(*) as count FROM inscriptions WHERE statut = 'Incomplet'").get().count;
    const rejetes = db.prepare("SELECT COUNT(*) as count FROM inscriptions WHERE statut = 'Rejeté'").get().count;

    const totalFrais = db.prepare("SELECT SUM(frais_inscription) as total FROM inscriptions WHERE statut != 'Rejeté'").get().total || 0;

    // By class
    const byClass = db.prepare(`
      SELECT classe_demandee, COUNT(*) as count
      FROM inscriptions
      GROUP BY classe_demandee
    `).all();

    // By filiere
    const byFiliere = db.prepare(`
      SELECT filiere_souhaitee, COUNT(*) as count
      FROM inscriptions
      GROUP BY filiere_souhaitee
      ORDER BY count DESC
    `).all();

    // By payment method
    const byPayment = db.prepare(`
      SELECT mode_paiement, COUNT(*) as count
      FROM inscriptions
      GROUP BY mode_paiement
    `).all();

    // Average grade
    const avgGrade = db.prepare('SELECT AVG(moyenne_generale) as avg FROM inscriptions').get().avg || 0;

    // Recent notifications
    const recentNotifs = db.prepare('SELECT * FROM notifications_log ORDER BY sent_at DESC LIMIT 6').all();

    res.json({
      success: true,
      stats: {
        total,
        valides,
        enAttente,
        incomplets,
        rejetes,
        totalFrais,
        avgGrade: parseFloat(avgGrade.toFixed(2)),
        byClass,
        byFiliere,
        byPayment,
        recentNotifs
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// 8. EXPORT TO EXCEL (XLSX) & PDF
// ==========================================

app.get('/api/admin/export/excel', requireAdmin, (req, res) => {
  try {
    const { classe, statut } = req.query;
    let query = 'SELECT * FROM inscriptions WHERE 1=1';
    const params = [];

    if (classe && classe !== 'all') {
      query += ' AND classe_demandee = ?';
      params.push(classe);
    }
    if (statut && statut !== 'all') {
      query += ' AND statut = ?';
      params.push(statut);
    }
    query += ' ORDER BY id ASC';

    const rows = db.prepare(query).all(...params);

    const formattedData = rows.map((r, idx) => ({
      'N°': idx + 1,
      'N° Dossier': r.tracking_number,
      'Nom': r.nom,
      'Prénom': r.prenom,
      'Sexe': r.sexe,
      'Date Naissance': r.date_naissance,
      'Lieu Naissance': r.lieu_naissance,
      'Nationalité': r.nationalite,
      'Email': r.email,
      'Téléphone': r.telephone,
      'Classe': r.classe_demandee,
      'Filière': r.filiere_souhaitee,
      'Moyenne Précédente': r.moyenne_generale,
      'Redoublant': r.redoublant,
      'Établissement Origine': r.etablissement_origine,
      'Parent/Tuteur': r.nom_pere || r.nom_mere || r.nom_tuteur,
      'Téléphone Parent': r.telephone_parent,
      'Email Parent': r.email_parent,
      'Mode Paiement': r.mode_paiement,
      'Réf Paiement': r.reference_paiement,
      'Frais (FCFA)': r.frais_inscription,
      'Statut': r.statut,
      'Remarques': r.remarques_admin,
      'Date Inscription': r.created_at
    }));

    const worksheet = xlsx.utils.json_to_sheet(formattedData);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Inscriptions 2026-2027');

    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=Inscriptions_Lycee_Mandela_${Date.now()}.xlsx`);
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Generate Student Admission / Registration PDF
app.get('/api/inscriptions/:trackingNumber/pdf', (req, res) => {
  try {
    const trackingNumber = req.params.trackingNumber.trim().toUpperCase();
    const insc = db.prepare('SELECT * FROM inscriptions WHERE tracking_number = ?').get(trackingNumber);

    if (!insc) {
      return res.status(404).json({ success: false, message: 'Dossier non trouvé' });
    }

    const doc = new PDFDocument({ margin: 40, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=Fiche_Inscription_${trackingNumber}.pdf`);
    doc.pipe(res);

    // Decorative Header
    doc.rect(0, 0, 595.28, 120).fill('#0f2b5c');
    doc.fillColor('#f59e0b').fontSize(11).font('Helvetica-Bold').text("RÉPUBLIQUE DE CÔTE D'IVOIRE", 40, 25, { align: 'center' });
    doc.fillColor('#ffffff').fontSize(18).text("LYCÉE D'EXCELLENCE NELSON MANDELA", 40, 42, { align: 'center' });
    doc.fontSize(10).font('Helvetica').text("Enseignement Secondaire Général et Technologique - Année Scolaire 2026-2027", 40, 68, { align: 'center' });
    doc.fillColor('#e2e8f0').fontSize(9).text("Motto: Scientia - Virtus - Excellentia | BP 4580 | contact@lycee-mandela.edu", 40, 85, { align: 'center' });

    // Document Title Box
    const isValide = insc.statut === 'Validé';
    const docTitle = isValide ? "ATTESTATION PROVISOIRE D'ADMISSION" : "RÉCÉPISSÉ OFFICIEL DE CANDIDATURE";
    const titleColor = isValide ? '#15803d' : '#0f2b5c';

    doc.rect(40, 135, 515, 36).fill(isValide ? '#dcfce7' : '#e0e7ff');
    doc.fillColor(titleColor).fontSize(14).font('Helvetica-Bold').text(docTitle, 40, 147, { align: 'center' });

    // Tracking & Status Pill
    doc.rect(40, 185, 515, 50).fill('#f8fafc').strokeColor('#cbd5e1').lineWidth(1).stroke();
    doc.fillColor('#0f2b5c').fontSize(11).font('Helvetica-Bold').text(`N° DOSSIER : ${insc.tracking_number}`, 55, 197);
    doc.fillColor('#475569').fontSize(10).font('Helvetica').text(`Date d'enregistrement : ${insc.created_at}`, 55, 215);

    doc.rect(380, 193, 160, 32).fill(isValide ? '#16a34a' : (insc.statut === 'Rejeté' ? '#dc2626' : (insc.statut === 'Incomplet' ? '#d97706' : '#2563eb')));
    doc.fillColor('#ffffff').fontSize(11).font('Helvetica-Bold').text(`STATUT : ${insc.statut.toUpperCase()}`, 380, 203, { align: 'center', width: 160 });

    // Section 1 : Informations Élève
    let y = 255;
    doc.fillColor('#0f2b5c').fontSize(12).font('Helvetica-Bold').text("1. IDENTITÉ DU CANDIDAT", 40, y);
    doc.moveTo(40, y + 15).lineTo(555, y + 15).strokeColor('#0f2b5c').lineWidth(1).stroke();

    y += 25;
    const col1 = 50, col2 = 180, col3 = 320, col4 = 430;
    doc.fontSize(10).fillColor('#334155');

    doc.font('Helvetica-Bold').text("Nom & Prénom :", col1, y);
    doc.font('Helvetica').text(`${insc.nom} ${insc.prenom}`, col2, y);
    doc.font('Helvetica-Bold').text("Sexe :", col3, y);
    doc.font('Helvetica').text(insc.sexe === 'F' ? 'Féminin' : 'Masculin', col4, y);

    y += 20;
    doc.font('Helvetica-Bold').text("Né(e) le :", col1, y);
    doc.font('Helvetica').text(`${insc.date_naissance} à ${insc.lieu_naissance}`, col2, y);
    doc.font('Helvetica-Bold').text("Nationalité :", col3, y);
    doc.font('Helvetica').text(insc.nationalite, col4, y);

    y += 20;
    doc.font('Helvetica-Bold').text("Email :", col1, y);
    doc.font('Helvetica').text(insc.email, col2, y);
    doc.font('Helvetica-Bold').text("Téléphone :", col3, y);
    doc.font('Helvetica').text(insc.telephone, col4, y);

    y += 20;
    doc.font('Helvetica-Bold').text("Adresse :", col1, y);
    doc.font('Helvetica').text(insc.adresse, col2, y);

    // Section 2 : Informations Scolaires
    y += 35;
    doc.fillColor('#0f2b5c').fontSize(12).font('Helvetica-Bold').text("2. PARCOURS & ORIENTATION DEMANDÉE", 40, y);
    doc.moveTo(40, y + 15).lineTo(555, y + 15).strokeColor('#0f2b5c').lineWidth(1).stroke();

    y += 25;
    doc.fillColor('#334155');
    doc.font('Helvetica-Bold').text("Classe sollicitée :", col1, y);
    doc.font('Helvetica').text(insc.classe_demandee, col2, y);
    doc.font('Helvetica-Bold').text("Moyenne précédente :", col3, y);
    doc.font('Helvetica').text(`${insc.moyenne_generale} / 20`, col4, y);

    y += 20;
    doc.font('Helvetica-Bold').text("Filière / Série :", col1, y);
    doc.font('Helvetica').text(insc.filiere_souhaitee, col2, y);
    doc.font('Helvetica-Bold').text("Redoublant :", col3, y);
    doc.font('Helvetica').text(insc.redoublant, col4, y);

    y += 20;
    doc.font('Helvetica-Bold').text("Établissement d'origine :", col1, y);
    doc.font('Helvetica').text(insc.etablissement_origine, col2, y);

    // Section 3 : Parent & Paiement
    y += 35;
    doc.fillColor('#0f2b5c').fontSize(12).font('Helvetica-Bold').text("3. PARENT ET RÈGLEMENT DES FRAIS", 40, y);
    doc.moveTo(40, y + 15).lineTo(555, y + 15).strokeColor('#0f2b5c').lineWidth(1).stroke();

    y += 25;
    doc.fillColor('#334155');
    doc.font('Helvetica-Bold').text("Responsable légal :", col1, y);
    doc.font('Helvetica').text(insc.nom_pere || insc.nom_mere || insc.nom_tuteur || 'Non précisé', col2, y);
    doc.font('Helvetica-Bold').text("Contact Parent :", col3, y);
    doc.font('Helvetica').text(insc.telephone_parent, col4, y);

    y += 20;
    doc.font('Helvetica-Bold').text("Mode de paiement :", col1, y);
    doc.font('Helvetica').text(insc.mode_paiement, col2, y);
    doc.font('Helvetica-Bold').text("Frais d'inscription :", col3, y);
    doc.font('Helvetica').text(`${insc.frais_inscription} FCFA (Réglé)`, col4, y);

    // Section 4 : Décision & Signatures
    y += 45;
    doc.rect(40, y, 515, 95).fill('#f1f5f9').strokeColor('#cbd5e1').stroke();
    doc.fillColor('#0f2b5c').fontSize(10).font('Helvetica-Bold').text("OBSERVATIONS DU COMITÉ D'ADMISSION :", 50, y + 10);
    doc.fillColor('#334155').fontSize(9).font('Helvetica').text(insc.remarques_admin || 'Dossier complet et conforme aux exigences pédagogiques.', 50, y + 26, { width: 490 });

    doc.fillColor('#0f2b5c').fontSize(10).font('Helvetica-Bold').text("Fait à Abidjan, le " + new Date().toLocaleDateString('fr-FR'), 50, y + 55);
    doc.fontSize(10).font('Helvetica-Bold').text("LE PROVISEUR DU LYCÉE", 360, y + 55, { align: 'center', width: 170 });
    doc.fontSize(8).font('Helvetica-Oblique').fillColor('#64748b').text("[ Cachet Électronique & Signature Numérique ]", 360, y + 72, { align: 'center', width: 170 });

    // Footer
    doc.fontSize(8).fillColor('#94a3b8').text("Ce document tient lieu de justificatif officiel pour toute démarche auprès de l'administration du Lycée d'Excellence Nelson Mandela.", 40, 785, { align: 'center' });

    doc.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin Notifications / Email Logs
app.get('/api/admin/notifications', requireAdmin, (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM notifications_log ORDER BY sent_at DESC LIMIT 50').all();
    res.json({ success: true, notifications: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin Announcements CRUD
app.post('/api/admin/announcements', requireAdmin, (req, res) => {
  try {
    const { title, category, summary, content, date, is_urgent, badge } = req.body;
    const stmt = db.prepare(`
      INSERT INTO announcements (title, category, summary, content, date, is_urgent, badge)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(title, category || 'Annonce', summary, content || summary, date || new Date().toISOString().split('T')[0], is_urgent ? 1 : 0, badge || 'Info');
    res.json({ success: true, message: 'Annonce publiée avec succès !', id: result.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/admin/announcements/:id', requireAdmin, (req, res) => {
  try {
    db.prepare('DELETE FROM announcements WHERE id = ?').run(req.params.id);
    res.json({ success: true, message: 'Annonce supprimée.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin Contact Messages
app.get('/api/admin/messages', requireAdmin, (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM messages ORDER BY created_at DESC').all();
    res.json({ success: true, messages: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.patch('/api/admin/messages/:id', requireAdmin, (req, res) => {
  try {
    const { statut } = req.body;
    db.prepare('UPDATE messages SET statut = ? WHERE id = ?').run(statut || 'Traité', req.params.id);
    res.json({ success: true, message: 'Statut du message actualisé.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin Settings Update
app.post('/api/admin/settings', requireAdmin, (req, res) => {
  try {
    const settings = req.body;
    const updateStmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
    for (const [k, v] of Object.entries(settings)) {
      updateStmt.run(k, String(v));
    }
    res.json({ success: true, message: 'Paramètres mis à jour avec succès.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Catch-all for SPA navigation: send public/index.html
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start listening
app.listen(PORT, '0.0.0.0', () => {
  console.log(`====================================================`);
  console.log(`  LYCÉE D'EXCELLENCE NELSON MANDELA - SERVEUR WEB  `);
  console.log(`  Écoute sur http://0.0.0.0:${PORT}                 `);
  console.log(`====================================================`);
});
