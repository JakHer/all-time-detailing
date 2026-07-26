import type { LucideIcon } from 'lucide-react';

export type KpiCategoryId =
  | 'timeliness'
  | 'quality'
  | 'organization'
  | 'communication'
  | 'discipline'
  | 'growth';

export type KpiCategory = {
  id: KpiCategoryId;
  label: string;
  max: number;
};

export type KpiScores = Record<KpiCategoryId, number>;

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  scores: KpiScores;
};

export type KpiProcessStep = {
  title: string;
  body: string;
  icon: LucideIcon;
};
