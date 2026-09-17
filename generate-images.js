const fs = require('fs');
const path = require('path');

const imgDir = path.join(__dirname, 'public', 'images');
if (!fs.existsSync(imgDir)) {
  fs.mkdirSync(imgDir, { recursive: true });
}

// 1. Lycée Crest Logo SVG
const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
  <defs>
    <linearGradient id="crestGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f2b5c" />
      <stop offset="100%" stop-color="#1e3a8a" />
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbbf24" />
      <stop offset="100%" stop-color="#d97706" />
    </linearGradient>
  </defs>
  <!-- Shield Outline -->
  <path d="M 150,20 C 230,20 270,40 270,110 C 270,200 150,280 150,280 C 150,280 30,200 30,110 C 30,40 70,20 150,20 Z" fill="url(#crestGrad)" stroke="url(#goldGrad)" stroke-width="8" />
  <!-- Inner Shield -->
  <path d="M 150,35 C 220,35 255,52 255,112 C 255,190 150,260 150,260 C 150,260 45,190 45,112 C 45,52 80,35 150,35 Z" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="4,4" />
  
  <!-- Open Book Symbol (Knowledge) -->
  <path d="M 150,140 C 130,125 90,125 70,135 L 70,195 C 90,185 130,185 150,200 C 170,185 210,185 230,195 L 230,135 C 210,125 170,125 150,140 Z" fill="#ffffff" />
  <line x1="150" y1="140" x2="150" y2="200" stroke="#0f2b5c" stroke-width="3" />
  
  <!-- Torch of Wisdom -->
  <path d="M 140,80 L 160,80 L 155,115 L 145,115 Z" fill="url(#goldGrad)" />
  <!-- Flame -->
  <path d="M 150,50 C 160,62 165,72 155,80 C 145,72 140,62 150,50 Z" fill="#ef4444" />
  <path d="M 150,55 C 155,64 158,72 152,78 C 147,72 145,64 150,55 Z" fill="#fbbf24" />
  
  <!-- Laurel Leaves -->
  <circle cx="105" cy="95" r="7" fill="url(#goldGrad)" />
  <circle cx="95" cy="115" r="6" fill="url(#goldGrad)" />
  <circle cx="195" cy="95" r="7" fill="url(#goldGrad)" />
  <circle cx="205" cy="115" r="6" fill="url(#goldGrad)" />

  <!-- Stars -->
  <polygon points="150,215 153,222 160,223 155,228 156,235 150,231 144,235 145,228 140,223 147,222" fill="url(#goldGrad)" />
  <polygon points="120,218 122,223 128,224 123,228 124,234 120,231 116,234 117,228 112,224 118,223" fill="url(#goldGrad)" />
  <polygon points="180,218 182,223 188,224 183,228 184,234 180,231 176,234 177,228 172,224 178,223" fill="url(#goldGrad)" />
</svg>`;

// 2. Provost Portrait Illustration SVG
const proviseurSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f2b5c" />
      <stop offset="100%" stop-color="#1e3a8a" />
    </linearGradient>
  </defs>
  <rect width="400" height="400" rx="20" fill="url(#bgGrad)" />
  <circle cx="200" cy="140" r="70" fill="#f87171" />
  <!-- Head & Face -->
  <circle cx="200" cy="140" r="55" fill="#8d5b4c" />
  <path d="M 150,110 Q 200,80 250,110 Q 200,95 150,110" fill="#1e293b" />
  <!-- Glasses -->
  <rect x="165" y="130" width="28" height="18" rx="4" fill="none" stroke="#fbbf24" stroke-width="3" />
  <rect x="207" y="130" width="28" height="18" rx="4" fill="none" stroke="#fbbf24" stroke-width="3" />
  <line x1="193" y1="138" x2="207" y2="138" stroke="#fbbf24" stroke-width="3" />
  <!-- Eyes -->
  <circle cx="179" cy="139" r="3" fill="#1e293b" />
  <circle cx="221" cy="139" r="3" fill="#1e293b" />
  <!-- Smile -->
  <path d="M 185,165 Q 200,175 215,165" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" />
  <!-- Suit / Coat -->
  <path d="M 100,320 L 140,220 L 200,260 L 260,220 L 300,320 Z" fill="#091428" />
  <path d="M 180,220 L 200,260 L 220,220 Z" fill="#ffffff" />
  <!-- Tie -->
  <path d="M 195,240 L 205,240 L 208,310 L 200,320 L 192,310 Z" fill="#f59e0b" />
  <!-- Badge / Pin -->
  <circle cx="145" cy="270" r="6" fill="#fbbf24" />
</svg>`;

