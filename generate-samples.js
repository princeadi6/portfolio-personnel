const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Helper to generate a sample PDF document
function createSamplePdf(filename, title, subtitle, details) {
  const filePath = path.join(uploadsDir, filename);
  const doc = new PDFDocument({ margin: 40 });
  const writeStream = fs.createWriteStream(filePath);
  doc.pipe(writeStream);

  // Header
  doc.rect(40, 40, 520, 70).fill('#0f2b5c');
  doc.fillColor('#ffffff').fontSize(16).text("RÉPUBLIQUE DE CÔTE D'IVOIRE / MINISTÈRE DE L'ÉDUCATION", 50, 55, { align: 'center' });
  doc.fontSize(14).font('Helvetica-Bold').text("LYCÉE D'EXCELLENCE NELSON MANDELA", 50, 75, { align: 'center' });

  doc.moveDown(3);
  doc.fillColor('#0f2b5c').fontSize(16).font('Helvetica-Bold').text(title, 40, 140, { align: 'center' });
  doc.fillColor('#64748b').fontSize(11).font('Helvetica').text(subtitle, 40, 165, { align: 'center' });

  doc.moveTo(40, 190).lineTo(560, 190).strokeColor('#cbd5e1').lineWidth(1).stroke();

  let y = 210;
  doc.fillColor('#1e293b').fontSize(11);
  for (const [key, val] of Object.entries(details)) {
    doc.font('Helvetica-Bold').text(key + ' :', 50, y);
    doc.font('Helvetica').text(val, 200, y);
    y += 24;
  }

  // Stamp simulation
  y += 30;
  doc.rect(340, y, 200, 70).strokeColor('#0f2b5c').lineWidth(2).stroke();
  doc.fillColor('#0f2b5c').fontSize(10).font('Helvetica-Bold').text("VISA & SCEAU OFFICIEL", 350, y + 10, { align: 'center' });
  doc.fontSize(8).font('Helvetica').text("Document certifié conforme pour le dossier d'inscription 2026-2027", 350, y + 30, { align: 'center', width: 180 });

  doc.end();
}

// Generate sample documents
for (let i = 1; i <= 7; i++) {
  createSamplePdf(`sample-bulletin-${i}.pdf`, 'BULLETIN DE NOTES OFFICIEL', `Année Académique Précédente - Dossier N° ${i}`, {
    'Élève': `Candidat N° ${i}`,
    'Moyenne Annuelle': `${(13 + (i * 0.7)).toFixed(2)} / 20`,
    'Rang': `${i}ème / 42 élèves`,
    'Mention': i <= 2 ? 'Très Bien' : (i <= 5 ? 'Bien' : 'Assez Bien'),
    'Appréciation du Conseil': 'Travail rigoureux, comportement exemplaire. Félicitations du conseil de classe.'
  });

  createSamplePdf(`sample-acte-${i}.pdf`, "EXTRAIT D'ACTE DE NAISSANCE", "Registre de l'État Civil", {
    'Numéro d\'acte': `ACTE-2008-${1000 + i * 47}`,
    'Nom & Prénoms': `Élève Candidat ${i}`,
    'Date de Déclaration': '12/04/2008',
    'Officier d\'État Civil': 'Maître Kouadio Roger'
  });

  createSamplePdf(`sample-certificat-${i}.pdf`, "CERTIFICAT DE SCOLARITÉ", "Année Scolaire 2025-2026", {
    'Établissement émetteur': 'Collège / Lycée Partenaire',
    'Matricule National': `MAT-${2020 + i}-9841`,
    'Régime': 'Externe / Demi-pensionnaire',
    'Observation': 'Régulier en classe, a satisfait à toutes les obligations scolaires.'
  });

  createSamplePdf(`sample-recu-${i}.pdf`, "REÇU DE TRANSACTION - FRAIS D'INSCRIPTION", "Service de l'Intendance Scolaire", {
    'Montant payé': '25 000 FCFA',
    'Mode de règlement': i % 2 === 0 ? 'Orange Money' : 'Wave Transfert',
    'Numéro de Transaction': `TRX-2026-990${i}84`,
    'Date': `0${i}/09/2026 10:2${i}`
  });
}

// Generate sample avatar SVGs/PNGs
const sampleAvatars = [
  { name: 'sample-avatar-f1.png', color: '#ec4899', initial: 'M' },
  { name: 'sample-avatar-m1.png', color: '#3b82f6', initial: 'M' },
  { name: 'sample-avatar-f2.png', color: '#8b5cf6', initial: 'F' },
  { name: 'sample-avatar-m2.png', color: '#10b981', initial: 'E' },
  { name: 'sample-avatar-f3.png', color: '#f59e0b', initial: 'Y' },
  { name: 'sample-avatar-m3.png', color: '#06b6d4', initial: 'A' },
  { name: 'sample-avatar-f4.png', color: '#e11d48', initial: 'G' },
  { name: 'default-avatar.png', color: '#64748b', initial: 'E' },
  { name: 'proviseur.png', color: '#0f2b5c', initial: 'DK' }
];

// Let's create an SVG avatar for each and write as SVG/PNG
for (const av of sampleAvatars) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
    <circle cx="100" cy="100" r="95" fill="${av.color}" />
    <text x="100" y="125" font-family="Arial, sans-serif" font-size="70" font-weight="bold" fill="#ffffff" text-anchor="middle">${av.initial}</text>
  </svg>`;
  // Write both as .png and .svg
  fs.writeFileSync(path.join(uploadsDir, av.name), svg);
  fs.writeFileSync(path.join(uploadsDir, av.name.replace('.png', '.svg')), svg);
}

console.log('Sample documents and avatars successfully created in uploads/');
