# 🎓 Lycée d'Excellence Nelson Mandela - Plateforme Web & Inscriptions en Ligne

Portail web complet, moderne et interactif pour un lycée d'excellence, incluant un système complet d'inscription en ligne pour les élèves, un module de suivi de dossier en direct et un tableau de bord d'administration avec statistiques et export.

---

## 🌟 Fonctionnalités Principales

### 1. 🏠 Page d'Accueil
- **Identité de l'établissement** : Nom, armoiries / logo, devise (*Scientia - Virtus - Excellentia*).
- **Hero & Visuel du Campus** : Présentation dynamique, badges d'excellence, statistiques clés (98.6% de réussite au Bac, 1 450+ élèves).
- **Compte à Rebours & Dates Limites** : Compteur interactif en direct jusqu'à la date limite de dépôt des dossiers (15 Octobre 2026).
- **Message de Bienvenue du Proviseur** : Dr. Amadou KONÉ avec photo, mot officiel et signature numérique.
- **Actualités & Annonces Importantes** : Filtrage par catégorie (*Inscriptions, Pédagogie, Événement, Bourses*), modale de lecture détaillée.
- **Bouton d'action proéminent** : *« S'INSCRIRE MAINTENANT »* avec animation visuelle d'appel à l'action.

### 2. 🏫 Page « À Propos »
- **Histoire, Mission et Vision** : Projet pédagogique axé sur l'excellence et le civisme.
- **Explorateur Interactif des Filières** :
  - **Filière Scientifique (S)** : Mathématiques, Physique-Chimie, SVT, Informatique / NSI.
  - **Filière Littéraire & Humanités (L)** : Philosophie, Lettres, Langues vivantes, Sciences Politiques.
  - **Filière Sciences Économiques & Sociales (SES)** : Économie, Sociologie, Gestion.
  - **Filière Technique & Technologique (STI2D / STMG)** : Systèmes numériques, Énergies, Management.
  - Volumes horaires, programmes et débouchés universitaires / carrières détaillés.
