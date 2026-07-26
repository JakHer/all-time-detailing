import { getMemberScore } from './config';
import type { TeamMember } from './types';

export const teamMembers: TeamMember[] = [
  {
    id: 'mateusz',
    name: 'Mateusz',
    role: 'Aplikator PPF',
    scores: {
      timeliness: 30,
      quality: 25,
      organization: 15,
      communication: 10,
      discipline: 10,
      growth: 8,
    },
  },
  {
    id: 'przemek',
    name: 'Przemek',
    role: 'Aplikator PPF',
    scores: {
      timeliness: 28,
      quality: 23,
      organization: 14,
      communication: 8,
      discipline: 10,
      growth: 9,
    },
  },
  {
    id: 'radek',
    name: 'Radek',
    role: 'Detailing / wdrozenie',
    scores: {
      timeliness: 24,
      quality: 20,
      organization: 11,
      communication: 7,
      discipline: 8,
      growth: 8,
    },
  },
  {
    id: 'wiktor',
    name: 'Wiktor',
    role: 'Detailing / wdrozenie',
    scores: {
      timeliness: 20,
      quality: 18,
      organization: 10,
      communication: 6,
      discipline: 8,
      growth: 7,
    },
  },
];

export const getAverageScore = () => {
  const totalScore = teamMembers.reduce(
    (total, member) => total + getMemberScore(member),
    0,
  );

  return Math.round(totalScore / teamMembers.length);
};

export const kpiOverviewStats = [
  { label: 'Zespol', value: `${teamMembers.length} osoby` },
  { label: 'Oceny', value: `${teamMembers.length} / ${teamMembers.length}` },
  { label: 'Srednia', value: `${getAverageScore()} pkt` },
  { label: 'Skala', value: '100 pkt' },
];
