export const siteConfig = {
  projectName: 'BLOOM',
  senderName: 'Lokesh',
  defaultLanguage: 'English',
  messageCount: 3000,
  theme: 'minimalist-romantic',
  enableBackgroundMusic: true,
  enableCursorEffects: true,
  enableParticles: true,
  enableRoseInteraction: true,
  enableHiddenSurprise: true,
  maxNameLength: 40,
} as const;

export type ExperienceStage =
  | 'invitation'
  | 'nameInput'
  | 'transition'
  | 'rose'
  | 'final';