- **Infrastructures du Campus** : Galerie interactive avec descriptifs (Laboratoires de sciences, CDI & Médiathèque connectée, Complexe sportif, Salles informatiques fibre optique, Internat sécurisé 24/7 et Cantine).
- **Équipe Pédagogique et Direction** : Organigramme et profils (Proviseur, Censeur des études, Directeur de la vie scolaire, Conseillère d'orientation).

### 3. 📝 Page « Formulaire d'Inscription » (Wizard en 4 Étapes)
- **Bouton Démo « Remplir automatiquement »** : Pré-remplissage en 1 clic pour tests rapides.
- **Étape 1 - Informations de l'Élève** :
  - Nom, prénom, date et lieu de naissance, sexe, nationalité, téléphone, email, adresse de domicile.
  - Téléversement de la photo d'identité avec zone de glisser-déposer (Drag & Drop) et prévisualisation instantanée.
- **Étape 2 - Informations Scolaires** :
  - Établissement d'origine, classe demandée (*Seconde, Première, Terminale*), filières adaptées dynamiquement, moyenne générale de l'année précédente (/20), statut redoublant.
  - Téléversement des pièces justificatives : Bulletin scolaire (PDF/Image), Extrait d'acte de naissance (PDF/Image), Certificat de scolarité (PDF/Image).
- **Étape 3 - Informations des Parents / Tuteurs** :
  - Nom et prénom du père, de la mère, tuteur légal éventuel, profession, téléphone, email et adresse complète.
- **Étape 4 - Paiement & Validation** :
  - Montant des frais d'inscription (25 000 FCFA), choix du mode de paiement (*Orange Money, MTN MoMo, Wave, Virement bancaire, Espèces au guichet*), affichage dynamique des instructions de règlement, saisie de la référence de transaction et téléversement du reçu.
  - Récapitulatif dynamique avant soumission, déclaration sur l'honneur et consentement RGPD.
- **Génération instantanée d'un Numéro de Dossier Unique** (ex : `LYC-2026-XXXX`).
- **Modale de Confirmation & Téléchargement PDF** : Téléchargement direct du Récépissé Officiel d'Inscription / Attestation Provisoire au format PDF généré dynamiquement.

### 4. 🔍 Page « Suivi de Dossier »
- Recherche par numéro de dossier unique (ex : `LYC-2026-1042`).
- **Boutons de test en 1-clic** pour tester directement les 4 statuts :
  - 🟢 **Validé (Admis)** : Téléchargement de l'attestation d'admission officielle en PDF.
  - 🟡 **En attente** : Dossier réceptionné, examen en cours.
  - 🟠 **Incomplet** : Mention précise de la pièce manquante + **formulaire interactif de téléversement immédiat du document manquant**.
  - 🔴 **Rejeté** : Motif clair et explicite fourni par la commission pédagogique.
- Timeline graphique de progression (Dépôt -> Examen -> Décision finale).
- Récapitulatif complet de la candidature et checklist des pièces jointes.

### 5. 📬 Page « Contact »
- Coordonnées officielles complètes (adresse, téléphone, WhatsApp, email, horaires d'ouverture).
- Carte interactive **OpenStreetMap / Leaflet** avec marqueur personnalisé du campus.
- Formulaire de contact fonctionnel avec choix de la catégorie de demande et accusé de réception.
- Foire Aux Questions (FAQ) interactive en accordéon.

### 6. 🛡️ Tableau de Bord Administrateur (Admin Dashboard)
- **Authentification sécurisée** : Login par email et mot de passe chiffré (bcrypt + JWT / Cookie).
- **Bouton de Connexion Rapide Démo** pour les évaluateurs.
- **Indicateurs clés (KPIs)** : Nombre total de dossiers, validés, en attente, incomplets, rejetés, total des frais perçus.
- **Statistiques & Graphiques Interactifs (Chart.js)** :
  - Répartition des candidats par filière (Doughnut chart).
  - Effectifs par classe (Bar chart).
- **Gestion Complète des Dossiers** :
  - Recherche en direct (nom, numéro, email).
  - Filtres combinés : par classe, filière, statut, ordre de tri.
  - Modale d'examen détaillé avec visualiseur de documents (bulletins, acte de naissance, certificats, reçus).
  - **Modification du statut** (*Validé, En attente, Incomplet, Rejeté*) avec note administrative personnalisée.
  - **Envoi automatique de notification par email** à chaque changement de statut.
- **Exports Professionnels** :
  - Export complet en fichier **Excel (.xlsx)** avec l'ensemble des données filtrées.
  - Génération de l'attestation officielle d'admission en **PDF haute résolution**.
- **Gestionnaire d'Annonces** : Publication et suppression d'actualités affichées sur le site.
- **Journal des Notifications** : Historique complet des emails et SMS automatiques envoyés.
- **Configuration** : Édition des paramètres de l'école (frais, dates limites, coordonnées).

---

## 🚀 Instructions d'Installation et de Démarrage

### Prérequis
- **Node.js** (version 18 ou supérieure recommandée)
- **npm**

### 1. Installation des dépendances
```bash
npm install
```

### 2. Initialisation des données et fichiers de démonstration
```bash
npm run seed
```
*(Génère automatiquement la base de données SQLite, les documents PDF de démonstration, les visuels SVG et les comptes de test).*

### 3. Lancement du serveur
```bash
npm start
```
Le serveur démarrera sur **http://localhost:3000** (ou sur le port spécifié par la variable d'environnement `PORT`).

---

## 🔑 Identifiants d'Accès Administration (Démo)

| Rôle | Email | Mot de passe |
|---|---|---|
| **Super Administrateur** | `admin@lycee-mandela.edu` | `admin123` |

*(Un bouton **« Connexion Démo Immédiate (1-Clic) »** est également présent sur la page d'administration pour vous connecter instantanément sans taper les identifiants).*

---

## 📂 Dossiers de Test pour le Suivi de Candidature

Vous pouvez tester le module de suivi avec ces numéros pré-enregistrés :
- `LYC-2026-1042` : Dossier **Validé** (Admis en Seconde avec 16.85/20)
- `LYC-2026-1088` : Dossier **En attente** (Première S)
- `LYC-2026-1125` : Dossier **Incomplet** (Permet de tester le dépôt de pièce manquante)
- `LYC-2026-1190` : Dossier **Rejeté** (Moyenne insuffisante)

---

## 🛠️ Architecture Technique

```
├── server.js               # Serveur Express, API REST, Multer Upload, Export Excel & PDF
├── db.js                   # Base de données SQLite3 (WAL mode, tables & seeders)
├── generate-samples.js     # Générateur de PDF & avatars de démonstration
├── generate-images.js      # Générateur d'illustrations SVG du lycée
├── generate-infra-images.js# Générateur d'illustrations SVG des infrastructures
├── uploads/                # Répertoire de stockage sécurisé des pièces téléversées
└── public/                 # Interface Web Frontend
    ├── index.html          # Page principale SPA responsive (Accueil, À Propos, Formulaire, Suivi, Contact, Admin)
    ├── css/
    │   └── custom.css      # Styles modernes, animations, badges de statut, media print
    ├── js/
    │   ├── app.js          # Routeur SPA, notifications Toast, configuration globale
    │   ├── home.js         # Compte à rebours, chargement des actualités, filtres
    │   ├── about.js        # Explorateur interactif des filières et infrastructures
    │   ├── register.js     # Wizard d'inscription en 4 étapes, validation, pré-remplissage
    │   ├── tracking.js     # Suivi de dossier en direct, timeline, upload de document manquant
    │   ├── contact.js      # Formulaire de contact, carte Leaflet OpenStreetMap, FAQ
    │   └── admin.js        # Dashboard admin, Chart.js, filtres, modale de décision, exports
    └── images/             # Logos et visuels SVG
```

---

## 🛡️ Sécurité & Protection des Données (RGPD)
- Chiffrement des mots de passe avec **bcrypt** (salt rounds 10).
- Authentification par jeton sécurisé **JSON Web Token (JWT)**.
- Validation stricte des types de fichiers (PDF, JPG, PNG) et limitation des tailles d'upload.
- Requêtes préparées SQLite protégeant contre toute injection SQL.
