import { Gender } from '../types/game';
import humanMaleImg from '../assets/images/avatar_male_3d_1796552419020.jpg';
import humanFemaleImg from '../assets/images/avatar_female_3d_1796552421423.jpg';
import botMale1Img from '../assets/images/avatar_bot_1_1796552420519.jpg';
import botFemale1Img from '../assets/images/avatar_bot_2_1796552420318.jpg';
import botMale2Img from '../assets/images/avatar_bot_3_1796552422678.jpg';
import maleCoolStreetImg from '../assets/images/avatar_male_cool_street_1796560434868.jpg';
import maleLuxuryElderImg from '../assets/images/avatar_male_luxury_elder_1796560434268.jpg';
import maleBeachSummerImg from '../assets/images/avatar_male_beach_summer_1796560434965.jpg';
import femaleElegantWinterImg from '../assets/images/avatar_female_elegant_winter_1796560435702.jpg';
import femaleCoolStreetImg from '../assets/images/avatar_female_cool_street_1796560435837.jpg';
import femaleBeachLuxuryImg from '../assets/images/avatar_female_beach_luxury_1796560436798.jpg';
import tableBgImg from '../assets/images/casino_table_bg_1796552421522.jpg';

export const FEATURED_3D_AVATARS = {
  humanMale: humanMaleImg,
  humanFemale: humanFemaleImg,
  botMale1: botMale1Img,
  botFemale1: botFemale1Img,
  botMale2: botMale2Img,
  maleCoolStreet: maleCoolStreetImg,
  maleLuxuryElder: maleLuxuryElderImg,
  maleBeachSummer: maleBeachSummerImg,
  femaleElegantWinter: femaleElegantWinterImg,
  femaleCoolStreet: femaleCoolStreetImg,
  femaleBeachLuxury: femaleBeachLuxuryImg,
  tableBg: tableBgImg,
} as const;

const LEGACY_ASSET_MAP: Record<string, string> = {
  '/src/assets/images/avatar_male_3d_1796552419020.jpg': humanMaleImg,
  '/src/assets/images/avatar_female_3d_1796552421423.jpg': humanFemaleImg,
  '/src/assets/images/avatar_bot_1_1796552420519.jpg': botMale1Img,
  '/src/assets/images/avatar_bot_2_1796552420318.jpg': botFemale1Img,
  '/src/assets/images/avatar_bot_3_1796552422678.jpg': botMale2Img,
  '/src/assets/images/avatar_male_cool_street_1796560434868.jpg': maleCoolStreetImg,
  '/src/assets/images/avatar_male_luxury_elder_1796560434268.jpg': maleLuxuryElderImg,
  '/src/assets/images/avatar_male_beach_summer_1796560434965.jpg': maleBeachSummerImg,
  '/src/assets/images/avatar_female_elegant_winter_1796560435702.jpg': femaleElegantWinterImg,
  '/src/assets/images/avatar_female_cool_street_1796560435837.jpg': femaleCoolStreetImg,
  '/src/assets/images/avatar_female_beach_luxury_1796560436798.jpg': femaleBeachLuxuryImg,
  '/src/assets/images/casino_table_bg_1796552421522.jpg': tableBgImg,
};

export function normalizeAvatarUrl(url: string): string {
  return LEGACY_ASSET_MAP[url] || url;
}

export type CharacterStyleTheme =
  | 'Sang Trọng'
  | 'Bụi Đời'
  | 'Ngầu'
  | 'Thanh Lịch'
  | 'Biển'
  | 'Hè'
  | 'Đông'
  | 'Già'
  | 'Trẻ'
  | 'Trung Niên';

export const CHARACTER_THEMES: CharacterStyleTheme[] = [
  'Sang Trọng',
  'Bụi Đời',
  'Ngầu',
  'Thanh Lịch',
  'Biển',
  'Hè',
  'Đông',
  'Già',
  'Trẻ',
  'Trung Niên',
];

const THEME_CONFIG: Record<
  CharacterStyleTheme,
  {
    bgTop: string;
    bgBottom: string;
    outfitTop: string;
    outfitBottom: string;
    accent: string;
    hairColors: string[];
  }
