import {
  BarChart3,
  CarFront,
  ClipboardCheck,
  Handshake,
  Search,
  Sparkles,
} from 'lucide-react';
import type { KpiCategory, KpiProcessStep, TeamMember } from './types';

export const processSteps: KpiProcessStep[] = [
  {
    title: 'Planowanie',
    body: 'Ustalamy zakres, termin i odpowiedzialnego za projekt.',
    icon: ClipboardCheck,
  },
  {
    title: 'Przygotowanie',
    body: 'Przygotowanie auta, stanowiska, materialow i narzedzi.',
    icon: CarFront,
  },
  {
    title: 'Realizacja',
    body: 'Wykonanie uslugi zgodnie ze standardem i czasem zaplanowanym.',
    icon: Sparkles,
  },
  {
    title: 'Kontrola jakosci',
    body: 'Sprawdzenie efektu, poprawek i zgodnosci z wymaganiami.',
    icon: Search,
  },
  {
    title: 'Oddanie auta',
    body: 'Odbior klienta, dokumentacja i zebranie feedbacku.',
    icon: Handshake,
  },
  {
    title: 'Podsumowanie',
    body: 'Analiza KPI, wnioski, dzialania korygujace i cele na kolejny miesiac.',
    icon: BarChart3,
  },
];

export const kpiCategories: KpiCategory[] = [
  { id: 'timeliness', label: 'Terminowosc', max: 30 },
  { id: 'quality', label: 'Jakosc', max: 25 },
  { id: 'organization', label: 'Organizacja', max: 15 },
  { id: 'communication', label: 'Komunikacja', max: 10 },
  { id: 'discipline', label: 'Dyscyplina', max: 10 },
  { id: 'growth', label: 'Rozwoj', max: 10 },
];

export const getMemberScore = (member: TeamMember) =>
  kpiCategories.reduce(
    (total, category) => total + member.scores[category.id],
    0,
  );

export const getScoreStatus = (score: number) => {
  if (score >= 98) {
    return {
      label: 'Wybitny',
      dotClassName: 'bg-emerald-500',
      textClassName: 'text-emerald-700',
      chipClassName: 'bg-emerald-50',
    };
  }

  if (score >= 95) {
    return {
      label: 'Bardzo dobry',
      dotClassName: 'bg-lime-500',
      textClassName: 'text-lime-700',
      chipClassName: 'bg-lime-50',
    };
  }

  if (score >= 90) {
    return {
      label: 'Dobry',
      dotClassName: 'bg-accent-500',
      textClassName: 'text-accent-700',
      chipClassName: 'bg-accent-50',
    };
  }

  if (score >= 80) {
    return {
      label: 'Wymaga poprawy',
      dotClassName: 'bg-orange-500',
      textClassName: 'text-orange-700',
      chipClassName: 'bg-orange-50',
    };
  }

  return {
    label: 'Plan naprawczy',
    dotClassName: 'bg-rose-500',
    textClassName: 'text-rose-700',
    chipClassName: 'bg-rose-50',
  };
};