// 3. Campus Hero Illustration SVG
const campusHeroSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <defs>
    <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0f2b5c" />
      <stop offset="60%" stop-color="#1e3a8a" />
      <stop offset="100%" stop-color="#3b82f6" />
    </linearGradient>
    <linearGradient id="bldgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f8fafc" />
      <stop offset="100%" stop-color="#e2e8f0" />
    </linearGradient>
  </defs>
  <!-- Sky -->
  <rect width="800" height="500" fill="url(#skyGrad)" />
  <!-- Sun/Glow -->
  <circle cx="700" cy="90" r="60" fill="#fef08a" opacity="0.3" />
  <circle cx="700" cy="90" r="40" fill="#fef08a" opacity="0.6" />
  <!-- Distant Trees & Hills -->
  <path d="M 0,380 Q 200,350 400,370 Q 600,350 800,380 L 800,500 L 0,500 Z" fill="#047857" opacity="0.4" />
  <path d="M 0,400 Q 250,380 500,410 Q 650,390 800,420 L 800,500 L 0,500 Z" fill="#059669" />

  <!-- Modern Main Academic Building -->
  <rect x="180" y="200" width="440" height="220" rx="8" fill="url(#bldgGrad)" stroke="#0f2b5c" stroke-width="2" />
  <!-- Modern Glass Columns & Windows -->
  <rect x="200" y="220" width="60" height="40" rx="4" fill="#38bdf8" opacity="0.8" />
  <rect x="280" y="220" width="60" height="40" rx="4" fill="#38bdf8" opacity="0.8" />
  <rect x="360" y="220" width="80" height="40" rx="4" fill="#38bdf8" opacity="0.8" />
  <rect x="460" y="220" width="60" height="40" rx="4" fill="#38bdf8" opacity="0.8" />
  <rect x="540" y="220" width="60" height="40" rx="4" fill="#38bdf8" opacity="0.8" />

  <rect x="200" y="280" width="60" height="40" rx="4" fill="#38bdf8" opacity="0.8" />
  <rect x="280" y="280" width="60" height="40" rx="4" fill="#38bdf8" opacity="0.8" />
  <rect x="360" y="280" width="80" height="40" rx="4" fill="#38bdf8" opacity="0.8" />
  <rect x="460" y="280" width="60" height="40" rx="4" fill="#38bdf8" opacity="0.8" />
  <rect x="540" y="280" width="60" height="40" rx="4" fill="#38bdf8" opacity="0.8" />

  <!-- Entrance Portico & Pillars -->
  <rect x="350" y="340" width="100" height="80" fill="#0f2b5c" rx="4" />
  <rect x="370" y="360" width="60" height="60" fill="#f8fafc" />
  <polygon points="330,200 400,150 470,200" fill="#0f2b5c" />
  <!-- School Name Plaque -->
  <rect x="300" y="175" width="200" height="20" rx="3" fill="#fbbf24" />
  <text x="400" y="189" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#0f2b5c" text-anchor="middle">LYCÉE D'EXCELLENCE MANDELA</text>

  <!-- Flagpole -->
  <line x1="120" y1="180" x2="120" y2="420" stroke="#94a3b8" stroke-width="4" />
  <rect x="120" y="180" width="50" height="30" fill="#f97316" />
  <rect x="120" y="190" width="50" height="10" fill="#ffffff" />
  <rect x="120" y="200" width="50" height="10" fill="#16a34a" />

  <!-- Courtyard & Path -->
  <polygon points="350,420 450,420 550,500 250,500" fill="#e2e8f0" />
  <!-- Trees -->
  <circle cx="100" cy="380" r="35" fill="#15803d" />
  <circle cx="140" cy="390" r="28" fill="#16a34a" />
  <circle cx="680" cy="380" r="40" fill="#15803d" />
  <circle cx="730" cy="395" r="30" fill="#16a34a" />
</svg>`;

// Write all SVGs to public/images
fs.writeFileSync(path.join(imgDir, 'logo.svg'), logoSvg);
fs.writeFileSync(path.join(imgDir, 'proviseur.svg'), proviseurSvg);
fs.writeFileSync(path.join(imgDir, 'campus-hero.svg'), campusHeroSvg);

console.log('Images and SVGs created successfully in public/images/');