> = {
  'Sang Trọng': {
    bgTop: '#4c1d95',
    bgBottom: '#0f172a',
    outfitTop: '#18181b',
    outfitBottom: '#09090b',
    accent: '#fbbf24',
    hairColors: ['#18181b', '#27272a', '#451a03'],
  },
  'Bụi Đời': {
    bgTop: '#7c2d12',
    bgBottom: '#1c1917',
    outfitTop: '#44403c',
    outfitBottom: '#1c1917',
    accent: '#d6d3d1',
    hairColors: ['#1c1917', '#3f2e21', '#57534e'],
  },
  'Ngầu': {
    bgTop: '#0f172a',
    bgBottom: '#020617',
    outfitTop: '#1e293b',
    outfitBottom: '#09090b',
    accent: '#38bdf8',
    hairColors: ['#09090b', '#1e1b4b', '#334155'],
  },
  'Thanh Lịch': {
    bgTop: '#065f46',
    bgBottom: '#022c22',
    outfitTop: '#e2e8f0',
    outfitBottom: '#94a3b8',
    accent: '#10b981',
    hairColors: ['#291d18', '#18181b', '#451a03'],
  },
  'Biển': {
    bgTop: '#0284c7',
    bgBottom: '#082f49',
    outfitTop: '#06b6d4',
    outfitBottom: '#0e7490',
    accent: '#fde047',
    hairColors: ['#27272a', '#451a03', '#3f2e21'],
  },
  'Hè': {
    bgTop: '#d97706',
    bgBottom: '#7c2d12',
    outfitTop: '#f97316',
    outfitBottom: '#c2410c',
    accent: '#fef08a',
    hairColors: ['#3f2e21', '#18181b', '#78350f'],
  },
  'Đông': {
    bgTop: '#334155',
    bgBottom: '#0f172a',
    outfitTop: '#9f1239',
    outfitBottom: '#4c0519',
    accent: '#e2e8f0',
    hairColors: ['#18181b', '#27272a', '#451a03'],
  },
  'Già': {
    bgTop: '#78350f',
    bgBottom: '#292524',
    outfitTop: '#7f1d1d',
    outfitBottom: '#450a0a',
    accent: '#fcd34d',
    hairColors: ['#e2e8f0', '#cbd5e1', '#94a3b8'],
  },
  'Trẻ': {
    bgTop: '#0f766e',
    bgBottom: '#042f2e',
    outfitTop: '#2563eb',
    outfitBottom: '#1e3a8a',
    accent: '#34d399',
    hairColors: ['#18181b', '#451a03', '#312e81'],
  },
  'Trung Niên': {
    bgTop: '#881337',
    bgBottom: '#1e1b4b',
    outfitTop: '#334155',
    outfitBottom: '#0f172a',
    accent: '#f59e0b',
    hairColors: ['#334155', '#27272a', '#52525b'],
  },
};

const SKIN_TONES = ['#fbd3b6', '#f3c19d', '#e5ad87', '#f7cbb2', '#d99b76'];

