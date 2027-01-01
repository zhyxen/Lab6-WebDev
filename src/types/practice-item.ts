export const CATEGORIES = ['cbt', 'body', 'art', 'family', 'group'] as const;

export type Category = (typeof CATEGORIES)[number];

export interface PracticeOption {
  readonly durationMinutes: number;
  readonly price: number;
  readonly formatLabel: string;
}

export interface PracticeFormatRow {
  readonly name: string;
  readonly duration: string;
  readonly price: number;
  readonly location: string;
}

export interface PracticeItem {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly category: Category;
  readonly categoryLabel: string;
  readonly formatBadge: string;
  readonly location: string | null;
  readonly price: number;
  readonly addedAt: string;
  readonly inStock: boolean;
  readonly availabilityNote?: string;
  readonly summary: string;
  readonly description: string;
  readonly fullDescription: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly options: readonly PracticeOption[];
  readonly formats: readonly PracticeFormatRow[];
}

export type NewPracticeItem = Omit<
  PracticeItem,
  'id' | 'categoryLabel' | 'fullDescription' | 'formats'
>;
