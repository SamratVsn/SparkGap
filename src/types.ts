export type SparkCategory = 'Watch' | 'Read' | 'Build';

export type SparkSource = 'gemini' | 'curated';

export interface Spark {
  id: string;
  category: SparkCategory;
  title: string;
  summary: string;
  action: string;
  minutes: number;
}

export interface UserProfile {
  name: string;
  role: string;
  interests: string[];
}

export interface Takeaway {
  id: string;
  category: SparkCategory;
  title: string;
  minutes: number;
  note: string;
  completedAt: string;
}

export interface UserStats {
  streak: number;
  lastCompletedDate: string | null;
  todayDate: string;
  todayMinutes: number;
  takeaways: Takeaway[];
}

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastMessage {
  id: number;
  tone: 'success' | 'error';
  title: string;
  description?: string;
  action?: ToastAction;
}

export const SPARK_CATEGORIES: SparkCategory[] = ['Watch', 'Read', 'Build'];

export const GAP_OPTIONS = [5, 15, 30, 60] as const;

export type GapMinutes = (typeof GAP_OPTIONS)[number];
