export interface Flashcard {
  id: string;
  number: number;
  word: string;
  definition: string;
  category: string;
  emoji?: string;
  imageUrl?: string;
}

export enum FilterType {
  ALL = 'All',
  CATEGORY = 'Category',
}

export interface GenerationRequest {
  topic: string;
}