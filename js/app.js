/* =========================================================
   Filo Rosso — logica dell'app
   Tutto gira nel browser. Nessun account, nessuna richiesta di rete.
   ========================================================= */
(() => {
  'use strict';

  const PROJECTS = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];
  const STORAGE_KEY = 'filorosso.progress.v1';
  const CATEGORIES = ['Tutti', 'Display', 'AI', 'Casa', 'Robotica', 'Luce', 'Musica'];
  const TOTAL_STEPS = PROJECTS.reduce((n, p) => n + p.steps.length, 0);
  const RING_C = 2 * Math.PI * 33;
  const INK = '#1B1915';
  const PAPER = '#FFFBF1';
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const state = {
    query: '',
    category: 'Tutti',
    difficulty: 'Tutti',
    progress: {},
    currentId: null,
    resetArmed: false
  };

  let timelineObserver = null;
  let toastTimer = null;
  let resetTimer = null;
  let lastFocusBeforeModal = null;
  let storageWarned = false;
  let modalOpen = false;
  let printDetailsState = [];

  const els = {};

  /* ---------------------------------------------------------
     Utility
     --------------------------------------------------------- */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function icon(name, cls = 'icon') {
    return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;
  }

  function euro(n) {
    const value = Number(n) || 0;
    const opts = {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
      maximumFractionDigits: 2
    };
    return new Intl.NumberFormat('it-IT', opts).format(value);
  }

  function fold(text) {
    return String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function uniqueInts(list, max) {
    if (!Array.isArray(list)) return [];
    return Array.from(new Set(list.map(Number).filter(n => Number.isInteger(n) && n >= 0 && n < max))).sort((a, b) => a - b);
  }

  function getProject(id) {
    return PROJECTS.find(p => p.id === id) || null;
  }

  function partTotal(p) {
    return p.parts.reduce((sum, part) => sum + part.price * part.qty, 0);
  }

  function levelColor(level) {
    if (level === 'Principiante') return '#C9F27B';
    if (level === 'Intermedio') return '#FFD45C';
    return '#FF8A65';
  }

  function prefersReduced() {
    return reduceMotion || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function scrollBehavior() {
    return prefersReduced() ? 'auto' : 'smooth';
  }

  function scrollToTopInstant() {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previous;
  }

  function scrollToId(id) {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  }

  /* ---------------------------------------------------------
     Illustrazioni SVG
     --------------------------------------------------------- */
  const ILLUS = {
    ipod() {
      return `
        <g transform="rotate(-6 200 120)">
          <rect x="136" y="20" width="136" height="208" rx="23" fill="${INK}" opacity=".2"/>
          <rect x="128" y="13" width="136" height="208" rx="23" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>
          <rect x="142" y="27" width="108" height="86" rx="9" fill="#E8E2D4" stroke="${INK}" stroke-width="3.5"/>
          <text x="150" y="42" font-family="'JetBrains Mono', monospace" font-size="6.6" font-weight="700" fill="${INK}">IN RIPRODUZIONE</text>
          <rect x="150" y="49" width="30" height="30" rx="4" fill="#FF5A36" stroke="${INK}" stroke-width="2.5"/>
          <path d="M160 68V59l9-2v9" fill="none" stroke="${PAPER}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="158.5" cy="68.5" r="2.4" fill="${PAPER}"/><circle cx="167.5" cy="66.5" r="2.4" fill="${PAPER}"/>
          <rect x="187" y="51" width="50" height="5.5" rx="2.7" fill="${INK}"/>
          <rect x="187" y="62" width="34" height="4.5" rx="2.2" fill="${INK}" opacity=".4"/>
          <rect x="187" y="72" width="20" height="7" rx="3.5" fill="#C9F27B" stroke="${INK}" stroke-width="2"/>
          <rect x="150" y="88" width="92" height="5.5" rx="2.7" fill="${INK}" opacity=".2"/>
          <rect x="150" y="88" width="38" height="5.5" rx="2.7" fill="#FF5A36" stroke="${INK}" stroke-width="2"/>
          <text x="150" y="106" font-family="'JetBrains Mono', monospace" font-size="6.5" font-weight="700" fill="${INK}">1:12</text>
          <text x="242" y="106" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="6.5" font-weight="700" fill="${INK}">3:18</text>
          <circle cx="196" cy="170" r="37" fill="#F1EBDE" stroke="${INK}" stroke-width="3.5"/>
          <circle cx="196" cy="170" r="14" fill="#FF5A36" stroke="${INK}" stroke-width="3"/>
          <path d="M192 163l11 7-11 7z" fill="${PAPER}"/>
          <text x="196" y="144" text-anchor="middle" font-family="'DM Sans', sans-serif" font-size="7" font-weight="700" fill="${INK}">MENU</text>
          <path d="M178 196l-5 4 5 4M167 200h10M214 196l5 4-5 4M225 200h-10" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <path d="M82 56l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#FF5A36" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="330" cy="202" r="9" fill="#C9F27B" stroke="${INK}" stroke-width="3"/>
      `;
    },

    ai() {
      return `
        <g transform="rotate(-3 200 124)">
          <rect x="112" y="64" width="184" height="126" rx="14" fill="${INK}" opacity=".18"/>
          <rect x="104" y="56" width="184" height="126" rx="14" fill="#3B5BFF" stroke="${INK}" stroke-width="4"/>
          <g fill="#FFD45C" stroke="${INK}" stroke-width="2">
            ${[118, 138, 158, 178, 198, 218, 238, 258].map(x => `<rect x="${x}" y="46" width="10" height="14" rx="2.5"/>`).join('')}
            ${[118, 138, 158, 178, 198, 218, 238, 258].map(x => `<rect x="${x}" y="176" width="10" height="14" rx="2.5"/>`).join('')}
          </g>
          <rect x="144" y="84" width="80" height="66" rx="9" fill="${INK}"/>
          <text x="184" y="111" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" fill="${PAPER}">ESP32</text>
          <text x="184" y="131" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" fill="#FFD45C">S3 · AI</text>
          <circle cx="262" cy="84" r="5.5" fill="#C9F27B" stroke="${INK}" stroke-width="2.5"/>
          <path d="M250 140h22M250 150h14M250 160h18" stroke="${PAPER}" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>
        </g>
        <g transform="rotate(4 318 54)">
          <path d="M286 78l-8 22 26-10" fill="${PAPER}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <rect x="266" y="22" width="100" height="58" rx="20" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>
          <text x="316" y="59" text-anchor="middle" font-family="'Space Grotesk', sans-serif" font-size="25" font-weight="700" fill="${INK}">Ciao!</text>
        </g>
        <g>
          <circle cx="56" cy="186" r="31" fill="${INK}" opacity=".18"/>
          <circle cx="50" cy="180" r="31" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>
          <circle cx="50" cy="180" r="19" fill="#2B2A28"/>
          <g fill="#FFD45C"><circle cx="44" cy="175" r="1.6"/><circle cx="52" cy="172" r="1.6"/><circle cx="57" cy="178" r="1.6"/><circle cx="47" cy="182" r="1.6"/><circle cx="55" cy="186" r="1.6"/></g>
          <text x="50" y="223" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="8" font-weight="700" fill="${INK}">MIC</text>
        </g>
        <g stroke-linecap="round" stroke-width="6">
          <path d="M322 150v18" stroke="${INK}"/>
          <path d="M334 140v38" stroke="#3B5BFF"/>
          <path d="M346 128v62" stroke="${INK}"/>
          <path d="M358 138v42" stroke="#3B5BFF"/>
          <path d="M370 148v22" stroke="${INK}"/>
        </g>
        <path d="M78 42l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#FFD45C" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      `;
    },

    weather() {
      return `
        <g transform="rotate(-4 96 140)">
          <rect x="52" y="76" width="100" height="124" rx="14" fill="${INK}" opacity=".18"/>
          <rect x="46" y="70" width="100" height="124" rx="14" fill="#27313B" stroke="${INK}" stroke-width="4"/>
          <g fill="#FFD45C" stroke="${INK}" stroke-width="2">
            ${[58, 76, 94, 112, 130].map(x => `<rect x="${x}" y="61" width="9" height="12" rx="2"/>`).join('')}
            ${[58, 76, 94, 112, 130].map(x => `<rect x="${x}" y="191" width="9" height="12" rx="2"/>`).join('')}
          </g>
          <rect x="64" y="96" width="64" height="50" rx="7" fill="${INK}"/>
          <text x="96" y="118" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" fill="${PAPER}">ESP32</text>
          <text x="96" y="133" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="8" font-weight="700" fill="#8FD7F2">Wi-Fi</text>
          <circle cx="124" cy="170" r="4" fill="#C9F27B" stroke="${INK}" stroke-width="2"/>
        </g>
        <g fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round">
          <path d="M146 52a22 22 0 0 1 22-14"/>
          <path d="M140 38a38 38 0 0 1 40-24"/>
        </g>
        <g transform="rotate(2 270 120)">
          <rect x="180" y="38" width="182" height="168" rx="21" fill="${INK}" opacity=".2"/>
          <rect x="172" y="30" width="182" height="168" rx="21" fill="${INK}"/>
          <rect x="183" y="41" width="160" height="146" rx="13" fill="#10242C"/>
          <text x="197" y="60" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="700" letter-spacing="1.2" fill="#8FD7F2">STAZIONE 01</text>
          <circle cx="314" cy="64" r="12" fill="#FFD45C"/>
          <g stroke="#FFD45C" stroke-width="3" stroke-linecap="round"><path d="M314 44v-4M314 84v4M296 64h-4M336 64h4"/></g>
          <path d="M292 88a22 22 0 0 1 40 0 16 16 0 0 1 4 31h-52a15 15 0 0 1 8-31z" fill="${PAPER}" stroke="${INK}" stroke-width="3"/>
          <text x="197" y="106" font-family="'Space Grotesk', sans-serif" font-size="31" font-weight="700" fill="${PAPER}">21.4°C</text>
          <text x="197" y="129" font-family="'JetBrains Mono', monospace" font-size="9" font-weight="600" fill="#8FD7F2">Umidità 54%</text>
          <text x="197" y="144" font-family="'JetBrains Mono', monospace" font-size="9" font-weight="600" fill="#8FD7F2">Pressione 1013 hPa</text>
          <rect x="197" y="158" width="132" height="7" rx="3.5" fill="#274751"/>
          <rect x="197" y="158" width="86" height="7" rx="3.5" fill="#0B9AD6"/>
          <circle cx="321" cy="173" r="5" fill="#C9F27B"/>
        </g>
        <path d="M62 28l4 9 9 3-9 4-4 9-4-9-9-4 9-3z" fill="#FFD45C" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      `;
    },

    robot() {
      return `
        <g transform="rotate(-2 200 126)">
          <g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".32">
            <path d="M44 188h42"/><path d="M30 206h52"/><path d="M54 224h30"/>
          </g>
          <path d="M200 40V22" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
          <circle cx="200" cy="17" r="7" fill="#E5484D" stroke="${INK}" stroke-width="3.5"/>
          <circle cx="148" cy="196" r="31" fill="${INK}"/>
          <circle cx="148" cy="196" r="13" fill="#FFD45C" stroke="${PAPER}" stroke-width="3"/>
          <circle cx="252" cy="196" r="31" fill="${INK}"/>
          <circle cx="252" cy="196" r="13" fill="#FFD45C" stroke="${PAPER}" stroke-width="3"/>
          <rect x="186" y="94" width="28" height="24" rx="5" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>
          <rect x="126" y="116" width="148" height="82" rx="24" fill="#F2A100" stroke="${INK}" stroke-width="4"/>
          <rect x="174" y="134" width="52" height="32" rx="9" fill="${PAPER}" stroke="${INK}" stroke-width="3.5"/>
          <circle cx="188" cy="150" r="4.5" fill="${INK}"/><circle cx="212" cy="150" r="4.5" fill="${INK}"/>
          <rect x="146" y="172" width="108" height="10" rx="5" fill="${INK}" opacity=".28"/>
          <rect x="142" y="38" width="116" height="64" rx="21" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>
          <circle cx="176" cy="67" r="14" fill="#DDE3E7" stroke="${INK}" stroke-width="3.5"/>
          <circle cx="176" cy="67" r="8" fill="${INK}"/>
          <circle cx="225" cy="67" r="14" fill="#DDE3E7" stroke="${INK}" stroke-width="3.5"/>
          <circle cx="225" cy="67" r="8" fill="${INK}"/>
          <path d="M186 88c9 6 20 6 29 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
        </g>
        <path d="M318 42l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill="#FFD45C" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="338" cy="188" r="10" fill="#E5484D" stroke="${INK}" stroke-width="3.5"/>
      `;
    },

    rfid() {
      return `
        <g transform="rotate(-3 96 124)">
          <rect x="46" y="70" width="104" height="120" rx="14" fill="${INK}" opacity=".18"/>
          <rect x="40" y="64" width="104" height="120" rx="14" fill="#27313B" stroke="${INK}" stroke-width="4"/>
          <g fill="#FFD45C" stroke="${INK}" stroke-width="2">
            ${[54, 74, 94, 114, 134].map(x => `<rect x="${x}" y="55" width="9" height="12" rx="2"/>`).join('')}
            ${[54, 74, 94, 114, 134].map(x => `<rect x="${x}" y="181" width="9" height="12" rx="2"/>`).join('')}
          </g>
          <rect x="60" y="88" width="64" height="56" rx="8" fill="${INK}"/>
          <text x="92" y="112" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="${PAPER}">ESP32</text>
          <text x="92" y="128" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="8" font-weight="700" fill="#C9F27B">3V3</text>
          <circle cx="126" cy="162" r="4.5" fill="#FF5A36" stroke="${INK}" stroke-width="2"/>
        </g>
        <g transform="rotate(4 226 166)">
          <rect x="164" y="134" width="126" height="76" rx="10" fill="#2E4FE8" stroke="${INK}" stroke-width="4"/>
          <circle cx="176" cy="146" r="3.5" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="278" cy="146" r="3.5" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>
          <rect x="198" y="154" width="56" height="34" rx="6" fill="${INK}"/>
          <text x="226" y="175" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" fill="${PAPER}">RC522</text>
          <path d="M174 188c14-10 28-10 42 0M190 198h72M276 176c-12 4-22 10-30 20" fill="none" stroke="${PAPER}" stroke-width="3" stroke-linecap="round" opacity=".65"/>
        </g>
        <g transform="rotate(8 322 74)">
          <rect x="274" y="38" width="98" height="68" rx="11" fill="${INK}" opacity=".2"/>
          <rect x="268" y="32" width="98" height="68" rx="11" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>
          <rect x="268" y="48" width="98" height="12" fill="#4D9E3F" stroke="${INK}" stroke-width="3"/>
          <rect x="282" y="72" width="22" height="16" rx="3" fill="#FFD45C" stroke="${INK}" stroke-width="2.5"/>
          <text x="320" y="88" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="${INK}">RFID</text>
          <g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round">
            <path d="M342 67a9 9 0 0 1 0 13"/><path d="M348 62a17 17 0 0 1 0 23"/><path d="M354 57a25 25 0 0 1 0 33"/>
          </g>
        </g>
        <g>
          <circle cx="334" cy="186" r="30" fill="#C9F27B" stroke="${INK}" stroke-width="4"/>
          <rect x="320" y="184" width="28" height="22" rx="5" fill="${PAPER}" stroke="${INK}" stroke-width="3.5"/>
          <path d="M325 184v-6a9 9 0 0 1 18 0v6" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
          <circle cx="334" cy="193" r="3.2" fill="${INK}"/><path d="M334 195v6" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
        </g>
        <path d="M74 34l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#FFD45C" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      `;
    },

    clock() {
      const cols = [
        { x: 140, n: 2, on: [1], color: '#FF8A65', vals: [2, 1] },
        { x: 178, n: 4, on: [3], color: '#FF8A65', vals: [8, 4, 2, 1] },
        { x: 232, n: 3, on: [0], color: '#FFD45C', vals: [4, 2, 1] },
        { x: 270, n: 4, on: [1, 2, 3], color: '#FFD45C', vals: [8, 4, 2, 1] }
      ];
      let leds = '';
      cols.forEach(col => {
        for (let row = 0; row < col.n; row++) {
          const cy = 146 - (col.n - 1 - row) * 25;
          const lit = col.on.includes(row);
          leds += `<circle cx="${col.x}" cy="${cy}" r="9.5" fill="${lit ? col.color : '#2B2822'}" stroke="${lit ? INK : PAPER}" stroke-opacity="${lit ? 1 : 0.24}" stroke-width="3"/>`;
          if (lit) leds += `<circle cx="${col.x - 3}" cy="${cy - 3}" r="2.4" fill="${PAPER}" opacity=".55"/>`;
        }
      });
      return `
        <ellipse cx="200" cy="219" rx="126" ry="9" fill="${INK}" opacity=".12"/>
        <g transform="rotate(-2 200 120)">
          <rect x="84" y="26" width="244" height="188" rx="25" fill="${INK}" opacity=".24"/>
          <rect x="76" y="18" width="244" height="188" rx="25" fill="${INK}" stroke="${INK}" stroke-width="4"/>
          <rect x="88" y="30" width="220" height="164" rx="17" fill="none" stroke="${PAPER}" stroke-opacity=".14" stroke-width="2"/>
          <text x="159" y="49" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="8" font-weight="700" letter-spacing="1.6" fill="${PAPER}" opacity=".55">ORE</text>
          <text x="251" y="49" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="8" font-weight="700" letter-spacing="1.6" fill="${PAPER}" opacity=".55">MINUTI</text>
          <path d="M206 44v134" stroke="${PAPER}" stroke-opacity=".14" stroke-width="2" stroke-dasharray="3 5"/>
          ${leds}
          <line x1="108" y1="160" x2="288" y2="160" stroke="${PAPER}" stroke-opacity=".16" stroke-width="2"/>
          <text x="200" y="187" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="16" font-weight="700" letter-spacing="2.5" fill="${PAPER}">21:47</text>
        </g>
        <path d="M46 48l5 11 11 5-11 5-5 11-5-11-11-5 11-5z" fill="#B59CFF" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="342" cy="194" r="10" fill="#FFD45C" stroke="${INK}" stroke-width="3.5"/>
      `;
    },

    lamp(p) {
      return `
        <defs>
          <radialGradient id="glow-${p.id}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFD45C" stop-opacity=".9"/>
            <stop offset="55%" stop-color="#E63B8F" stop-opacity=".35"/>
            <stop offset="100%" stop-color="#E63B8F" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="200" cy="128" r="142" fill="url(#glow-${p.id})"/>
        <circle cx="332" cy="62" r="12" fill="#FFD45C" stroke="${INK}" stroke-width="3.5"/>
        <circle cx="358" cy="116" r="8" fill="#7BD3C8" stroke="${INK}" stroke-width="3"/>
        <circle cx="66" cy="112" r="9" fill="#B59CFF" stroke="${INK}" stroke-width="3"/>
        <path d="M44 56l5 11 11 5-11 5-5 11-5-11-11-5 11-5z" fill="#FFD45C" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
        <g transform="rotate(-4 200 128)">
          <ellipse cx="200" cy="224" rx="86" ry="9" fill="${INK}" opacity=".14"/>
          <rect x="146" y="194" width="108" height="20" rx="10" fill="${INK}"/>
          <circle cx="200" cy="204" r="4.5" fill="#E63B8F"/>
          <rect x="189" y="138" width="22" height="60" rx="10" fill="${INK}"/>
          <path d="M112 142c0-58 38-100 88-100s88 42 88 100z" fill="${PAPER}" stroke="${INK}" stroke-width="5"/>
          <path d="M112 142h176" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
          <g>
            <circle cx="134" cy="134" r="8" fill="#FFD45C" stroke="${INK}" stroke-width="3"/>
            <circle cx="156" cy="134" r="8" fill="#FF8A65" stroke="${INK}" stroke-width="3"/>
            <circle cx="178" cy="134" r="8" fill="#E63B8F" stroke="${INK}" stroke-width="3"/>
            <circle cx="200" cy="134" r="8" fill="#B59CFF" stroke="${INK}" stroke-width="3"/>
            <circle cx="222" cy="134" r="8" fill="#5BB8FF" stroke="${INK}" stroke-width="3"/>
            <circle cx="244" cy="134" r="8" fill="#7BD3C8" stroke="${INK}" stroke-width="3"/>
            <circle cx="266" cy="134" r="8" fill="#C9F27B" stroke="${INK}" stroke-width="3"/>
          </g>
          <path d="M200 70c16 0 30 10 36 26" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".25"/>
        </g>
        <g fill="none" stroke="#E63B8F" stroke-width="4" stroke-linecap="round">
          <path d="M292 170c8-8 20-8 28 0"/><path d="M282 160c14-14 34-14 48 0"/>
        </g>
      `;
    },

    plant() {
      return `
        <ellipse cx="250" cy="224" rx="92" ry="9" fill="${INK}" opacity=".12"/>
        <path d="M140 122c20 22 28 2 38 20" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
        <g>
          <rect x="38" y="54" width="104" height="84" rx="16" fill="${INK}" opacity=".2"/>
          <rect x="32" y="48" width="104" height="84" rx="16" fill="${INK}"/>
          <rect x="42" y="58" width="84" height="64" rx="10" fill="#10242C"/>
          <text x="52" y="72" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="700" letter-spacing="1" fill="#8FD7F2">UMIDITÀ</text>
          <text x="52" y="99" font-family="'Space Grotesk', sans-serif" font-size="26" font-weight="700" fill="#5FE0CD">68%</text>
          <rect x="52" y="108" width="64" height="6" rx="3" fill="#274751"/>
          <rect x="52" y="108" width="44" height="6" rx="3" fill="#0E9F8A"/>
        </g>
        <g>
          <rect x="168" y="110" width="24" height="46" rx="5" fill="#2E4FE8" stroke="${INK}" stroke-width="3.5"/>
          <path d="M174 154v22M186 154v22" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
          <circle cx="180" cy="122" r="3.5" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>
          <text x="180" y="142" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="7" font-weight="700" fill="${PAPER}">SOIL</text>
        </g>
        <path d="M256 144V96" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        <path d="M256 104c-34 0-60-20-68-52 34-2 62 16 68 52z" fill="#4CAF50" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M200 62c22 8 40 22 50 40" fill="none" stroke="#C9F27B" stroke-width="3" stroke-linecap="round"/>
        <path d="M256 112c4-38 30-58 64-58-2 36-26 58-64 58z" fill="#2E9E6B" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M270 104c14-22 30-36 44-44" fill="none" stroke="#C9F27B" stroke-width="3" stroke-linecap="round"/>
        <path d="M256 96c-18-18-18-44 0-64 18 20 18 46 0 64z" fill="#77C66E" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M256 84V48" stroke="#E9F7D9" stroke-width="3" stroke-linecap="round"/>
        <path d="M190 146h128l-14 70h-100z" fill="#DE7A50" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <rect x="182" y="138" width="144" height="20" rx="9" fill="#F09268" stroke="${INK}" stroke-width="4"/>
        <path d="M214 176h36" stroke="${PAPER}" stroke-width="4" stroke-linecap="round" opacity=".5"/>
        <g>
          <path d="M342 58c13 18 19 26 19 35a19 19 0 0 1-38 0c0-9 6-17 19-35z" fill="#5BB8FF" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M332 96c2 7 7 10 13 10" fill="none" stroke="${PAPER}" stroke-width="3.5" stroke-linecap="round"/>
        </g>
        <path d="M84 30l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#FFD45C" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      `;
    },

    piano() {
      const colors = ['#FFD45C', PAPER, '#FF8A65', PAPER, '#7BD3C8', PAPER, '#B59CFF', PAPER];
      const labels = ['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI', 'DO'];
      let keys = '';
      for (let i = 0; i < 8; i++) {
        const x = 62 + i * 35;
        keys += `
          <rect x="${x}" y="91" width="30" height="86" rx="7" fill="${colors[i]}" stroke="${INK}" stroke-width="3.5"/>
          <rect x="${x + 5}" y="96" width="20" height="6" rx="3" fill="${PAPER}" opacity=".45"/>
          <text x="${x + 15}" y="198" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="8.5" font-weight="700" fill="${INK}">${labels[i]}</text>
        `;
      }
      return `
        <ellipse cx="200" cy="225" rx="156" ry="9" fill="${INK}" opacity=".13"/>
        <g transform="rotate(-3 200 140)">
          <rect x="52" y="80" width="312" height="140" rx="22" fill="${INK}" opacity=".24"/>
          <rect x="44" y="72" width="312" height="140" rx="22" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>
          <circle cx="64" cy="86" r="4" fill="${INK}"/><circle cx="80" cy="86" r="4" fill="${INK}"/><circle cx="96" cy="86" r="4" fill="${INK}"/>
          <text x="338" y="88" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="8" font-weight="700" letter-spacing="1.2" fill="${INK}" opacity=".55">FILO ROSSO · 8 TASTI</text>
          ${keys}
        </g>
        <g transform="rotate(-8 76 48)">
          <path d="M76 34v34" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
          <path d="M76 34c10-6 20-8 28-4v12c-8-4-18-2-28 4z" fill="#FF8A65" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M107 30v28" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
          <path d="M107 30c10-6 20-8 28-4v12c-8-4-18-2-28 4z" fill="#FFD45C" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
        </g>
        <g transform="rotate(10 334 46)">
          <path d="M328 28v34" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
          <ellipse cx="322" cy="62" rx="8" ry="6" fill="#7BD3C8" stroke="${INK}" stroke-width="3.5"/>
          <path d="M328 28c10-6 18-8 26-4v12c-8-4-16-2-26 4z" fill="#B59CFF" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
        </g>
        <path d="M380 146c6 4 8 10 6 16M388 138c10 8 13 18 10 28" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".35"/>
      `;
    },

    speaker() {
      return `
        <g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".3">
          <path d="M28 118c-5 8-5 18 0 26"/><path d="M16 108c-9 14-9 32 0 46"/>
        </g>
        <g transform="rotate(-2 200 130)">
          <ellipse cx="200" cy="222" rx="124" ry="9" fill="${INK}" opacity=".12"/>
          <path d="M136 72c0-38 128-38 128 0" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
          <path d="M136 72c0-38 128-38 128 0" fill="none" stroke="#FFD45C" stroke-width="4" stroke-linecap="round"/>
          <rect x="96" y="194" width="30" height="16" rx="6" fill="${INK}"/><rect x="274" y="194" width="30" height="16" rx="6" fill="${INK}"/>
          <rect x="78" y="70" width="256" height="132" rx="24" fill="${INK}" opacity=".25"/>
          <rect x="70" y="62" width="256" height="132" rx="24" fill="#F26A1B" stroke="${INK}" stroke-width="4"/>
          <rect x="86" y="80" width="224" height="96" rx="16" fill="${PAPER}" stroke="${INK}" stroke-width="3.5"/>
          <g>
            <circle cx="148" cy="128" r="35" fill="${INK}"/>
            <circle cx="148" cy="128" r="25" fill="#3A342C" stroke="#F26A1B" stroke-width="4"/>
            <circle cx="148" cy="128" r="11" fill="#F26A1B" stroke="${INK}" stroke-width="3"/>
            <circle cx="148" cy="128" r="3.5" fill="${PAPER}"/>
            <circle cx="236" cy="128" r="25" fill="${INK}"/>
            <circle cx="236" cy="128" r="16" fill="#3A342C" stroke="#F26A1B" stroke-width="3.5"/>
            <circle cx="236" cy="128" r="6" fill="#F26A1B" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="286" cy="112" r="13" fill="${INK}"/>
            <circle cx="286" cy="112" r="6" fill="#FFD45C"/>
            <circle cx="286" cy="146" r="7" fill="#C9F27B" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="104" cy="94" r="3" fill="${INK}"/><circle cx="104" cy="162" r="3" fill="${INK}"/>
            <circle cx="294" cy="94" r="3" fill="${INK}"/><circle cx="294" cy="162" r="3" fill="${INK}"/>
          </g>
          <circle cx="310" cy="60" r="23" fill="#3B5BFF" stroke="${INK}" stroke-width="4"/>
          <path d="M303 60l14-11v22l-14-11zM303 49v22l12-11" fill="none" stroke="${PAPER}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <path d="M46 44l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#FFD45C" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="352" cy="38" r="8" fill="#C9F27B" stroke="${INK}" stroke-width="3.5"/>
      `;
    }
  };

  function illustration(p) {
    const draw = ILLUS[p.visual] || ILLUS.piano;
    return `<svg class="illus" viewBox="0 0 400 240" aria-hidden="true" focusable="false">${draw(p)}</svg>`;
  }

  /* ---------------------------------------------------------
     Progressi (localStorage)
     --------------------------------------------------------- */
  function readProgress() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      const clean = {};
      PROJECTS.forEach(p => {
        const entry = parsed[p.id];
        if (!entry || typeof entry !== 'object') return;
        const done = uniqueInts(entry.done, p.steps.length);
        const owned = uniqueInts(entry.owned, p.parts.length);
        if (done.length || owned.length) clean[p.id] = { done, owned };
      });
      return clean;
    } catch (error) {
      return {};
    }
  }

  function saveProgress() {
    try {
      const clean = {};
      PROJECTS.forEach(p => {
        const entry = state.progress[p.id];
        if (!entry) return;
        const done = uniqueInts(entry.done, p.steps.length);
        const owned = uniqueInts(entry.owned, p.parts.length);
        if (done.length || owned.length) clean[p.id] = { done, owned };
      });
      state.progress = clean;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch (error) {
      if (!storageWarned) {
        storageWarned = true;
        showToast('Il browser non permette di salvare i progressi. Puoi comunque usare le guide.');
      }
    }
  }

  function getProgress(id) {
    return state.progress[id] || { done: [], owned: [] };
  }

  function isComplete(p) {
    const entry = state.progress[p.id];
    return !!entry && entry.done.length === p.steps.length;
  }

  function isStarted(p) {
    const entry = state.progress[p.id];
    return !!entry && (entry.done.length > 0 || entry.owned.length > 0);
  }

  function missingCost(p) {
    const owned = new Set(getProgress(p.id).owned);
    return p.parts.reduce((sum, part, index) => owned.has(index) ? sum : sum + part.price * part.qty, 0);
  }

  function completeCount() {
    return PROJECTS.filter(p => isComplete(p)).length;
  }

  function updateHeaderProgress() {
    const count = completeCount();
    const label = `${count}/${PROJECTS.length}`;
    if (els.headerProgressCount) els.headerProgressCount.textContent = label;
    if (els.mobileProgressCount) els.mobileProgressCount.textContent = label;
  }

  /* ---------------------------------------------------------
     Toast e coriandoli
     --------------------------------------------------------- */
  function showToast(message, duration = 2800) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => els.toast.classList.remove('is-visible'), duration);
  }

  function celebrate() {
    if (prefersReduced()) return;
    const colors = ['#FF5A36', '#C9F27B', '#FFD45C', '#3B5BFF', '#E63B8F', '#FFFBF1'];
    const count = 34;
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti';
      piece.setAttribute('aria-hidden', 'true');
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.background = colors[i % colors.length];
      piece.style.width = `${6 + Math.random() * 7}px`;
      piece.style.height = `${10 + Math.random() * 10}px`;
      piece.style.animationDelay = `${Math.random() * 0.45}s`;
      piece.style.animationDuration = `${1.9 + Math.random() * 1.1}s`;
      if (i % 3 === 0) piece.style.borderRadius = '50%';
      document.body.appendChild(piece);
      window.setTimeout(() => piece.remove(), 3800);
    }
  }

  /* ---------------------------------------------------------
     Testo dei passi
     --------------------------------------------------------- */
  function rich(text) {
    const chunks = String(text || '').split('@@CODE@@');
    return chunks.map((chunk, index) => {
      if (index === 0) return chunk;
      const end = chunk.indexOf('@@END@@');
      if (end === -1) return chunk;
      const code = chunk.slice(0, end).replace(/^\n+|\n+$/g, '');
      const rest = chunk.slice(end + '@@END@@'.length);
      return `<pre class="code"><code>${esc(code)}</code></pre>${rest}`;
    }).join('');
  }

  /* ---------------------------------------------------------
     Home: filtri, schede, grafica
     --------------------------------------------------------- */
  function buildCategoryChips() {
    if (!els.categoryChips) return;
    els.categoryChips.innerHTML = CATEGORIES.map(cat => {
      const count = cat === 'Tutti' ? PROJECTS.length : PROJECTS.filter(p => p.category === cat).length;
      if (!count && cat !== 'Tutti') return '';
      return `<button class="chip" type="button" data-cat="${esc(cat)}" aria-pressed="${cat === state.category}">${esc(cat)} <span class="chip-count">${count}</span></button>`;
    }).join('');
  }

  function filteredProjects() {
    const tokens = fold(state.query).split(/\s+/).filter(Boolean);
    return PROJECTS.filter(p => {
      if (state.category !== 'Tutti' && p.category !== state.category) return false;
      if (state.difficulty !== 'Tutti' && p.difficulty !== state.difficulty) return false;
      if (!tokens.length) return true;
      const haystack = fold([
        p.title, p.tagline, p.summary, p.category, p.difficulty,
        p.tags.join(' '), p.parts.map(part => part.name).join(' '), p.tools.join(' ')
      ].join(' '));
      return tokens.every(token => haystack.includes(token));
    });
  }

  function cardHTML(p) {
    const entry = state.progress[p.id];
    const done = entry ? entry.done.length : 0;
    const complete = done === p.steps.length;
    const started = !!entry && (done > 0 || entry.owned.length > 0);
    const percent = Math.round((done / p.steps.length) * 100);
    return `
      <article class="project-card" style="--accent:${p.accent};--soft:${p.soft}">
        <a class="card-link" href="#/progetto/${p.id}" aria-label="Apri la guida: ${esc(p.title)}. Difficoltà ${esc(p.difficulty)}, ${esc(p.timeShort)}, ${euro(partTotal(p))}, ${p.steps.length} passi.">
          <div class="card-art">
            <span class="card-num">${esc(p.number)}</span>
            <span class="card-badge"><span class="dot" style="background:${levelColor(p.difficulty)}"></span>${esc(p.difficulty)}</span>
            ${complete ? `<span class="card-complete">${icon('check')} Completato</span>` : ''}
            ${illustration(p)}
          </div>
          <div class="card-body">
            <p class="card-cat">${esc(p.category)}</p>
            <h3 class="card-title">${esc(p.title)}</h3>
            <p class="card-tagline">${esc(p.tagline)}</p>
            ${started && !complete ? `
              <div class="card-progress">
                <div class="card-progress-head"><span>${done}/${p.steps.length} passi</span><span>${percent}%</span></div>
                <div class="progress-bar progress-bar--light"><span style="width:${percent}%"></span></div>
              </div>` : ''}
            <div class="card-meta">
              <span class="meta">${icon('clock')} ${esc(p.timeShort)}</span>
              <span class="meta">${icon('euro')} ${euro(partTotal(p))}</span>
              <span class="card-go" aria-hidden="true">${icon('arrow-right')}</span>
            </div>
          </div>
        </a>
      </article>
    `;
  }

  function renderGrid() {
    if (!els.grid) return;
    const list = filteredProjects();
    els.grid.innerHTML = list.map(cardHTML).join('');
    els.emptyState.hidden = list.length > 0;
    els.grid.hidden = list.length === 0;

    const hasFilters = state.query.trim() !== '' || state.category !== 'Tutti' || state.difficulty !== 'Tutti';
    if (els.clearFilters) els.clearFilters.hidden = !hasFilters;
    if (els.searchClear) els.searchClear.hidden = state.query.length === 0;

    let text = `${PROJECTS.length} progetti · tutti da esplorare`;
    if (hasFilters) {
      text = list.length === 1 ? '1 progetto trovato' : `${list.length} progetti trovati`;
    }
    if (els.resultsCount) els.resultsCount.textContent = text;

    $$('.chip', els.categoryChips).forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.cat === state.category));
    });
  }

  function syncHomeControls() {
    if (els.searchInput) els.searchInput.value = state.query;
    if (els.difficultySelect) els.difficultySelect.value = state.difficulty;
    $$('.chip', els.categoryChips).forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.cat === state.category));
    });
  }

  function resetFilters() {
    state.query = '';
    state.category = 'Tutti';
    state.difficulty = 'Tutti';
    syncHomeControls();
    renderGrid();
    if (els.searchInput) els.searchInput.focus();
  }

  /* ---------------------------------------------------------
     Dettaglio progetto
     --------------------------------------------------------- */
  function toolsHTML(p) {
    return `
      <div class="tools-box">
        <h3>Cosa tenere sul tavolo</h3>
        <p>Gli attrezzi non sono inclusi nel totale dei pezzi. Probabilmente hai già tutto.</p>
        <ul class="tools-list">
          ${p.tools.map(tool => `<li class="tool-pill">${icon('check')} ${esc(tool)}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  function partsHTML(p) {
    const entry = getProgress(p.id);
    const owned = new Set(entry.owned);
    return `
      <div class="parts-card">
        <div class="parts-head">
          <strong>Lista dei pezzi</strong>
          <span>Prezzi indicativi · dicembre 2026</span>
        </div>
        <div class="part-row head" aria-hidden="true">
          <span>Pezzo</span><span>Qtà</span><span>Prezzo</span><span>Note</span><span>Ce l'ho già</span>
        </div>
        <div role="list" aria-label="Lista dei pezzi">
          ${p.parts.map((part, index) => `
            <div class="part-row${owned.has(index) ? ' is-owned' : ''}" role="listitem" data-part-row="${index}">
              <div class="part-cell part-name"><strong>${esc(part.name)}</strong></div>
              <div class="part-cell part-qty">× ${part.qty}</div>
              <div class="part-cell part-price">${euro(part.price * part.qty)}</div>
              <div class="part-cell part-note">${esc(part.note)}</div>
              <label class="part-owned">
                <input type="checkbox" data-owned="${index}" aria-label="Ce l'ho già: ${esc(part.name)}" ${owned.has(index) ? 'checked' : ''}>
                <span class="owned-ui" aria-hidden="true">${icon('check')}</span>
                <span>Ce l'ho già</span>
              </label>
            </div>
          `).join('')}
        </div>
        <div class="parts-total">
          <div class="total-block">
            <span>Totale kit</span>
            <strong>${euro(partTotal(p))}</strong>
          </div>
          <div class="total-block highlight">
            <span>Da comprare</span>
            <strong id="partsMissing" aria-live="polite">${euro(missingCost(p))}</strong>
          </div>
        </div>
      </div>
      <p class="fine-print">${icon('info')} I prezzi sono indicativi e variano per negozio, spedizione e disponibilità. Non includono gli attrezzi. Le guide sono didattiche: procedi con calma e rispetta le regole di sicurezza.</p>
    `;
  }

  function stepsHTML(p) {
    const entry = getProgress(p.id);
    const done = new Set(entry.done);
    return `
      <ol class="steps-list">
        ${p.steps.map((step, index) => `
          <li class="step${done.has(index) ? ' is-done' : ''}" id="step-${index}" data-step="${index}">
            <div class="step-head">
              <span class="step-num" aria-hidden="true">${index + 1}</span>
              <div class="step-title-wrap">
                <h3 class="step-title">${esc(step.title)}</h3>
                <p class="step-meta">${icon('clock')} ${esc(step.meta)}</p>
              </div>
              <label class="step-check">
                <input type="checkbox" data-step-check="${index}" aria-label="Segna come fatto: ${esc(step.title)}" ${done.has(index) ? 'checked' : ''}>
                <span class="step-check-ui" aria-hidden="true">${icon('check')}</span>
                <span class="step-check-text">Fatto</span>
              </label>
            </div>
            <div class="step-body">${rich(step.body)}</div>
            ${step.result ? `<div class="step-result"><span class="result-check" aria-hidden="true">${icon('check')}</span><span><strong>Risultato atteso:</strong> ${rich(step.result)}</span></div>` : ''}
            ${step.tip ? `<div class="step-tip">${icon('bulb')}<span><strong>Consiglio:</strong> ${rich(step.tip)}</span></div>` : ''}
          </li>
        `).join('')}
      </ol>
    `;
  }

  function failuresHTML(p) {
    return `
      <div class="failure-list">
        ${p.failures.map((failure, index) => `
          <details class="failure" data-failure="${index}">
            <summary>
              <span class="failure-q" aria-hidden="true">${index + 1}</span>
              <span>${esc(failure.problem)}</span>
              ${icon('chevron', 'icon failure-chevron')}
            </summary>
            <div class="failure-body">
              <div>
                <h4>Perché succede</h4>
                <p>${failure.cause}</p>
              </div>
              <div>
                <h4>Cosa fare</h4>
                <p>${failure.fix}</p>
              </div>
            </div>
          </details>
        `).join('')}
      </div>
    `;
  }

  function finalHTML(p) {
    return `
      <ul class="final-checks">
        ${p.finalCheck.map(item => `<li><span class="skill-check" aria-hidden="true">${icon('check')}</span><span>${item}</span></li>`).join('')}
      </ul>
      <div class="resources">
        <h3>Per approfondire</h3>
        <div class="resources-links">
          ${p.resources.map(res => `<a class="resource-link" href="${esc(res.url)}" target="_blank" rel="noopener noreferrer">${esc(res.label)} ${icon('arrow-up-right')}</a>`).join('')}
        </div>
      </div>
    `;
  }

  function asideHTML(p) {
    const total = p.steps.length;
    return `
      <div class="progress-card">
        <p class="kicker">Il tuo percorso</p>
        <h3>Passo dopo passo</h3>
        <div class="ring-row">
          <div class="ring">
            <svg viewBox="0 0 80 80" aria-hidden="true">
              <circle class="ring-track" cx="40" cy="40" r="33"></circle>
              <circle class="ring-fill" id="ringFill" cx="40" cy="40" r="33" stroke="${p.accent}" stroke-dasharray="${RING_C.toFixed(2)}" stroke-dashoffset="${RING_C.toFixed(2)}"></circle>
            </svg>
            <strong id="ringText">0/${total}</strong>
          </div>
          <div class="ring-copy">
            <strong id="ringHeading">Si parte!</strong>
            <span id="ringSub">Segna i passi man mano che funzionano.</span>
          </div>
        </div>
        <div class="aside-bar" aria-hidden="true"><span id="asideBar"></span></div>
        <p class="aside-copy" id="asideCopy">Non hai ancora segnato passi. Parti dal primo: ti basta poco.</p>
        <div class="aside-actions">
          <button class="btn btn-light" id="asideNextBtn" type="button" data-scroll="passi">Inizia dal primo passo ${icon('arrow-right')}</button>
          <button class="btn btn-ghost-dark" type="button" data-print>${icon('print')} Stampa la guida</button>
        </div>
      </div>
      <p class="aside-note">${icon('shield')} <span>I progressi restano solo su questo browser. Nessun account, nessun dato inviato.</span></p>
    `;
  }

  function projectHTML(p) {
    return `
      <article class="detail" style="--accent:${p.accent};--soft:${p.soft}">
        <div class="detail-top">
          <div class="wrap detail-top-inner">
            <a class="back-link" href="#progetti">${icon('arrow-left')} Tutti i progetti</a>
            <button class="btn btn-small btn-secondary" type="button" data-print>${icon('print')} Stampa guida</button>
          </div>
        </div>

        <header class="detail-hero">
          <div class="wrap detail-hero-grid">
            <div class="detail-hero-copy">
              <p class="detail-cat"><span class="dot" aria-hidden="true"></span> ${esc(p.category)} · Progetto ${esc(p.number)} di ${String(PROJECTS.length).padStart(2, '0')}</p>
              <h1>${esc(p.title)}</h1>
              <p class="detail-tagline">${esc(p.tagline)}</p>
              <div class="detail-meta">
                <div class="meta-box">
                  <span class="meta-label">Difficoltà</span>
                  <span class="meta-value"><span class="lvl-dot" style="background:${levelColor(p.difficulty)}"></span>${esc(p.difficulty)}</span>
                </div>
                <div class="meta-box">
                  <span class="meta-label">Tempo</span>
                  <span class="meta-value">${icon('clock')} ${esc(p.timeShort)}</span>
                </div>
                <div class="meta-box">
                  <span class="meta-label">Budget</span>
                  <span class="meta-value">${euro(partTotal(p))}</span>
                </div>
                <div class="meta-box">
                  <span class="meta-label">Passi</span>
                  <span class="meta-value">${p.steps.length} numerati</span>
                </div>
              </div>
              <div class="detail-cta">
                <button class="btn btn-accent" id="topStartBtn" type="button" data-scroll="passi">Inizia dal primo passo ${icon('arrow-down')}</button>
                <button class="btn btn-secondary" type="button" data-scroll="pezzi">${icon('euro')} Lista pezzi</button>
              </div>
            </div>
            <div class="detail-hero-art" aria-hidden="true">${illustration(p)}</div>
          </div>
        </header>

        <nav class="detail-tabs" aria-label="Sezioni della guida">
          <div class="wrap detail-tabs-inner">
            <button class="tab-btn is-active" type="button" data-scroll="panoramica" data-tab="panoramica" aria-current="true">Panoramica</button>
            <button class="tab-btn" type="button" data-scroll="pezzi" data-tab="pezzi">Pezzi <span class="tab-count">${p.parts.length}</span></button>
            <button class="tab-btn" type="button" data-scroll="passi" data-tab="passi">Passi <span class="tab-count">${p.steps.length}</span></button>
            <button class="tab-btn" type="button" data-scroll="problemi" data-tab="problemi">Problemi <span class="tab-count">${p.failures.length}</span></button>
          </div>
        </nav>

        <div class="wrap detail-layout">
          <div class="detail-main">
            <section class="d-section" id="panoramica" data-dsection="panoramica" aria-labelledby="h-panoramica">
              <div class="d-head">
                <span class="d-num" aria-hidden="true">01</span>
                <div>
                  <p class="kicker">In parole semplici</p>
                  <h2 id="h-panoramica">Cosa costruisci</h2>
                </div>
              </div>
              <div class="summary-box">
                <span class="summary-label">${icon('sparkles')} In 30 secondi</span>
                <p>${esc(p.summary)}</p>
              </div>
              <div class="prose">
                ${p.intro.map(par => `<p>${par}</p>`).join('')}
              </div>
              <div class="skills-box">
                <h3>Cosa saprai fare</h3>
                <ul>
                  ${p.skills.map(skill => `<li><span class="skill-check" aria-hidden="true">${icon('check')}</span><span>${esc(skill)}</span></li>`).join('')}
                </ul>
              </div>
                  ${p.safety ? `<div class="safety-note">${icon('alert')}<span><strong>Prima di accendere:</strong> ${esc(p.safety)}</span></div>` : ''}
            </section>

            <section class="d-section" id="pezzi" data-dsection="pezzi" aria-labelledby="h-pezzi">
              <div class="d-head">
                <span class="d-num" aria-hidden="true">02</span>
                <div>
                  <p class="kicker">Lista della spesa</p>
                  <h2 id="h-pezzi">Pezzi e prezzi</h2>
                </div>
              </div>
              <p class="d-lead">Compra i pezzi con calma. Se qualcosa hai già in casa, segna «Ce l'ho già»: il totale da comprare si aggiorna da solo. Prezzi indicativi, dicembre 2026.</p>
              ${toolsHTML(p)}
              ${partsHTML(p)}
            </section>

            <section class="d-section" id="passi" data-dsection="passi" aria-labelledby="h-passi">
              <div class="d-head">
                <span class="d-num" aria-hidden="true">03</span>
                <div>
                  <p class="kicker">Al lavoro</p>
                  <h2 id="h-passi">Passo passo</h2>
                </div>
                <div class="steps-counter"><strong id="stepsDoneCount">0</strong>/${p.steps.length} fatti</div>
              </div>
              <p class="d-lead">Segui i passi nell'ordine. Segna «Fatto» solo quando il risultato atteso si verifica davvero. Puoi fermarti e riprendere quando vuoi: i progressi restano su questo browser.</p>
              ${stepsHTML(p)}
              <div class="finish-card" id="finishCard"></div>
            </section>

            <section class="d-section" id="problemi" data-dsection="problemi" aria-labelledby="h-problemi">
              <div class="d-head">
                <span class="d-num" aria-hidden="true">04</span>
                <div>
                  <p class="kicker">Debug senza panico</p>
                  <h2 id="h-problemi">Se qualcosa non va</h2>
                </div>
              </div>
              <p class="d-lead">Quasi sempre è un filo nel posto sbagliato, un'alimentazione debole o una libreria da aggiornare. Apri il caso che assomiglia al tuo e segui le istruzioni.</p>
              ${failuresHTML(p)}
            </section>

            <section class="d-section" id="checklist" aria-labelledby="h-checklist">
              <div class="d-head">
                <span class="d-num" aria-hidden="true">05</span>
                <div>
                  <p class="kicker">Controllo finale</p>
                  <h2 id="h-checklist">Prima di dire «fatto»</h2>
                </div>
              </div>
              <p class="d-lead">Rileggi questi punti a progetto finito. Se qualcosa non torna, torna al passo relativo o alla sezione dei problemi.</p>
              ${finalHTML(p)}
            </section>
          </div>

          <aside class="detail-aside" aria-label="Il tuo progresso">
            ${asideHTML(p)}
          </aside>
        </div>
      </article>
    `;
  }

  function renderNotFound() {
    state.currentId = null;
    elmainObserverDisconnect();
    document.title = 'Progetto non trovato — Filo Rosso';
    els.home.hidden = true;
    els.project.hidden = false;
    els.project.innerHTML = `
      <section class="not-found">
        <div class="wrap">
          <span class="not-found-code" aria-hidden="true">Ops!</span>
          <h1>Questo progetto non esiste.</h1>
          <p>Forse il link è sbagliato o il progetto è stato rinominato. Torna al catalogo e scegli una delle dieci guide.</p>
          <a class="btn btn-accent" href="#progetti">${icon('arrow-left')} Torna ai progetti</a>
        </div>
      </section>
    `;
  }

  function elmainObserverDisconnect() {
    if (timelineObserver) {
      timelineObserver.disconnect();
      timelineObserver = null;
    }
    return false;
  }

  function finishCardHTML(p, complete) {
    const total = p.steps.length;
    if (complete) {
      return `
        <div class="finish-copy">
          <span class="finish-flag">${icon('sparkles')} Progetto completato</span>
          <h3>Ce l'hai fatta. Ora funziona davvero.</h3>
          <p>Hai segnato tutti i ${total} passi. Rileggi la checklist finale, poi mostra il progetto a qualcuno: spiegarlo è il modo migliore per capirlo.</p>
        </div>
        <button class="btn btn-secondary" type="button" data-scroll="checklist">Vai alla checklist ${icon('arrow-down')}</button>
      `;
    }
    return `
      <div class="finish-copy">
        <h3>Hai finito senza segnare i passi?</h3>
        <p>Puoi segnare tutti i ${total} passi in un colpo solo. Farlo uno alla volta aiuta a ricordare dove eri rimasto.</p>
      </div>
      <button class="btn btn-secondary" type="button" data-complete-all>${icon('check')} Segna tutti come fatti</button>
    `;
  }

  function paintDetail(p, celebrateCompletion) {
    const entry = getProgress(p.id);
    const doneSet = new Set(entry.done);
    const ownedSet = new Set(entry.owned);
    const total = p.steps.length;
    const done = entry.done.length;
    const remaining = total - done;
    const complete = done === total;
    const percent = Math.round((done / total) * 100);

    $$('.step', els.project).forEach(stepEl => {
      const index = Number(stepEl.dataset.step);
      const isDone = doneSet.has(index);
      stepEl.classList.toggle('is-done', isDone);
      const checkbox = $('input[data-step-check]', stepEl);
      if (checkbox) checkbox.checked = isDone;
    });

    $$('.part-row[data-part-row]', els.project).forEach(row => {
      const index = Number(row.dataset.partRow);
      const isOwned = ownedSet.has(index);
      row.classList.toggle('is-owned', isOwned);
      const checkbox = $('input[data-owned]', row);
      if (checkbox) checkbox.checked = isOwned;
    });

    const missingEl = $('#partsMissing', els.project);
    if (missingEl) missingEl.textContent = euro(missingCost(p));

    const ringFill = $('#ringFill', els.project);
    if (ringFill) ringFill.style.strokeDashoffset = String(RING_C * (1 - percent / 100));
    const ringText = $('#ringText', els.project);
    if (ringText) ringText.textContent = `${done}/${total}`;
    const ringHeading = $('#ringHeading', els.project);
    if (ringHeading) ringHeading.textContent = complete ? 'Progetto completo!' : done === 0 ? 'Si parte!' : 'Ci sei quasi';
    const ringSub = $('#ringSub', els.project);
    if (ringSub) ringSub.textContent = complete ? 'Tutti i passi sono segnati.' : done === 0 ? 'Segna i passi man mano che funzionano.' : `${remaining === 1 ? 'Manca 1 passo alla fine.' : `Mancano ${remaining} passi alla fine.`}`;
    const asideBar = $('#asideBar', els.project);
    if (asideBar) asideBar.style.width = `${percent}%`;
    const asideCopy = $('#asideCopy', els.project);
    if (asideCopy) asideCopy.textContent = complete ? 'Progetto completato. Ottimo lavoro: rileggi la checklist finale e mostra il risultato.' : done === 0 ? 'Non hai ancora segnato passi. Parti dal primo: ti basta poco.' : `${remaining === 1 ? 'Ti manca 1 passo.' : `Ti mancano ${remaining} passi.`} Continua da dove eri rimasto.`;

    let nextIndex = -1;
    for (let i = 0; i < total; i++) {
      if (!doneSet.has(i)) { nextIndex = i; break; }
    }
    const nextLabel = complete || done === 0 ? 'passi' : `step-${nextIndex}`;
    const nextText = complete ? 'Rivedi i passi' : done === 0 ? 'Inizia dal primo passo' : `Vai al passo ${nextIndex + 1}`;
    const asideNext = $('#asideNextBtn', els.project);
    if (asideNext) {
      asideNext.dataset.scroll = nextLabel;
      asideNext.innerHTML = `${nextText} ${icon('arrow-right')}`;
    }
    const topStart = $('#topStartBtn', els.project);
    if (topStart) {
      topStart.dataset.scroll = nextLabel;
      topStart.innerHTML = `${complete ? 'Rivedi i passi' : done === 0 ? 'Inizia dal primo passo' : `Continua dal passo ${nextIndex + 1}`} ${icon('arrow-down')}`;
    }
    const stepsDoneCount = $('#stepsDoneCount', els.project);
    if (stepsDoneCount) stepsDoneCount.textContent = String(done);

    const finish = $('#finishCard', els.project);
    if (finish) {
      finish.classList.toggle('is-complete', complete);
      finish.innerHTML = finishCardHTML(p, complete);
    }

    updateHeaderProgress();
  }

  function bindTimeline() {
    elmainObserverDisconnect();
    if (!('IntersectionObserver' in window)) return;
    const sections = ['panoramica', 'pezzi', 'passi', 'problemi']
      .map(id => document.getElementById(id))
      .filter(Boolean);
    if (!sections.length) return;
    const visibility = new Map();
    timelineObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => visibility.set(entry.target.id, entry.isIntersecting));
      const active = sections.find(section => visibility.get(section.id)) || sections[0];
      $$('.tab-btn', els.project).forEach(btn => {
        const on = btn.dataset.tab === active.id;
        btn.classList.toggle('is-active', on);
        if (on) btn.setAttribute('aria-current', 'true');
        else btn.removeAttribute('aria-current');
      });
    }, { rootMargin: '-150px 0px -62% 0px', threshold: 0 });
    sections.forEach(section => timelineObserver.observe(section));
  }

  function renderProject(id) {
    const p = getProject(id);
    if (!p) {
      renderNotFound();
      return;
    }
    state.currentId = id;
    state.resetArmed = false;
    document.title = `${p.title} — Filo Rosso`;
    els.home.hidden = true;
    els.project.hidden = false;
    els.project.innerHTML = projectHTML(p);
    paintDetail(p, false);
    bindTimeline();
  }

  /* ---------------------------------------------------------
     Modale progressi
     --------------------------------------------------------- */
  function modalHTML() {
    const active = PROJECTS.filter(isStarted);
    const doneSteps = PROJECTS.reduce((sum, p) => sum + getProgress(p.id).done.length, 0);
    const completed = completeCount();
    const started = active.length;
    const overall = TOTAL_STEPS ? Math.round((doneSteps / TOTAL_STEPS) * 100) : 0;
    const inProgress = active.filter(p => !isComplete(p));
    const completeList = active.filter(isComplete);
    const ordered = [...inProgress, ...completeList];

    const items = ordered.map(p => {
      const entry = getProgress(p.id);
      const done = entry.done.length;
      const pct = Math.round((done / p.steps.length) * 100);
      const complete = done === p.steps.length;
      return `
        <a class="progress-item${complete ? ' is-complete' : ''}" href="#/progetto/${p.id}" data-progress-link aria-label="${complete ? 'Rivedi' : 'Continua'}: ${esc(p.title)}">
          <span class="progress-item-num" style="background:${p.soft}">${esc(p.number)}</span>
          <span class="progress-item-info">
            <span class="progress-item-title">${esc(p.title)}</span>
            <span class="progress-item-meta">${complete ? 'Completato · ' + p.steps.length + ' passi' : `${done}/${p.steps.length} passi · ${esc(p.difficulty)}`}</span>
            <span class="progress-bar progress-bar--light"><span style="width:${pct}%;background:${p.accent}"></span></span>
          </span>
          <span class="progress-item-go" aria-hidden="true">${icon(complete ? 'check' : 'arrow-right')}</span>
        </a>
      `;
    }).join('');

    const listHTML = ordered.length
      ? items
      : `<div class="modal-empty">
           <strong>Il banco è ancora vuoto.</strong>
           <p>Scegli un progetto e segna il primo passo: inizierà a comparire qui, con la tua percentuale di avanzamento.</p>
           <button class="btn btn-accent" type="button" data-close-modal data-modal-home>Scegli un progetto ${icon('arrow-right')}</button>
         </div>`;

    return `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="progressTitle" tabindex="-1">
        <div class="modal-head">
          <div>
            <p class="kicker">Il tuo banco di lavoro</p>
            <h2 id="progressTitle">I miei progressi</h2>
          </div>
          <button class="modal-close" id="modalClose" type="button" aria-label="Chiudi i progressi" data-close-modal>${icon('close')}</button>
        </div>

        <div class="modal-overall">
          <div class="overall-top">
            <p><strong id="overallPct">${overall}%</strong> del percorso completo</p>
            <p id="overallCopy">${started ? `Hai completato ${doneSteps} ${doneSteps === 1 ? 'passo' : 'passi'} su ${TOTAL_STEPS}.` : 'Quando segni il primo passo, lo trovi qui.'}</p>
          </div>
          <div class="overall-bar" aria-hidden="true"><span id="overallBar" style="width:${overall}%"></span></div>
        </div>

        <div class="modal-stats">
          <div class="modal-stat"><strong>${started}</strong><span>${started === 1 ? 'progetto iniziato' : 'progetti iniziati'}</span></div>
          <div class="modal-stat"><strong>${completed}</strong><span>${completed === 1 ? 'progetto completato' : 'progetti completati'}</span></div>
          <div class="modal-stat"><strong>${doneSteps}/${TOTAL_STEPS}</strong><span>passi segnati come fatti</span></div>
        </div>

        <div class="modal-list" aria-label="I tuoi progetti">
          ${listHTML}
        </div>

        <div class="modal-foot">
          <p>${icon('shield')} <span>I progressi restano solo su questo browser (localStorage). Nessun account, nessun dato inviato a nessun server.</span></p>
          ${active.length ? `<button class="btn-reset" id="resetProgressBtn" type="button">${state.resetArmed ? 'Sicuro? Clicca per azzerare' : 'Azzera i progressi'}</button>` : ''}
        </div>
      </div>
    `;
  }

  function setBackgroundInert(inert) {
    ['siteHeader', 'contenuto', 'siteFooter'].forEach(id => {
      const node = document.getElementById(id);
      if (node) node.inert = inert;
    });
  }

  function openModal() {
    closeMobileMenu();
    if (modalOpen) return;
    lastFocusBeforeModal = document.activeElement;
    modalOpen = true;
    state.resetArmed = false;
    els.modalRoot.innerHTML = `<div class="modal-backdrop" data-backdrop>${modalHTML()}</div>`;
    els.modalRoot.hidden = false;
    document.body.classList.add('no-scroll');
    setBackgroundInert(true);
    const closeBtn = $('#modalClose', els.modalRoot);
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(options = {}) {
    if (!modalOpen) return;
    modalOpen = false;
    state.resetArmed = false;
    window.clearTimeout(resetTimer);
    els.modalRoot.hidden = true;
    els.modalRoot.innerHTML = '';
    document.body.classList.remove('no-scroll');
    setBackgroundInert(false);
    if (options.goHome) {
      const onHome = !els.home.hidden;
      if (onHome && (window.location.hash === '#progetti' || window.location.hash === '#/progetti')) {
        scrollToId('progetti');
      } else if (onHome) {
        history.replaceState(null, '', '#/');
        scrollToId('progetti');
      } else {
        window.location.hash = '#progetti';
      }
      return;
    }
    if (lastFocusBeforeModal && typeof lastFocusBeforeModal.focus === 'function' && document.contains(lastFocusBeforeModal)) {
      lastFocusBeforeModal.focus({ preventScroll: true });
    }
    lastFocusBeforeModal = null;
  }

  function armResetButton() {
    const btn = $('#resetProgressBtn', els.modalRoot);
    if (!btn) return;
    state.resetArmed = true;
    btn.classList.add('is-armed');
    btn.textContent = 'Sicuro? Clicca per azzerare';
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      state.resetArmed = false;
      const current = $('#resetProgressBtn', els.modalRoot);
      if (current) {
        current.classList.remove('is-armed');
        current.textContent = 'Azzera i progressi';
      }
    }, 4500);
  }

  function resetAllProgress() {
    state.progress = {};
    state.resetArmed = false;
    window.clearTimeout(resetTimer);
    saveProgress();
    updateHeaderProgress();
    els.modalRoot.innerHTML = `<div class="modal-backdrop" data-backdrop>${modalHTML()}</div>`;
    const closeBtn = $('#modalClose', els.modalRoot);
    if (closeBtn) closeBtn.focus();
    if (state.currentId && !els.project.hidden) {
      const p = getProject(state.currentId);
      if (p) paintDetail(p, false);
    }
    if (!els.home.hidden) renderGrid();
    showToast('Progressi azzerati. Si riparte da zero.');
  }

  function trapModalFocus(event) {
    if (!modalOpen || event.key !== 'Tab') return;
    const modal = $('.modal', els.modalRoot);
    if (!modal) return;
    const focusable = $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', modal)
      .filter(node => node.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------------------------------------------------------
     Menu mobile
     --------------------------------------------------------- */
  function openMobileMenu() {
    if (!els.mobileMenu || !els.menuBtn) return;
    els.mobileMenu.hidden = false;
    els.menuBtn.setAttribute('aria-expanded', 'true');
    els.menuBtn.setAttribute('aria-label', 'Chiudi il menu');
  }

  function closeMobileMenu() {
    if (!els.mobileMenu || !els.menuBtn) return;
    els.mobileMenu.hidden = true;
    els.menuBtn.setAttribute('aria-expanded', 'false');
    els.menuBtn.setAttribute('aria-label', 'Apri il menu');
  }

  function toggleMobileMenu() {
    if (!els.mobileMenu) return;
    if (els.mobileMenu.hidden) openMobileMenu(); else closeMobileMenu();
  }

  /* ---------------------------------------------------------
     Stampa
     --------------------------------------------------------- */
  function openDetailsForPrint() {
    printDetailsState = $$('details.failure', document).map(detail => ({ detail, wasOpen: detail.open }));
    printDetailsState.forEach(item => { item.detail.open = true; });
  }

  function restoreDetailsAfterPrint() {
    printDetailsState.forEach(item => { item.detail.open = item.wasOpen; });
    printDetailsState = [];
  }

  /* ---------------------------------------------------------
     Routing
     --------------------------------------------------------- */
  function handleRoute() {
    const hash = window.location.hash || '#/';
    closeMobileMenu();

    if (hash.startsWith('#/progetto/')) {
      let id = hash.slice('#/progetto/'.length);
      try { id = decodeURIComponent(id); } catch (error) { /* keep raw */ }
      id = id.split(/[?#]/)[0];
      renderProject(id);
      scrollToTopInstant();
      return;
    }

    const leavingProject = !els.project.hidden;
    els.home.hidden = false;
    els.project.hidden = true;
    state.currentId = null;
    elmainObserverDisconnect();
    document.title = 'Filo Rosso — Progetti hardware spiegati passo passo';
    renderGrid();

    const anchor = hash.replace(/^#\/?/, '');
    if (anchor && anchor !== '') {
      const target = document.getElementById(anchor);
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
        });
        return;
      }
    }
    if (leavingProject) scrollToTopInstant();
  }

  /* ---------------------------------------------------------
     Eventi
     --------------------------------------------------------- */
  function onDocumentClick(event) {
    const target = event.target;

    // Apertura modale progressi
    const opener = target.closest('[data-open-progress]');
    if (opener) {
      event.preventDefault();
      openModal();
      return;
    }

    // Chiusura modale (backdrop o pulsante)
    if (modalOpen) {
      const closer = target.closest('[data-close-modal]');
      if (closer) {
        event.preventDefault();
        closeModal({ goHome: closer.hasAttribute('data-modal-home') });
        return;
      }
      if (target.closest('[data-backdrop]') && !target.closest('.modal')) {
        closeModal();
        return;
      }
      const resetBtn = target.closest('#resetProgressBtn');
      if (resetBtn) {
        event.preventDefault();
        if (state.resetArmed) resetAllProgress(); else armResetButton();
        return;
      }
    }

    // Navigazione interna dalla home
    const homeNav = target.closest('[data-nav-home]');
    if (homeNav) {
      closeMobileMenu();
      if (!els.home.hidden) {
        event.preventDefault();
        const id = homeNav.dataset.navHome;
        if (window.location.hash !== '#/' && window.location.hash !== '') {
          history.replaceState(null, '', '#/');
        }
        scrollToId(id);
        return;
      }
    }

    // Scorrimento interno al progetto
    const scrollBtn = target.closest('[data-scroll]');
    if (scrollBtn) {
      event.preventDefault();
      scrollToId(scrollBtn.dataset.scroll);
      return;
    }

    // Stampa guida
    const printBtn = target.closest('[data-print]');
    if (printBtn) {
      event.preventDefault();
      window.print();
      return;
    }

    // Segna tutti i passi
    const completeAll = target.closest('[data-complete-all]');
    if (completeAll) {
      event.preventDefault();
      const p = getProject(state.currentId);
      if (!p) return;
      const wasComplete = isComplete(p);
      const entry = state.progress[p.id] || { done: [], owned: [] };
      entry.done = p.steps.map((_, index) => index);
      state.progress[p.id] = entry;
      saveProgress();
      paintDetail(p, !wasComplete);
      if (!wasComplete) {
        celebrate();
        showToast('Progetto completato! Tutti i passi sono segnati.');
      }
      return;
    }

    // Chip categoria
    const chip = target.closest('.chip[data-cat]');
    if (chip) {
      state.category = chip.dataset.cat;
      renderGrid();
      return;
    }

    // Chiudi menu mobile cliccando fuori
    if (!els.mobileMenu.hidden && !target.closest('#mobileMenu') && !target.closest('#menuBtn')) {
      closeMobileMenu();
    }
  }

  function onChange(event) {
    const target = event.target;

    // Filtro difficoltà
    if (target === els.difficultySelect) {
      state.difficulty = target.value;
      renderGrid();
      return;
    }

    // Checkbox passo
    const stepCheck = target.closest('input[data-step-check]');
    if (stepCheck && state.currentId) {
      const p = getProject(state.currentId);
      if (!p) return;
      const index = Number(stepCheck.dataset.stepCheck);
      const wasComplete = isComplete(p);
      const entry = state.progress[p.id] || { done: [], owned: [] };
      const set = new Set(entry.done);
      if (stepCheck.checked) set.add(index); else set.delete(index);
      entry.done = Array.from(set).sort((a, b) => a - b);
      state.progress[p.id] = entry;
      saveProgress();
      const nowComplete = isComplete(p);
      paintDetail(p, false);
      if (nowComplete && !wasComplete) {
        celebrate();
        showToast('Progetto completato! Tutti i passi sono segnati.');
      } else if (!nowComplete && wasComplete) {
        showToast('Passo segnato come da rifare.');
      }
      return;
    }

    // Checkbox pezzo già posseduto
    const ownedCheck = target.closest('input[data-owned]');
    if (ownedCheck && state.currentId) {
      const p = getProject(state.currentId);
      if (!p) return;
      const index = Number(ownedCheck.dataset.owned);
      const entry = state.progress[p.id] || { done: [], owned: [] };
      const set = new Set(entry.owned);
      if (ownedCheck.checked) set.add(index); else set.delete(index);
      entry.owned = Array.from(set).sort((a, b) => a - b);
      state.progress[p.id] = entry;
      saveProgress();
      if (ownedCheck.checked) showToast('Segnato: ce l\'hai già. Totale aggiornato.');
      else showToast('Pezzo rimesso nella lista della spesa.');
      paintDetail(p, false);
    }
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      if (modalOpen) {
        event.preventDefault();
        closeModal();
        return;
      }
      if (!els.mobileMenu.hidden) {
        closeMobileMenu();
        if (els.menuBtn) els.menuBtn.focus();
        return;
      }
    }
    trapModalFocus(event);
  }

  function onResize() {
    if (window.innerWidth > 940) closeMobileMenu();
  }

  function bindEvents() {
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('change', onChange);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    window.addEventListener('hashchange', handleRoute);
    window.addEventListener('beforeprint', openDetailsForPrint);
    window.addEventListener('afterprint', restoreDetailsAfterPrint);
    if (window.matchMedia) {
      const printQuery = window.matchMedia('print');
      const onPrintChange = event => { if (event.matches) openDetailsForPrint(); else restoreDetailsAfterPrint(); };
      if (typeof printQuery.addEventListener === 'function') printQuery.addEventListener('change', onPrintChange);
    }

    if (els.menuBtn) {
      els.menuBtn.addEventListener('click', event => {
        event.stopPropagation();
        toggleMobileMenu();
      });
    }

    if (els.searchInput) {
      els.searchInput.addEventListener('input', () => {
        state.query = els.searchInput.value;
        renderGrid();
      });
    }

    if (els.searchClear) {
      els.searchClear.addEventListener('click', () => {
        state.query = '';
        if (els.searchInput) {
          els.searchInput.value = '';
          els.searchInput.focus();
        }
        renderGrid();
      });
    }

    if (els.clearFilters) els.clearFilters.addEventListener('click', resetFilters);
    if (els.emptyReset) els.emptyReset.addEventListener('click', resetFilters);

    // I link dei progetti nella modale chiudono la modale e lasciano navigare
    els.modalRoot.addEventListener('click', event => {
      const link = event.target.closest('[data-progress-link]');
      if (link) {
        modalOpen = false;
        state.resetArmed = false;
        window.clearTimeout(resetTimer);
        els.modalRoot.hidden = true;
        els.modalRoot.innerHTML = '';
        document.body.classList.remove('no-scroll');
        setBackgroundInert(false);
        lastFocusBeforeModal = null;
      }
    });

    // Brand: se siamo già in cima alla home, torna su
    $$('.brand').forEach(brand => {
      brand.addEventListener('click', event => {
        const hash = window.location.hash;
        if (!els.home.hidden && (hash === '' || hash === '#/' || hash === '#')) {
          event.preventDefault();
          scrollToTopInstant();
        }
      });
    });
  }

  /* ---------------------------------------------------------
     Avvio
     --------------------------------------------------------- */
  function init() {
    els.home = $('#viewHome');
    els.project = $('#viewProject');
    els.grid = $('#projectGrid');
    els.emptyState = $('#emptyState');
    els.resultsCount = $('#resultsCount');
    els.clearFilters = $('#clearFilters');
    els.emptyReset = $('#emptyReset');
    els.searchInput = $('#searchInput');
    els.searchClear = $('#searchClear');
    els.categoryChips = $('#categoryChips');
    els.difficultySelect = $('#difficultySelect');
    els.headerProgressCount = $('#headerProgressCount');
    els.mobileProgressCount = $('#mobileProgressCount');
    els.modalRoot = $('#modalRoot');
    els.toast = $('#toast');
    els.mobileMenu = $('#mobileMenu');
    els.menuBtn = $('#menuBtn');

    state.progress = readProgress();

    buildCategoryChips();
    syncHomeControls();
    updateHeaderProgress();
    bindEvents();
    handleRoute();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