function buildProceduralAvatarSvg(gender: Gender, idx: number): {
  url: string;
  styleLabel: CharacterStyleTheme;
} {
  const theme = CHARACTER_THEMES[idx % CHARACTER_THEMES.length];
  const cfg = THEME_CONFIG[theme];
  const variant = Math.floor(idx / CHARACTER_THEMES.length);
  const skin = SKIN_TONES[(idx + variant) % SKIN_TONES.length];
  const isMale = gender === 'Nam';
  const hairColor = cfg.hairColors[(idx + variant) % cfg.hairColors.length];

  // Environment details matching Biển / Hè / Đông / Sang Trọng / Ngầu
  const envDetails =
    theme === 'Biển'
      ? `<circle cx="96" cy="22" r="10" fill="#fde047" fill-opacity="0.85"/>
         <path d="M0 95 Q30 85 60 95 T120 95 L120 120 L0 120 Z" fill="#0ea5e9" fill-opacity="0.35"/>`
      : theme === 'Hè'
      ? `<circle cx="22" cy="20" r="12" fill="#fef08a" fill-opacity="0.75"/>
         <circle cx="22" cy="20" r="18" fill="#fde047" fill-opacity="0.22"/>`
      : theme === 'Đông'
      ? `<circle cx="18" cy="22" r="2.2" fill="#ffffff" fill-opacity="0.85"/>
         <circle cx="98" cy="28" r="2.5" fill="#ffffff" fill-opacity="0.8"/>
         <circle cx="28" cy="48" r="1.8" fill="#ffffff" fill-opacity="0.75"/>
         <circle cx="92" cy="64" r="2" fill="#ffffff" fill-opacity="0.75"/>`
      : theme === 'Sang Trọng'
      ? `<circle cx="60" cy="48" r="48" fill="#fbbf24" fill-opacity="0.12"/>
         <path d="M16 18 L18 23 L23 25 L18 27 L16 32 L14 27 L9 25 L14 23 Z" fill="#fde047" fill-opacity="0.75"/>`
      : '';

  const hairBack = !isMale
    ? theme === 'Già' || theme === 'Trung Niên'
      ? `<circle cx="60" cy="20" r="15" fill="${hairColor}"/><ellipse cx="60" cy="52" rx="35" ry="34" fill="${hairColor}"/>`
      : theme === 'Ngầu' || theme === 'Bụi Đời'
      ? `<path d="M24 44 Q16 74 28 96 L92 96 Q104 74 96 44 Z" fill="${hairColor}"/>`
      : theme === 'Biển' || theme === 'Hè'
      ? `<path d="M20 46 C15 80 20 112 34 116 L86 116 C100 112 105 80 100 46 Z" fill="${hairColor}"/>`
      : `<ellipse cx="60" cy="56" rx="40" ry="42" fill="${hairColor}"/>`
    : '';

  const hairFront = isMale
    ? variant % 2 === 0
      ? `<path d="M28 52 C26 23 46 16 64 18 C82 20 94 30 92 52 C84 36 74 32 60 34 C44 36 35 40 28 52 Z" fill="${hairColor}"/>`
      : `<path d="M28 52 L34 25 L46 33 L60 19 L74 33 L86 25 L92 52 C80 38 40 38 28 52 Z" fill="${hairColor}"/>`
    : `<path d="M26 54 C26 24 44 18 60 18 C76 18 94 24 94 54 C84 34 72 32 60 38 C48 32 36 34 26 54 Z" fill="${hairColor}"/>`;

  // Hat / Bandana / Headphones / Scarf / Accessories per Theme
  const hatOrHeadwear =
    theme === 'Hè' || theme === 'Biển'
      ? `<ellipse cx="60" cy="26" rx="44" ry="8" fill="#fde68a" stroke="#b45309" stroke-width="1.5"/>
         <path d="M36 26 C38 11 82 11 84 26 Z" fill="#f59e0b" stroke="#b45309" stroke-width="1.4"/>`
      : theme === 'Bụi Đời'
      ? `<path d="M29 39 Q60 31 91 39 L91 46 Q60 39 29 46 Z" fill="#b91c1c"/>`
      : theme === 'Trẻ'
      ? `<path d="M26 55 C26 24 94 24 94 55" fill="none" stroke="#38bdf8" stroke-width="4.5"/>
         <rect x="22" y="49" width="9" height="18" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>
         <rect x="89" y="49" width="9" height="18" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>`
      : theme === 'Đông'
      ? `<path d="M30 40 C32 14 88 14 90 40 Z" fill="#be123c" stroke="#fda4af" stroke-width="1.2"/>`
      : '';

  const outfitDetail =
    theme === 'Đông'
      ? `<path d="M36 86 Q60 98 84 86 L86 104 Q60 112 34 104 Z" fill="#e11d48" stroke="#fecdd3" stroke-width="1.2"/>
         <path d="M64 95 L74 118 L60 118 Z" fill="#be123c"/>`
      : theme === 'Sang Trọng' || theme === 'Trung Niên'
      ? isMale
        ? `<polygon points="48,90 60,115 72,90" fill="#ffffff"/>
           <polygon points="57,93 63,93 62,113 58,113" fill="${cfg.accent}"/>`
        : `<path d="M40 91 Q60 105 80 91" fill="none" stroke="${cfg.accent}" stroke-width="2.5"/>
           <circle cx="60" cy="100" r="3" fill="${cfg.accent}"/>`
      : theme === 'Bụi Đời'
      ? `<path d="M44 90 Q60 105 76 90" fill="none" stroke="#d4d4d8" stroke-width="3" stroke-dasharray="3,2"/>`
      : theme === 'Biển'
      ? `<circle cx="48" cy="95" r="2.2" fill="#fef08a"/><circle cx="60" cy="98" r="2.2" fill="#ffffff"/><circle cx="72" cy="95" r="2.2" fill="#fef08a"/>`
      : '';

  const eyewear =
    theme === 'Ngầu' || theme === 'Hè'
      ? `<g fill="#09090b" stroke="${cfg.accent}" stroke-width="1.5">
           <rect x="35" y="49" width="20" height="12" rx="4"/>
           <rect x="65" y="49" width="20" height="12" rx="4"/>
           <line x1="55" y1="54" x2="65" y2="54" stroke-width="2.2"/>
         </g>`
      : theme === 'Thanh Lịch' || theme === 'Già'
      ? `<g stroke="#fde047" stroke-width="1.9" fill="rgba(255,255,255,0.14)">
           <circle cx="46" cy="56" r="8"/>
           <circle cx="74" cy="56" r="8"/>
           <line x1="54" y1="56" x2="66" y2="56"/>
         </g>`
      : '';

  // Beard / Wrinkles for Già & Trung Niên males
  const ageDetails =
    isMale && theme === 'Già'
      ? `<path d="M43 74 Q60 95 77 74 Q71 89 60 91 Q49 89 43 74 Z" fill="#e2e8f0" fill-opacity="0.92"/>
         <path d="M48 70 Q60 66 72 70" fill="none" stroke="#e2e8f0" stroke-width="3.2" stroke-linecap="round"/>`
      : isMale && theme === 'Trung Niên'
      ? `<path d="M46 76 Q60 88 74 76" fill="none" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/>`
      : theme === 'Già'
      ? `<path d="M39 68 Q43 73 46 76" fill="none" stroke="#b47b56" stroke-width="1.1"/>
         <path d="M81 68 Q77 73 74 76" fill="none" stroke="#b47b56" stroke-width="1.1"/>`
      : '';

  const mouth =
    theme === 'Ngầu' || theme === 'Bụi Đời'
      ? `<path d="M51 75 Q62 80 71 71" fill="none" stroke="#991b1b" stroke-width="2.6" stroke-linecap="round"/>`
      : theme === 'Biển' || theme === 'Hè' || theme === 'Trẻ'
      ? `<path d="M48 72 Q60 85 72 72 Z" fill="#ffffff" stroke="#991b1b" stroke-width="1.7"/>`
      : `<path d="M49 74 Q60 82 71 74" fill="none" stroke="#991b1b" stroke-width="2.5" stroke-linecap="round"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <radialGradient id="bg" cx="50%" cy="35%" r="72%">
        <stop offset="0%" stop-color="${cfg.bgTop}"/>
        <stop offset="100%" stop-color="${cfg.bgBottom}"/>
      </radialGradient>
      <linearGradient id="suit" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${cfg.outfitTop}"/>
        <stop offset="100%" stop-color="${cfg.outfitBottom}"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#bg)"/>
    ${envDetails}
    ${hairBack}
    <rect x="51" y="79" width="18" height="20" rx="6" fill="${skin}"/>
    <path d="M14 120 C16 95 36 89 60 89 C84 89 104 95 106 120 Z" fill="url(#suit)"/>
    ${outfitDetail}
    <circle cx="30" cy="60" r="6" fill="${skin}"/>
    <circle cx="90" cy="60" r="6" fill="${skin}"/>
    <ellipse cx="60" cy="58" rx="29" ry="32" fill="${skin}"/>
    <circle cx="42" cy="65" r="5" fill="#fb7185" fill-opacity="0.22"/>
    <circle cx="78" cy="65" r="5" fill="#fb7185" fill-opacity="0.22"/>
    <path d="M39 48 Q46 44 53 47" fill="none" stroke="${hairColor}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M67 47 Q74 44 81 48" fill="none" stroke="${hairColor}" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="46" cy="56" r="3.4" fill="#1e293b"/>
    <circle cx="74" cy="56" r="3.4" fill="#1e293b"/>
    <circle cx="47.2" cy="54.8" r="1.1" fill="#ffffff"/>
    <circle cx="75.2" cy="54.8" r="1.1" fill="#ffffff"/>
    <path d="M60 56 L58 66 L62 67" fill="none" stroke="#b47b56" stroke-width="1.8" stroke-linecap="round"/>
    ${mouth}
    ${ageDetails}
    ${hairFront}
    ${hatOrHeadwear}
    ${eyewear}
    ${
      !isMale && (theme === 'Sang Trọng' || theme === 'Thanh Lịch')
        ? `<circle cx="29" cy="65" r="3.5" fill="#fef9c3" stroke="#b45309" stroke-width="0.9"/><circle cx="91" cy="65" r="3.5" fill="#fef9c3" stroke="#b45309" stroke-width="0.9"/>`
        : ''
    }
  </svg>`;

  return {
    url: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
    styleLabel: theme,
  };
}

