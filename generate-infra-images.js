const fs = require('fs');
const path = require('path');
const imgDir = path.join(__dirname, 'public', 'images');

const labSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">
  <defs>
    <linearGradient id="labBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0284c7" />
      <stop offset="100%" stop-color="#0f2b5c" />
    </linearGradient>
  </defs>
  <rect width="600" height="400" rx="12" fill="url(#labBg)" />
  <circle cx="300" cy="200" r="140" fill="#ffffff" opacity="0.1" />
  <!-- Microscope & Flask Graphic -->
  <path d="M 180,300 L 260,300 L 240,240 L 200,240 Z" fill="#e2e8f0" />
  <path d="M 220,240 L 220,150 L 280,120 L 290,140 L 240,165 L 240,240 Z" fill="#cbd5e1" />
  <circle cx="285" cy="130" r="15" fill="#f59e0b" />
  
  <!-- Chemistry Flasks -->
  <path d="M 370,160 L 390,160 L 390,200 L 440,300 L 320,300 L 370,200 Z" fill="#ffffff" opacity="0.85" />
  <path d="M 345,260 L 415,260 L 430,295 L 330,295 Z" fill="#06b6d4" />
  <!-- Bubbles -->
  <circle cx="380" cy="230" r="6" fill="#ffffff" />
  <circle cx="395" cy="210" r="4" fill="#ffffff" />
  <circle cx="365" cy="245" r="8" fill="#ffffff" />
  <text x="300" y="360" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#ffffff" text-anchor="middle">Laboratoires de Physique-Chimie & SVT</text>
</svg>`;

const cdiSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">
  <defs>
    <linearGradient id="cdiBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4338ca" />
      <stop offset="100%" stop-color="#1e1b4b" />
    </linearGradient>
  </defs>
  <rect width="600" height="400" rx="12" fill="url(#cdiBg)" />
  <!-- Bookshelves & Books -->
  <rect x="80" y="100" width="440" height="20" fill="#d97706" rx="3" />
  <rect x="80" y="200" width="440" height="20" fill="#d97706" rx="3" />
  <rect x="80" y="300" width="440" height="20" fill="#d97706" rx="3" />
  
  <!-- Row 1 Books -->
  <rect x="100" y="50" width="22" height="50" fill="#ef4444" rx="2" />
  <rect x="125" y="40" width="26" height="60" fill="#3b82f6" rx="2" />
  <rect x="154" y="45" width="20" height="55" fill="#10b981" rx="2" />
  <rect x="177" y="35" width="30" height="65" fill="#f59e0b" rx="2" />
  <rect x="210" y="50" width="24" height="50" fill="#8b5cf6" rx="2" />
  <rect x="350" y="45" width="28" height="55" fill="#06b6d4" rx="2" />
  <rect x="381" y="40" width="22" height="60" fill="#ec4899" rx="2" />
  <rect x="406" y="52" width="26" height="48" fill="#10b981" rx="2" />

  <!-- Row 2 Books -->
  <rect x="100" y="145" width="30" height="55" fill="#3b82f6" rx="2" />
  <rect x="133" y="140" width="24" height="60" fill="#f59e0b" rx="2" />
  <rect x="160" y="150" width="28" height="50" fill="#ef4444" rx="2" />
  <rect x="300" y="140" width="35" height="60" fill="#8b5cf6" rx="2" />
  <rect x="338" y="145" width="25" height="55" fill="#10b981" rx="2" />
  <rect x="366" y="135" width="30" height="65" fill="#06b6d4" rx="2" />

  <!-- Study Table & Lamp -->
  <rect x="220" y="250" width="160" height="15" fill="#cbd5e1" rx="2" />
  <line x1="240" y1="265" x2="240" y2="300" stroke="#94a3b8" stroke-width="6" />
  <line x1="360" y1="265" x2="360" y2="300" stroke="#94a3b8" stroke-width="6" />
  <!-- Open Book on Table -->
  <path d="M 280,248 C 290,243 300,243 300,248 C 300,243 310,243 320,248 L 320,240 C 310,235 300,235 300,240 C 300,235 290,235 280,240 Z" fill="#ffffff" />
  <text x="300" y="360" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#ffffff" text-anchor="middle">CDI &amp; Médiathèque Numérique</text>
</svg>`;

const sportSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">
  <defs>
    <linearGradient id="sportBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#15803d" />
      <stop offset="100%" stop-color="#064e3b" />
    </linearGradient>
  </defs>
  <rect width="600" height="400" rx="12" fill="url(#sportBg)" />
  <!-- Athletic Track lines -->
  <ellipse cx="300" cy="200" rx="240" ry="120" fill="none" stroke="#f97316" stroke-width="18" />
  <ellipse cx="300" cy="200" rx="215" ry="98" fill="none" stroke="#ffffff" stroke-width="4" stroke-dasharray="10,10" />
  <!-- Football pitch -->
  <rect x="160" y="130" width="280" height="140" fill="#16a34a" stroke="#ffffff" stroke-width="3" rx="4" />
  <circle cx="300" cy="200" r="30" fill="none" stroke="#ffffff" stroke-width="3" />
  <line x1="300" y1="130" x2="300" y2="270" stroke="#ffffff" stroke-width="3" />
  <!-- Goals -->
  <rect x="140" y="170" width="20" height="60" fill="none" stroke="#ffffff" stroke-width="3" />
  <rect x="440" y="170" width="20" height="60" fill="none" stroke="#ffffff" stroke-width="3" />
  <text x="300" y="360" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#ffffff" text-anchor="middle">Complexe Sportif &amp; Terrains Omnisports</text>
</svg>`;

const infoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">
  <defs>
    <linearGradient id="infoBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0284c7" />
      <stop offset="100%" stop-color="#312e81" />
    </linearGradient>
  </defs>
  <rect width="600" height="400" rx="12" fill="url(#infoBg)" />
  <!-- Computers -->
  <rect x="80" y="140" width="110" height="70" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="3" />
  <rect x="90" y="150" width="90" height="50" fill="#1e293b" />
  <polygon points="120,210 150,210 155,230 115,230" fill="#64748b" />
  <rect x="100" y="230" width="70" height="6" rx="2" fill="#475569" />

  <rect x="245" y="120" width="130" height="85" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="4" />
  <rect x="255" y="130" width="110" height="65" fill="#0284c7" opacity="0.3" />
  <text x="310" y="168" font-family="monospace" font-size="14" fill="#38bdf8" text-anchor="middle">&lt;CODE /&gt;</text>
  <polygon points="290,205 330,205 335,235 285,235" fill="#64748b" />
  <rect x="270" y="235" width="80" height="8" rx="2" fill="#475569" />

  <rect x="430" y="140" width="110" height="70" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="3" />
  <rect x="440" y="150" width="90" height="50" fill="#1e293b" />
  <polygon points="470,210 500,210 505,230 465,230" fill="#64748b" />
  <rect x="450" y="230" width="70" height="6" rx="2" fill="#475569" />
  
  <text x="300" y="360" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#ffffff" text-anchor="middle">Laboratoire Multimédia &amp; Fibre Optique</text>
</svg>`;

const internatSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">
  <defs>
    <linearGradient id="cantineBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#b45309" />
      <stop offset="100%" stop-color="#78350f" />
    </linearGradient>
  </defs>
  <rect width="600" height="400" rx="12" fill="url(#cantineBg)" />
  <rect x="120" y="140" width="360" height="150" rx="10" fill="#ffffff" opacity="0.1" />
  <!-- Cutlery / Bed icon simulation -->
  <circle cx="230" cy="200" r="45" fill="#fbbf24" opacity="0.9" />
  <text x="230" y="210" font-family="Arial, sans-serif" font-size="32" text-anchor="middle">🍽️</text>
  
  <circle cx="370" cy="200" r="45" fill="#60a5fa" opacity="0.9" />
  <text x="370" y="210" font-family="Arial, sans-serif" font-size="32" text-anchor="middle">🛏️</text>
  <text x="300" y="360" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#ffffff" text-anchor="middle">Internat Sécurisé &amp; Restaurant Scolaire</text>
</svg>`;

fs.writeFileSync(path.join(imgDir, 'infra-lab.svg'), labSvg);
fs.writeFileSync(path.join(imgDir, 'infra-cdi.svg'), cdiSvg);
fs.writeFileSync(path.join(imgDir, 'infra-sport.svg'), sportSvg);
fs.writeFileSync(path.join(imgDir, 'infra-info.svg'), infoSvg);
fs.writeFileSync(path.join(imgDir, 'infra-internat.svg'), internatSvg);

console.log('Infrastructure SVGs created successfully!');
