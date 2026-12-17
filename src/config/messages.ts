import { siteConfig } from './siteConfig';

export function sanitizeVisitorName(raw: string): string {
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F<>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.slice(0, siteConfig.maxNameLength);
}

export function validateVisitorName(raw: string): { valid: boolean; sanitized: string; error?: string } {
  const sanitized = sanitizeVisitorName(raw);
  if (!sanitized) {
    return {
      valid: false,
      sanitized: '',
      error: 'Please share your name so this surprise can bloom for you.',
    };
  }
  if (sanitized.length < 2) {
    return {
      valid: false,
      sanitized,
      error: 'Please enter at least 2 characters.',
    };
  }
  return { valid: true, sanitized };
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export interface SessionIntroTaglines {
  lead: string;
  bridge: string;
  cue: string;
  namePromptSubtitle: string;
}

const INTRO_TAGLINE_SETS: SessionIntroTaglines[] = [
  {
    lead: 'Some feelings are difficult to express in words...',
    bridge: 'But sometimes, a little surprise can say everything.',
    cue: 'Someone has prepared something special for you.',
    namePromptSubtitle: 'Every beautiful story deserves a name.',
  },
  {
    lead: 'Not every thought needs to be spoken out loud...',
    bridge: 'Some are meant to bloom quietly, just for you.',
    cue: 'A small, personal moment is waiting inside.',
    namePromptSubtitle: 'Tell me who this moment belongs to.',
  },
  {
    lead: 'In a busy world, a few moments deserve to slow down...',
    bridge: 'And turn into something worth remembering.',
    cue: 'Someone crafted this quiet surprise for you.',
    namePromptSubtitle: 'Every rose blooms differently for its name.',
  },
  {
    lead: 'There are feelings that stay softly between the lines...',
    bridge: 'Waiting for the right moment to be seen.',
    cue: 'Open this when you are ready to smile.',
    namePromptSubtitle: 'Share your name to begin your bloom.',
  },
];

export function getSessionIntroTaglines(sessionNonce: number): SessionIntroTaglines {
  return INTRO_TAGLINE_SETS[Math.abs(sessionNonce) % INTRO_TAGLINE_SETS.length];
}

export function getTransitionTagline(visitorName: string, sessionNonce: number): string {
  const options = [
    `Something beautiful is blooming for you, ${visitorName}...`,
    `Every petal is learning your name, ${visitorName}...`,
    `A quiet little bloom is unfolding for you, ${visitorName}...`,
    `Thousands of words are gathering for you, ${visitorName}...`,
  ];
  const idx = hashSeed(`${visitorName}:${sessionNonce}`) % options.length;
  return options[idx];
}

export function getPersonalizedMessages(
  visitorName: string,
  senderName: string = siteConfig.senderName,
): string[] {
  const name = sanitizeVisitorName(visitorName) || 'You';
  const upperName = name.toUpperCase();
  const upperSender = senderName.toUpperCase();

  const pool = [
    `I LOVE YOU, ${upperName}`,
    `${upperSender} LOVES YOU, ${upperName}`,
    `YOU ARE SPECIAL, ${upperName}`,
    `EVERY PETAL REMINDS ME OF YOU`,
    `A BEAUTIFUL ROSE FOR A BEAUTIFUL SOUL`,
    `THOUSANDS OF WORDS, ONE SPECIAL FEELING`,
    `YOU MAKE THE WORLD MORE BEAUTIFUL`,
    `A LITTLE ROSE FOR A BEAUTIFUL SOUL`,
    `MY HEART ALWAYS FINDS YOU, ${upperName}`,
    `FOREVER GRATEFUL FOR YOU, ${upperName}`,
    `WITH AFFECTION, ${upperSender}`,
    `EVERY MOMENT WITH YOU IS A TREASURE`,
    `YOU ARE MY FAVORITE THOUGHT, ${upperName}`,
    `IN EVERY ROSE, A QUIET PROMISE`,
    `YOUR SMILE CHANGES EVERYTHING, ${upperName}`,
    `SOFTLY, DEEPLY, TRULY YOURS`,
    `YOU BRIGHTEN EVERY ORDINARY DAY, ${upperName}`,
    `WRITTEN IN PETALS FOR ${upperName}`,
  ];

  return seededShuffle(pool, hashSeed(upperName));
}

export function getCuratedPetalMessages(
  visitorName: string,
  senderName: string = siteConfig.senderName,
  sessionNonce = 0,
): string[] {
  const name = sanitizeVisitorName(visitorName) || 'You';
  const pool = [
    `Made especially for you, ${name}.`,
    `Every little detail matters.`,
    `Some moments deserve to be remembered.`,
    `${name}, ${senderName} wanted to give you something that never fades.`,
    `Every petal holds a quiet wish for your happiness, ${name}.`,
    `You make even the simplest moments feel extraordinary.`,
    `This rose was woven from moments you inspired.`,
    `Your smile is worth a thousand quiet words, ${name}.`,
    `A gentle reminder that you are deeply appreciated, ${name}.`,
    `Even in silence, you bring warmth to everything around you.`,
    `Crafted petal by petal with you in mind, ${name}.`,
    `With affection, always — ${senderName}.`,
  ];

  return seededShuffle(pool, hashSeed(`${name}:${sessionNonce}`));
}

export function getHiddenSurpriseNote(
  visitorName: string,
  sessionNonce = 0,
): string {
  const name = sanitizeVisitorName(visitorName) || 'You';
  const notes = [
    `${name}, I just wanted to make you smile today.`,
    `${name}, no matter what kind of day you're having, I hope this brings a quiet smile to your face.`,
    `${name}, you deserve little moments made with care—just like this one.`,
    `Wherever today takes you, ${name}, remember how much you are appreciated.`,
  ];
  const idx = hashSeed(`${name}:secret:${sessionNonce}`) % notes.length;
  return notes[idx];
}
