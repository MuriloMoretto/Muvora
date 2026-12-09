import { Platform, type ViewStyle } from 'react-native';

export const colors = {
  primary: '#4F46E5',
  primaryDark: '#3730A3',
  violet: '#7C3AED',
  primarySoft: '#EEF2FF',
  accent: '#FBBF24',
  background: '#F4F6FB',
  surface: '#FFFFFF',
  text: '#0F172A',
  textSoft: '#334155',
  muted: '#64748B',
  faint: '#94A3B8',
  border: '#E2E8F0',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  success: '#15803D',
  successSoft: '#DCFCE7',
  warn: '#B45309',
  warnSoft: '#FEF3C7',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { sm: 10, md: 14, lg: 20, pill: 999 };

/** Sombra suave para cartões (iOS usa shadow*, Android usa elevation). */
export const shadow: ViewStyle = Platform.select<ViewStyle>({
  ios: { shadowColor: '#1E1B4B', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  default: { elevation: 2 },
})!;

/** Cor de destaque de cada prioridade. */
export const priorityColor = ['#94A3B8', '#F59E0B', '#DC2626'] as const;