export interface AvatarCatalogEntry {
  url: string;
  styleLabel: CharacterStyleTheme;
}

const MALE_PROCEDURAL = Array.from({ length: 44 }, (_, i) =>
  buildProceduralAvatarSvg('Nam', i)
);
const FEMALE_PROCEDURAL = Array.from({ length: 45 }, (_, i) =>
  buildProceduralAvatarSvg('Nữ', i)
);

export const MALE_AVATAR_CATALOG: AvatarCatalogEntry[] = [
  { url: FEATURED_3D_AVATARS.maleCoolStreet, styleLabel: 'Bụi Đời' },
  { url: FEATURED_3D_AVATARS.maleLuxuryElder, styleLabel: 'Sang Trọng' },
  { url: FEATURED_3D_AVATARS.maleBeachSummer, styleLabel: 'Biển' },
  { url: FEATURED_3D_AVATARS.humanMale, styleLabel: 'Thanh Lịch' },
  { url: FEATURED_3D_AVATARS.botMale1, styleLabel: 'Ngầu' },
  { url: FEATURED_3D_AVATARS.botMale2, styleLabel: 'Trung Niên' },
  ...MALE_PROCEDURAL,
];

export const FEMALE_AVATAR_CATALOG: AvatarCatalogEntry[] = [
  { url: FEATURED_3D_AVATARS.femaleElegantWinter, styleLabel: 'Đông' },
  { url: FEATURED_3D_AVATARS.femaleCoolStreet, styleLabel: 'Bụi Đời' },
  { url: FEATURED_3D_AVATARS.femaleBeachLuxury, styleLabel: 'Biển' },
  { url: FEATURED_3D_AVATARS.humanFemale, styleLabel: 'Sang Trọng' },
  { url: FEATURED_3D_AVATARS.botFemale1, styleLabel: 'Thanh Lịch' },
  ...FEMALE_PROCEDURAL,
];

// 50 Distinct Male Avatars (6 3D portraits + 44 themed portraits across all 10 styles)
export const MALE_AVATARS: string[] = MALE_AVATAR_CATALOG.map((item) => item.url);

// 50 Distinct Female Avatars (5 3D portraits + 45 themed portraits across all 10 styles)
export const FEMALE_AVATARS: string[] = FEMALE_AVATAR_CATALOG.map((item) => item.url);

export function getAvatarsByGender(gender: Gender): string[] {
  return gender === 'Nam' ? MALE_AVATARS : FEMALE_AVATARS;
}

export function getAvatarCatalogByGender(gender: Gender): AvatarCatalogEntry[] {
  return gender === 'Nam' ? MALE_AVATAR_CATALOG : FEMALE_AVATAR_CATALOG;
}

export function pickRandomAvatar(gender: Gender, excludeAvatars: string[] = []): string {
  const pool = getAvatarsByGender(gender).filter((a) => !excludeAvatars.includes(a));
  const source = pool.length > 0 ? pool : getAvatarsByGender(gender);
  return source[Math.floor(Math.random() * source.length)];
}
