export interface NameBloomProfile {
  monogram: string;
  angleOffset: number;
  curlMultiplier: number;
  particleDrift: number;
  accentSet: {
    baseDark: string;
    midCrimson: string;
    rimRose: string;
    highlight: string;
  };
}

const ACCENT_PALETTES = [
  {
    baseDark: '#2E0A17',
    midCrimson: '#7A1935',
    rimRose: '#C8758B',
    highlight: '#E8B9C5',
  },
  {
    baseDark: '#380C1D',
    midCrimson: '#8F2140',
    rimRose: '#D18297',
    highlight: '#D9C39A',
  },
  {
    baseDark: '#290915',
    midCrimson: '#6E1630',
    rimRose: '#BF6B82',
    highlight: '#FFF6F3',
  },
  {
    baseDark: '#3D0F21',
    midCrimson: '#9F294A',
    rimRose: '#C8758B',
    highlight: '#E8B9C5',
  },
];

function hashName(name: string): number {
  let h = 2166136261;
  const normalized = name.trim().toLowerCase();
  for (let i = 0; i < normalized.length; i++) {
    h ^= normalized.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Extracts 1-2 uppercase initials for the Name Bloom monogram.
 */
export function extractMonogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'B';
  if (words.length === 1) return words[0].charAt(0).toUpperCase();
  return `${words[0].charAt(0)}${words[words.length - 1].charAt(0)}`.toUpperCase();
}

/**
 * Deterministically derives subtle rose & particle variations from the visitor's name.
 */
export function getNameBloomProfile(visitorName: string): NameBloomProfile {
  const seed = hashName(visitorName || 'bloom');
  const paletteIdx = seed % ACCENT_PALETTES.length;
  const angleOffset = ((seed >> 4) % 100) / 100 * 0.8;
  const curlMultiplier = 0.92 + (((seed >> 8) % 100) / 100) * 0.18;
  const particleDrift = 0.85 + (((seed >> 12) % 100) / 100) * 0.35;

  return {
    monogram: extractMonogram(visitorName),
    angleOffset,
    curlMultiplier,
    particleDrift,
    accentSet: ACCENT_PALETTES[paletteIdx],
  };
}
