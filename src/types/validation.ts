import type { NewPracticeItem, PracticeItem } from './practice-item.js';

export interface ValidationContext {
  items: readonly PracticeItem[];
  currentId: string | null;
  today: string;
}

export type Validator = (value: string, context: ValidationContext) => string;

export type ValidationRulesMap = Partial<
  Record<keyof NewPracticeItem, readonly Validator[]>
>;
