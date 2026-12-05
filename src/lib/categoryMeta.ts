import type { SparkCategory } from '../types';
import type { LucideIcon } from 'lucide-react';
import { BookOpen, Eye, Hammer } from 'lucide-react';

export interface CategoryMeta {
  icon: LucideIcon;
  text: string;
  dot: string;
  border: string;
  bg: string;
}

export const CATEGORY_META: Record<SparkCategory, CategoryMeta> = {
  Watch: {
    icon: Eye,
    text: 'text-watch',
    dot: 'bg-watch',
    border: 'border-watch/25',
    bg: 'bg-watch/10',
  },
  Read: {
    icon: BookOpen,
    text: 'text-read',
    dot: 'bg-read',
    border: 'border-read/25',
    bg: 'bg-read/10',
  },
  Build: {
    icon: Hammer,
    text: 'text-build',
    dot: 'bg-build',
    border: 'border-build/25',
    bg: 'bg-build/10',
  },
};
